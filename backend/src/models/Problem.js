import mongoose from 'mongoose';

export const PROBLEM_CATEGORIES = [
  'Electrical',
  'Plumbing',
  'Cleanliness',
  'Infrastructure',
  'Road & Transport',
  'Internet & Network',
  'Wi-Fi',
  'Network',
  'HVAC',
  'Sanitation',
  'Academic',
  'Classroom',
  'Laboratory',
  'Hostel',
  'Library',
  'Security',
  'Water Supply',
  'Waste Management',
  'Other'
];

export const PROBLEM_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const PROBLEM_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
export const PROBLEM_STATUSES = [
  'Submitted',
  'Acknowledged',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
  'Reopened',
  'Reported'
];

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true
    },
    publicId: {
      type: String,
      default: ''
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const locationSchema = new mongoose.Schema(
  {
    block: {
      type: String,
      default: '',
      trim: true
    },
    floor: {
      type: String,
      default: '',
      trim: true
    },
    room: {
      type: String,
      default: '',
      trim: true
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    }
  },
  { _id: false }
);

const aiAnalysisSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      default: ''
    },
    severity: {
      type: String,
      default: ''
    },
    priority: {
      type: String,
      default: ''
    },
    recommendedDepartment: {
      type: String,
      default: ''
    },
    summary: {
      type: String,
      default: ''
    },
    extractedKeywords: [
      {
        type: String
      }
    ],
    confidence: {
      type: Number,
      default: 0.95
    },
    analyzedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Problem title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: PROBLEM_CATEGORIES,
        message: '{VALUE} is not an authorized category'
      },
      default: 'Other'
    },
    severity: {
      type: String,
      enum: {
        values: PROBLEM_SEVERITIES,
        message: '{VALUE} is not a valid severity level'
      },
      default: 'Medium'
    },
    priority: {
      type: String,
      enum: {
        values: PROBLEM_PRIORITIES,
        message: '{VALUE} is not a valid priority level'
      },
      default: 'Medium'
    },
    location: {
      type: locationSchema,
      default: () => ({})
    },
    images: {
      type: [imageSchema],
      default: []
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reported by user reference is required'],
      index: true
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
      index: true
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    status: {
      type: String,
      enum: {
        values: PROBLEM_STATUSES,
        message: '{VALUE} is not a valid status'
      },
      default: 'Submitted',
      index: true
    },
    aiAnalysis: {
      type: aiAnalysisSchema,
      default: () => ({})
    },
    updates: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProblemUpdate'
      }
    ],
    resolvedAt: {
      type: Date,
      default: null
    },
    cluster_id: {
      type: String,
      default: null,
      index: true
    },
    clusterTitle: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

// Indexes for high performance querying & analytics
problemSchema.index({ reportedBy: 1, createdAt: -1 });
problemSchema.index({ status: 1, createdAt: -1 });
problemSchema.index({ category: 1, severity: 1 });
problemSchema.index({ assignedDepartment: 1, status: 1 });
problemSchema.index({ createdAt: -1 });

const Problem = mongoose.models.Problem || mongoose.model('Problem', problemSchema);

export default Problem;
