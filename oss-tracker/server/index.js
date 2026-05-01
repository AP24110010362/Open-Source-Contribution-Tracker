import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import githubRoutes from './routes/github.js';
import userRoutes from './routes/user.js';

dotenv.config();
mongoose.set('bufferCommands', false);

const app = express();
const PORT = process.env.PORT || 5000;
let retryTimer = null;

const dbStateLabel = () => {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
};

const scheduleReconnect = () => {
  if (retryTimer) return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    connectMongo();
  }, 15000);
};

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/user', userRoutes);

// Health check
app.get('/api/health', (req, res) =>
  res.json({
    status: mongoose.connection.readyState === 1 ? 'OK' : 'DEGRADED',
    db: dbStateLabel(),
    timestamp: new Date(),
  })
);

async function connectMongo() {
  if (!process.env.MONGODB_URI) {
    console.error('MongoDB connection string missing: set MONGODB_URI in server/.env');
    return;
  }

  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.error('Protected routes and GitHub sign-in will stay unavailable until MongoDB is reachable.');
    scheduleReconnect();
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB disconnected');
  scheduleReconnect();
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectMongo();
});
