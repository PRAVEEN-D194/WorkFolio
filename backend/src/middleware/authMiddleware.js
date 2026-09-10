import { verifyToken } from '../utils/security.js';
import { store } from '../db/store.js';

/**
 * Authentication Middleware:
 * Verifies bearer token / Supabase session token and attaches authenticated user
 */
export function authenticateUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please sign in.'
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Invalid authorization token.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: 'Session expired or invalid. Please sign in again.'
      });
    }

    // Lookup user in store
    const user = (decoded.id && store.findUserById(decoded.id)) ||
                 (decoded.email && store.findUserByEmail(decoded.email)) ||
                 {
                   id: decoded.id || 'u-auth-user',
                   email: decoded.email,
                   name: decoded.name || 'Campus User',
                   role: decoded.role || 'Student',
                   department: decoded.department || 'General'
                 };

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: (user.role || 'Student').toLowerCase(),
      department: user.department || 'General'
    };

    next();
  } catch (err) {
    console.error('Authentication middleware error:', err);
    return res.status(401).json({
      success: false,
      error: 'Authentication failed.'
    });
  }
}

/**
 * Role-Based Authorization Middleware:
 * Verifies that the authenticated user has one of the allowed roles
 * Usage: requireRole('admin') or requireRole('staff', 'admin')
 */
export function requireRole(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please sign in.'
      });
    }

    const userRole = (req.user.role || '').toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: 'Access restricted. You do not have permission to perform this operation.'
      });
    }

    next();
  };
}

/**
 * Optional Authentication:
 * Attaches req.user if a valid token is present, but doesn't block unauthenticated requests
 */
export function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const decoded = verifyToken(token);
      if (decoded) {
        const user = (decoded.id && store.findUserById(decoded.id)) ||
                     (decoded.email && store.findUserByEmail(decoded.email)) ||
                     decoded;
        req.user = {
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user.role || 'Student').toLowerCase(),
          department: user.department || 'General'
        };
      }
    }
  } catch (e) {
    // Ignore error for optional auth
  }
  next();
}
