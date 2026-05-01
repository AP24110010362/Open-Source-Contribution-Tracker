import express from 'express';
import axios from 'axios';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';

const router = express.Router();

function getRedirectUri(req) {
  if (process.env.GITHUB_REDIRECT_URI) return process.env.GITHUB_REDIRECT_URI;
  if (process.env.SERVER_URL) return `${process.env.SERVER_URL.replace(/\/$/, '')}/api/auth/github/callback`;
  return `${req.protocol}://${req.get('host')}/api/auth/github/callback`;
}

// Step 1: Redirect to GitHub OAuth
router.get('/github', (req, res) => {
  const redirectUri = getRedirectUri(req);
  const githubAuthUrl = `https://github.com/login/oauth/authorize?${new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    scope: 'repo,user,read:org',
    redirect_uri: redirectUri,
  }).toString()}`;
  res.redirect(githubAuthUrl);
});

// Step 2: GitHub OAuth callback
router.get('/github/callback', async (req, res) => {
  const { code, error } = req.query;
  const redirectUri = getRedirectUri(req);

  if (error) {
    return res.redirect(`${process.env.CLIENT_URL}/login?error=${encodeURIComponent(error)}`);
  }
  if (!code) return res.redirect(`${process.env.CLIENT_URL}/login?error=no_code`);
  if (mongoose.connection.readyState !== 1) {
    return res.redirect(`${process.env.CLIENT_URL}/login?error=db_unavailable`);
  }

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: redirectUri,
      },
      { headers: { Accept: 'application/json' } }
    );

    const { access_token } = tokenResponse.data;
    if (!access_token) return res.redirect(`${process.env.CLIENT_URL}/login?error=no_token`);

    // Fetch GitHub user profile
    const profileResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const githubUser = profileResponse.data;

    // Upsert user in DB
    const user = await User.findOneAndUpdate(
      { githubId: String(githubUser.id) },
      {
        githubId: String(githubUser.id),
        username: githubUser.login,
        name: githubUser.name,
        email: githubUser.email,
        avatarUrl: githubUser.avatar_url,
        profileUrl: githubUser.html_url,
        bio: githubUser.bio,
        location: githubUser.location,
        publicRepos: githubUser.public_repos,
        followers: githubUser.followers,
        following: githubUser.following,
        accessToken: access_token,
      },
      { upsert: true, new: true }
    );

    // Issue JWT
    const jwtToken = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.redirect(`${process.env.CLIENT_URL}/auth/callback?token=${jwtToken}`);
  } catch (error) {
    console.error('GitHub OAuth error:', error.response?.data || error.message);
    res.redirect(`${process.env.CLIENT_URL}/login?error=oauth_failed`);
  }
});

// Get current user
router.get('/me', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: 'Database unavailable' });
    }

    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-accessToken');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

export default router;
