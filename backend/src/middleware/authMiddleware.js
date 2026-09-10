import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { verifyToken } from '../utils/security.js';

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

    // Lookup user in MongoDB
    let user = await User.findById(decoded.id).select('-password');

    // Fallback lookup by email if id format was changed
    if (!user && decoded.email) {
      user = await User.findOne({ email: decoded.email.toLowerCase() }).select('-password');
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
    }

    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await User.findById(decoded.id).select('-password');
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

export default authenticateUser;
