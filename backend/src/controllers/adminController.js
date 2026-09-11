import mongoose from 'mongoose';
import Problem from '../models/Problem.js';
import Department from '../models/Department.js';
import ProblemUpdate from '../models/ProblemUpdate.js';
import User from '../models/User.js';

/**
 * Admin Dashboard High-Level Metrics
 * Uses high-performance MongoDB Aggregation Pipelines
 * GET /api/admin/dashboard
 */
export const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [statusCounts, severityCounts, timeMetrics, totalUsers] = await Promise.all([
      // 1. Group by status
      Problem.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),

      // 2. Group by severity
      Problem.aggregate([
        {
          $group: {
            _id: '$severity',
            count: { $sum: 1 }
          }
        }
      ]),

      // 3. Time-window counts
      Problem.aggregate([
        {
          $facet: {
            total: [{ $count: 'count' }],
            thisWeek: [
              { $match: { createdAt: { $gte: oneWeekAgo } } },
              { $count: 'count' }
            ],
            thisMonth: [
              { $match: { createdAt: { $gte: oneMonthAgo } } },
              { $count: 'count' }
            ],
            critical: [
              { $match: { severity: 'Critical', status: { $ne: 'Resolved' } } },
              { $count: 'count' }
            ]
          }
        }
      ]),

      // 4. User stats
      User.countDocuments({ isActive: true })
    ]);

    const statusMap = {};
    statusCounts.forEach(s => {
      statusMap[s._id] = s.count;
    });

    const total = timeMetrics[0]?.total[0]?.count || 0;
    const submitted = statusMap['Submitted'] || 0;
    const underReview = statusMap['Under Review'] || 0;
    const assigned = statusMap['Assigned'] || 0;
    const inProgress = statusMap['In Progress'] || 0;
    const resolved = statusMap['Resolved'] || 0;
    const rejected = statusMap['Rejected'] || 0;
    const reopened = statusMap['Reopened'] || 0;

    const critical = timeMetrics[0]?.critical[0]?.count || 0;
    const problemsThisWeek = timeMetrics[0]?.thisWeek[0]?.count || 0;
    const problemsThisMonth = timeMetrics[0]?.thisMonth[0]?.count || 0;

    const pending = submitted + underReview + assigned;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

    const summaryData = {
      total,
      submitted,
      underReview,
      assigned,
      inProgress,
      resolved,
      rejected,
      reopened,
      pending,
      critical,
      problemsThisWeek,
      problemsThisMonth,
      resolutionRate,
      activeUsers: totalUsers
    };

    return res.json({
      success: true,
      data: summaryData,
      analytics: {
        totalReports: total,
        activeClusters: pending + inProgress,
        resolvedToday: resolved,
        criticalIssues: critical,
        clusterCount: total,
        avgResolutionTime: '3.8 hours'
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin Statistics & Detailed Breakdown
 * GET /api/admin/statistics
 */
export const getStatistics = async (req, res, next) => {
  try {
    const [byCategory, byDepartment, bySeverity, byStatus, recentActivity] = await Promise.all([
      // Problems by Category
      Problem.aggregate([
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // Problems by Department
      Problem.aggregate([
        {
          $lookup: {
            from: 'departments',
            localField: 'assignedDepartment',
            foreignField: '_id',
            as: 'dept'
          }
        },
        {
          $unwind: {
            path: '$dept',
            preserveNullAndEmptyArrays: true
          }
        },
        {
          $group: {
            _id: { $ifNull: ['$dept.name', 'Unassigned'] },
            count: { $sum: 1 },
            inProgress: { $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] } },
            resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // Problems by Severity
      Problem.aggregate([
        {
          $group: {
            _id: '$severity',
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),

      // Problems by Status
      Problem.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),

      // Recent Activity Log
      ProblemUpdate.find()
        .populate('problem', 'title category severity status')
        .populate('updatedBy', 'name role')
        .sort({ createdAt: -1 })
        .limit(15)
    ]);

    return res.json({
      success: true,
      data: {
        byCategory,
        byDepartment,
        bySeverity,
        byStatus,
        recentActivity
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin Problems List with Advanced Filters
 * GET /api/admin/problems
 */
export const getAdminProblems = async (req, res, next) => {
  try {
    const {
      category,
      severity,
      priority,
      status,
      department,
      search,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    const query = {};

    if (category) query.category = category;
    if (severity) query.severity = severity;
    if (priority) query.priority = priority;
    if (status) query.status = status;

    if (department) {
      if (mongoose.Types.ObjectId.isValid(department)) {
        query.assignedDepartment = department;
      } else {
        const deptDoc = await Department.findOne({
          name: { $regex: new RegExp(`^${department}$`, 'i') }
        });
        if (deptDoc) query.assignedDepartment = deptDoc._id;
      }
    }

    if (search && search.trim()) {
      const q = search.trim();
      const searchRegex = new RegExp(q, 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { 'location.block': searchRegex },
        { 'location.room': searchRegex },
        { 'aiAnalysis.summary': searchRegex }
      ];
    }

    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 50;
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = order === 'asc' ? 1 : -1;

    const [problems, total] = await Promise.all([
      Problem.find(query)
        .populate('reportedBy', 'name email department role profileImage')
        .populate('assignedDepartment', 'name code description')
        .populate('assignedTo', 'name email department')
        .populate({
          path: 'updates',
          populate: { path: 'updatedBy', select: 'name role' }
        })
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limitNum),
      Problem.countDocuments(query)
    ]);

    return res.json({
      success: true,
      count: problems.length,
      total,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum) || 1
      },
      data: problems
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all active staff users for assignment
 * GET /api/admin/staff
 */
export const getStaffUsers = async (req, res, next) => {
  try {
    const staff = await User.find({ role: 'staff', isActive: true })
      .select('_id id name email department role profileImage')
      .sort({ name: 1 });

    return res.json({
      success: true,
      count: staff.length,
      data: staff,
      staff
    });
  } catch (error) {
    next(error);
  }
};

export const adminController = {
  getDashboard,
  getStatistics,
  getAdminProblems,
  getStaffUsers
};

export default adminController;
