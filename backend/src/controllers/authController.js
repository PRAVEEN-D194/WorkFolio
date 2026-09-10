import { store } from '../db/store.js';
import { verifyPassword, generateToken, verifyToken } from '../utils/security.js';

// Strictly enforce official Chennai Institute of Technology email domain
const COLLEGE_EMAIL_REGEX = /^[^\s@]+@citchennai\.net$/i;

export const authController = {
  /**
   * User Registration (Students & Staff only)
   * POST /api/auth/register
   */
  async register(req, res) {
    try {
      const { name, email, password, role = 'Student', department } = req.body;

      // 1. Required field validations
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, error: 'Full name is required.' });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ success: false, error: 'Email address is required.' });
      }

      // 2. Strict @citchennai.net College Domain Check
      if (!COLLEGE_EMAIL_REGEX.test(email.trim())) {
        return res.status(400).json({
          success: false,
          error: 'Please use your official college email address (@citchennai.net).'
        });
      }

      if (!password || typeof password !== 'string' || password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Password must be at least 6 characters long.'
        });
      }

      // 3. Strict Role Validation - Disallow Admin signup
      const normalizedRole = (role || '').trim().toLowerCase();
      if (normalizedRole === 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Administrator accounts cannot be registered publicly. Please contact institutional IT.'
        });
      }

      const assignedRole = normalizedRole === 'staff' ? 'Staff' : 'Student';

      // 4. Check for existing email
      const existingUser = store.findUserByEmail(email);
      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'An account with this email already exists.'
        });
      }

      // 5. Create user in store
      const newUser = store.createUser({
        name: name.trim(),
        email: email.trim(),
        password,
        role: assignedRole,
        department: department || (assignedRole === 'Staff' ? 'Maintenance' : 'Computer Science')
      });

      // 6. Generate secure session token
      const token = generateToken(newUser);

      return res.status(201).json({
        success: true,
        message: 'Account registered successfully.',
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          department: newUser.department
        },
        token
      });

    } catch (err) {
      console.error('Registration error:', err);
      return res.status(500).json({
        success: false,
        error: 'Unable to complete registration. Please try again.'
      });
    }
  },

  /**
   * User Login
   * POST /api/auth/login
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // 1. Validation
      if (!email || !email.trim()) {
        return res.status(400).json({ success: false, error: 'Please enter your email address.' });
      }

      // 2. Strict @citchennai.net College Domain Check
      if (!COLLEGE_EMAIL_REGEX.test(email.trim())) {
        return res.status(400).json({
          success: false,
          error: 'Please use your official college email address (@citchennai.net).'
        });
      }

      if (!password) {
        return res.status(400).json({ success: false, error: 'Password is required.' });
      }

      // 3. Find user
      const user = store.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password.'
        });
      }

      // 4. Verify password
      const isMatch = verifyPassword(password, user.passwordHash || user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: 'Invalid email or password.'
        });
      }

      // 5. Generate token
      const token = generateToken(user);

      return res.json({
        success: true,
        message: 'Login successful.',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department
        },
        token
      });

    } catch (err) {
      console.error('Login error:', err);
      return res.status(500).json({
        success: false,
        error: 'Unable to connect to the server. Please try again.'
      });
    }
  },

  /**
   * Verify Session / Get Current User
   * GET /api/auth/me
   */
  async getMe(req, res) {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

      if (!token) {
        return res.status(401).json({ success: false, error: 'No authorization token provided.' });
      }

      const decoded = verifyToken(token);
      if (!decoded || !decoded.id) {
        return res.status(401).json({ success: false, error: 'Session expired or invalid.' });
      }

      const user = store.findUserById(decoded.id) || store.findUserByEmail(decoded.email);
      if (!user) {
        return res.status(404).json({ success: false, error: 'User account not found.' });
      }

      return res.json({
        success: true,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department
        }
      });
    } catch (err) {
      console.error('Auth verification error:', err);
      return res.status(500).json({ success: false, error: 'Failed to verify authentication.' });
    }
  }
};
