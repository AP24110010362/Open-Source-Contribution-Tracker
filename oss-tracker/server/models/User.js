import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    githubId: { type: String, required: true, unique: true },
    username: { type: String, required: true },
    name: { type: String },
    email: { type: String },
    avatarUrl: { type: String },
    profileUrl: { type: String },
    bio: { type: String },
    location: { type: String },
    publicRepos: { type: Number, default: 0 },
    followers: { type: Number, default: 0 },
    following: { type: Number, default: 0 },
    accessToken: { type: String, required: true },
    lastSynced: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
