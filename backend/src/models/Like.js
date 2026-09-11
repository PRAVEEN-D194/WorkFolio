import mongoose from 'mongoose';

const likeSchema = new mongoose.Schema(
  {
    reportId: {
      type: String,
      trim: true,
      index: true
    },
    problemId: {
      type: String,
      trim: true,
      index: true
    },
    userId: {
      type: String,
      required: [true, 'User ID is required'],
      trim: true,
      index: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: false,
    strict: false
  }
);

// Compound unique indexes: guarantees at most ONE like per student per report/problem
likeSchema.index({ reportId: 1, userId: 1 }, { unique: true, sparse: true });
likeSchema.index({ problemId: 1, userId: 1 }, { unique: true, sparse: true });

const Like = mongoose.models.Like || mongoose.model('Like', likeSchema);

export default Like;

