import mongoose from 'mongoose';

const repositorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    repoId: { type: Number, required: true },
    repoName: { type: String, required: true },
    fullName: { type: String, required: true },
    repoUrl: { type: String },
    description: { type: String },
    language: { type: String },
    starsCount: { type: Number, default: 0 },
    forksCount: { type: Number, default: 0 },
    isPrivate: { type: Boolean, default: false },
    isFork: { type: Boolean, default: false },
    createdAt: { type: Date },
    pushedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Repository', repositorySchema);
