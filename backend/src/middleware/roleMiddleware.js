/**
 * Restrict routes to specific roles (student, staff, admin)
 * Usage: requireRole('admin') or requireRole('staff', 'admin')
 */
export const requireRole = (...roles) => {
  const normalizedRoles = roles.map(r => r.toLowerCase().trim());

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const userRole = (req.user.role || '').toLowerCase().trim();

    if (!normalizedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`
      });
    }

    next();
  };
};

export const authorizeRoles = requireRole;
export default requireRole;
