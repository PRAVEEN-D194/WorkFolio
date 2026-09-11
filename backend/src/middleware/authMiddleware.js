import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { verifyToken } from '../utils/security.js';
import { store } from '../db/store.js';

/**
 * Protect routes: verifies JWT and attaches active authenticated user to req.user
 */
export const authenticateUser = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid token. Please sign in again.'
      });
    }

    // Lookup user in MongoDB or local store
    let user = null;
    if (User.db && User.db.readyState === 1) {
      try {
        if (decoded.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
          user = await User.findById(decoded.id).select('-password');
        }
        if (!user && decoded.email) {
          user = await User.findOne({ email: decoded.email.toLowerCase() }).select('-password');
        }
      } catch (err) {
        // Fall back below
      }
    }

    if (!user) {
      const storeUser = store.getUserById(decoded.id) || (decoded.email ? store.getUserByEmail(decoded.email) : null);
      if (storeUser) {
        user = {
          _id: storeUser.id,
          id: storeUser.id,
          name: storeUser.name,
          email: storeUser.email,
          role: storeUser.role ? storeUser.role.toLowerCase() : 'student',
          department: storeUser.department || '',
          isActive: true
        };
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account belonging to this token no longer exists.'
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact administration.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication middleware error:', error);
    return res.status(401).json({
      success: false,
      message: 'Authentication failed. Please sign in again.'
    });
  }
};

/**
 * Optional Authentication Middleware:
 * Attaches user to req.user if a valid token is present, but doesn't block the request if absent.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    let token = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        let user = null;
        if (User.db && User.db.readyState === 1) {
          try {
            if (decoded.id && mongoose.Types.ObjectId.isValid(decoded.id)) {
              user = await User.findById(decoded.id).select('-password');
            }
            if (!user && decoded.email) {
              user = await User.findOne({ email: decoded.email.toLowerCase() }).select('-password');
            }
          } catch (e) {
            // fallback below
          }
        }

        if (!user) {
          const storeUser = store.getUserById(decoded.id) || (decoded.email ? store.getUserByEmail(decoded.email) : null);
          if (storeUser) {
            user = {
              _id: storeUser.id,
              id: storeUser.id,
              name: storeUser.name,
              email: storeUser.email,
              role: storeUser.role ? storeUser.role.toLowerCase() : 'student',
              department: storeUser.department || '',
              isActive: true
            };
          }
        }

        if (user && user.isActive) {
          req.user = user;
        }
      }
    }
  } catch (e) {
    // Non-blocking
  }
  next();
};

/**
 * Role-based authorization middleware:
 * Ensures the authenticated user has one of the allowed roles.
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.'
      });
    }
    const userRole = (req.user.role || '').toLowerCase();
    const hasRole = allowedRoles.some(r => r.toLowerCase() === userRole);
    if (!hasRole) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized for this action.`
      });
    }
    next();
  };
};

export default authenticateUser;


