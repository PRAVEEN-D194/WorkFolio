import mongoose from 'mongoose';
import Department from '../models/Department.js';
import Problem from '../models/Problem.js';

/**
 * Get all active departments with problem stats
 * GET /api/departments
 */
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find({ isActive: true })
      .populate('head', 'name email')
      .populate('members', 'name email')
      .sort({ name: 1 });

    // Calculate live problem stats per department using aggregation
    const problemCounts = await Problem.aggregate([
      {
        $group: {
          _id: '$assignedDepartment',
          total: { $sum: 1 },
          active: {
            $sum: {
              $cond: [{ $in: ['$status', ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Reopened']] }, 1, 0]
            }
          },
          resolved: {
            $sum: {
              $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const countMap = {};
    problemCounts.forEach(c => {
      if (c._id) {
        countMap[c._id.toString()] = {
          total: c.total,
          active: c.active,
          resolved: c.resolved
        };
      }
    });

    const enrichedDepartments = departments.map(d => {
      const stats = countMap[d._id.toString()] || { total: 0, active: 0, resolved: 0 };
      const headName = d.head?.name || (typeof d.head === 'string' ? d.head : 'Assigned Staff');
      return {
        id: d.code || d.name || d._id,
        _id: d._id,
        name: d.name,
        code: d.code,
        description: d.description,
        head: headName,
        headUser: d.head,
        members: d.members,
        isActive: d.isActive,
        workloadLevel: stats.active > 5 ? 'High' : stats.active > 2 ? 'Medium' : 'Low',
        averageResolutionHours: 4.5,
        stats,
        // Backward compatibility properties for frontend
        activeProblems: stats.active,
        totalResolved: stats.resolved,
        slaCompliance: 96
      };
    });

    return res.json({
      success: true,
      count: enrichedDepartments.length,
      data: enrichedDepartments,
      departments: enrichedDepartments // Frontend backward compatibility
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new department
 * POST /api/departments
 */
export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description = '', head = null, members = [] } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department name is required.'
      });
    }

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Department code is required.'
      });
    }

    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();

    const existing = await Department.findOne({
      $or: [
        { name: cleanName },
        { code: cleanCode }
      ]
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A department with this name or code already exists.'
      });
    }

    const department = await Department.create({
      name: cleanName,
      code: cleanCode,
      description: description.trim(),
      head: head && mongoose.Types.ObjectId.isValid(head) ? head : null,
      members: Array.isArray(members) ? members.filter(m => mongoose.Types.ObjectId.isValid(m)) : []
    });

    return res.status(201).json({
      success: true,
      message: 'Department created successfully.',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update existing department
 * PUT /api/departments/:id
 */
export const updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, code, description, head, members, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid department ID format.'
      });
    }

    const department = await Department.findById(id);
    if (!department) {
      return res.status(404).json({
        success: false,
        message: 'Department not found.'
      });
    }

    if (name) department.name = name.trim();
    if (code) department.code = code.trim().toUpperCase();
    if (description !== undefined) department.description = description.trim();
    if (head !== undefined) department.head = head && mongoose.Types.ObjectId.isValid(head) ? head : null;
    if (members !== undefined && Array.isArray(members)) {
      department.members = members.filter(m => mongoose.Types.ObjectId.isValid(m));
    }
    if (isActive !== undefined) department.isActive = Boolean(isActive);

    await department.save();

    return res.json({
      success: true,
      message: 'Department updated successfully.',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

export const departmentController = {
  getDepartments,
  createDepartment,
  updateDepartment
};

export default departmentController;
