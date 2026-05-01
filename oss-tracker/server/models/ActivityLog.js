import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['commit', 'pull_request', 'issue', 'review', 'fork', 'star'], required: true },
    repoName: { type: String, required: true },
    repoUrl: { type: String },
    title: { type: String },
    url: { type: String },
    date: { type: Date, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.model('ActivityLog', activityLogSchema);
