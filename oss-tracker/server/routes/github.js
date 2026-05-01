import express from 'express';
import axios from 'axios';
import { authenticate } from '../middleware/auth.js';
import Repository from '../models/Repository.js';
import Contribution from '../models/Contribution.js';
import ActivityLog from '../models/ActivityLog.js';

const router = express.Router();

// Helper: GitHub API call
const githubApi = (endpoint, token) =>
  axios.get(`https://api.github.com${endpoint}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
  });

// Sync all GitHub data
router.post('/sync', authenticate, async (req, res) => {
  const { accessToken, _id: userId, username } = req.user;

  try {
    // 1. Fetch repos
    const reposResponse = await githubApi(`/user/repos?per_page=100&sort=updated`, accessToken);
    const repos = reposResponse.data;

    // Save repos
    for (const repo of repos) {
      await Repository.findOneAndUpdate(
        { userId, repoId: repo.id },
        {
          userId,
          repoId: repo.id,
          repoName: repo.name,
          fullName: repo.full_name,
          repoUrl: repo.html_url,
          description: repo.description,
          language: repo.language,
          starsCount: repo.stargazers_count,
          forksCount: repo.forks_count,
          isPrivate: repo.private,
          isFork: repo.fork,
          createdAt: repo.created_at,
          pushedAt: repo.pushed_at,
        },
        { upsert: true, new: true }
      );
    }

    // 2. Fetch contribution stats (commits, PRs, issues per repo)
    const contribPromises = repos.slice(0, 20).map(async (repo) => {
      try {
        const [commitsRes, prsRes, issuesRes] = await Promise.allSettled([
          githubApi(`/repos/${repo.full_name}/commits?author=${username}&per_page=1`, accessToken),
          githubApi(`/search/issues?q=type:pr+author:${username}+repo:${repo.full_name}&per_page=1`, accessToken),
          githubApi(`/search/issues?q=type:issue+author:${username}+repo:${repo.full_name}&per_page=1`, accessToken),
        ]);

        const commits = commitsRes.status === 'fulfilled'
          ? parseInt(commitsRes.value.headers['x-total-count'] || commitsRes.value.data.length || 0)
          : 0;
        const prs = prsRes.status === 'fulfilled' ? (prsRes.value.data.total_count || 0) : 0;
        const issues = issuesRes.status === 'fulfilled' ? (issuesRes.value.data.total_count || 0) : 0;

        await Contribution.findOneAndUpdate(
          { userId, repoFullName: repo.full_name },
          { userId, repoFullName: repo.full_name, commits, pullRequests: prs, issues, lastUpdated: new Date() },
          { upsert: true }
        );
      } catch (e) {
        // skip repo
      }
    });

    await Promise.allSettled(contribPromises);

    // 3. Fetch recent activity (events)
    const eventsRes = await githubApi(`/users/${username}/events?per_page=50`, accessToken);
    const events = eventsRes.data;

    const activityDocs = events
      .filter(e => ['PushEvent', 'PullRequestEvent', 'IssuesEvent', 'ForkEvent'].includes(e.type))
      .map(e => {
        let type = 'commit';
        let title = '';
        let url = '';

        if (e.type === 'PushEvent') {
          type = 'commit';
          title = `Pushed ${e.payload.commits?.length || 0} commit(s)`;
          url = `https://github.com/${e.repo.name}`;
        } else if (e.type === 'PullRequestEvent') {
          type = 'pull_request';
          title = e.payload.pull_request?.title || 'Pull Request';
          url = e.payload.pull_request?.html_url || '';
        } else if (e.type === 'IssuesEvent') {
          type = 'issue';
          title = e.payload.issue?.title || 'Issue';
          url = e.payload.issue?.html_url || '';
        } else if (e.type === 'ForkEvent') {
          type = 'fork';
          title = `Forked ${e.repo.name}`;
          url = e.payload.forkee?.html_url || '';
        }

        return {
          userId,
          type,
          repoName: e.repo.name,
          repoUrl: `https://github.com/${e.repo.name}`,
          title,
          url,
          date: new Date(e.created_at),
        };
      });

    // Clear old logs and insert fresh
    await ActivityLog.deleteMany({ userId });
    if (activityDocs.length > 0) await ActivityLog.insertMany(activityDocs);

    // Update lastSynced
    req.user.lastSynced = new Date();
    await req.user.save();

    res.json({ message: 'Sync complete', repoCount: repos.length, activityCount: activityDocs.length });
  } catch (error) {
    console.error('Sync error:', error.message);
    res.status(500).json({ message: 'Sync failed', error: error.message });
  }
});

// Get repos
router.get('/repos', authenticate, async (req, res) => {
  try {
    const repos = await Repository.find({ userId: req.user._id }).sort({ pushedAt: -1 });
    res.json(repos);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get contributions
router.get('/contributions', authenticate, async (req, res) => {
  try {
    const contributions = await Contribution.find({ userId: req.user._id }).sort({ commits: -1 });
    res.json(contributions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get activity logs
router.get('/activity', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const filter = { userId: req.user._id };
    if (type) filter.type = type;

    const logs = await ActivityLog.find(filter)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await ActivityLog.countDocuments(filter);
    res.json({ logs, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get stats summary
router.get('/stats', authenticate, async (req, res) => {
  try {
    const userId = req.user._id;

    const [contributions, repos, activityCount] = await Promise.all([
      Contribution.find({ userId }),
      Repository.find({ userId }),
      ActivityLog.countDocuments({ userId }),
    ]);

    const totalCommits = contributions.reduce((s, c) => s + c.commits, 0);
    const totalPRs = contributions.reduce((s, c) => s + c.pullRequests, 0);
    const totalIssues = contributions.reduce((s, c) => s + c.issues, 0);
    const languages = {};
    repos.forEach(r => { if (r.language) languages[r.language] = (languages[r.language] || 0) + 1; });

    // Activity by type breakdown
    const activityByType = await ActivityLog.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]);

    // Activity by month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const activityByMonth = await ActivityLog.aggregate([
      { $match: { userId, date: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      totalCommits,
      totalPRs,
      totalIssues,
      totalRepos: repos.length,
      activityCount,
      languages,
      activityByType,
      activityByMonth,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
