export const mockStats = {
  totalCommits: 1248,
  totalPRs: 42,
  totalIssues: 18,
  totalRepos: 15,
  activityCount: 50,
  languages: {
    'JavaScript': 8,
    'React': 4,
    'TypeScript': 2,
    'CSS': 1
  },
  activityByType: [
    { _id: 'commit', count: 35 },
    { _id: 'pull_request', count: 8 },
    { _id: 'issue', count: 5 },
    { _id: 'fork', count: 2 }
  ],
  activityByMonth: [
    { _id: { year: 2024, month: 1 }, count: 15 },
    { _id: { year: 2024, month: 2 }, count: 25 },
    { _id: { year: 2024, month: 3 }, count: 40 },
    { _id: { year: 2024, month: 4 }, count: 30 },
    { _id: { year: 2024, month: 5 }, count: 55 },
    { _id: { year: 2024, month: 6 }, count: 45 }
  ]
};

export const mockRepos = [
  { _id: '1', repoName: 'oss-tracker', fullName: 'shashank/oss-tracker', language: 'JavaScript', starsCount: 12, forksCount: 2, pushedAt: new Date().toISOString() },
  { _id: '2', repoName: 'react-dashboard', fullName: 'shashank/react-dashboard', language: 'TypeScript', starsCount: 45, forksCount: 10, pushedAt: new Date(Date.now() - 86400000).toISOString() },
  { _id: '3', repoName: 'api-gateway', fullName: 'shashank/api-gateway', language: 'Go', starsCount: 150, forksCount: 30, pushedAt: new Date(Date.now() - 172800000).toISOString() },
  { _id: '4', repoName: 'portfolio-v3', fullName: 'shashank/portfolio-v3', language: 'CSS', starsCount: 8, forksCount: 1, pushedAt: new Date(Date.now() - 604800000).toISOString() }
];

export const mockContributions = [
  { _id: 'c1', repoFullName: 'shashank/oss-tracker', commits: 150, pullRequests: 12, issues: 5 },
  { _id: 'c2', repoFullName: 'shashank/react-dashboard', commits: 85, pullRequests: 5, issues: 2 },
  { _id: 'c3', repoFullName: 'shashank/api-gateway', commits: 42, pullRequests: 2, issues: 1 }
];

export const mockActivity = {
  logs: [
    { _id: 'a1', type: 'commit', repoName: 'shashank/oss-tracker', title: 'Pushed 3 commits to main', date: new Date().toISOString() },
    { _id: 'a2', type: 'pull_request', repoName: 'shashank/react-dashboard', title: 'Updated sidebar styles', date: new Date(Date.now() - 3600000).toISOString() },
    { _id: 'a3', type: 'issue', repoName: 'shashank/api-gateway', title: 'Fix: connection timeout in prod', date: new Date(Date.now() - 7200000).toISOString() },
    { _id: 'a4', type: 'fork', repoName: 'google/meridian', title: 'Forked google/meridian', date: new Date(Date.now() - 86400000).toISOString() }
  ],
  total: 4,
  page: 1,
  pages: 1
};

export const mockUser = {
  username: 'shashank-demo',
  name: 'Shashank Vanama',
  avatarUrl: 'https://github.com/identicons/shashank.png',
  githubId: '12345678',
  bio: 'Demo user for ostracker'
};
