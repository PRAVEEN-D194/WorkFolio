import { AuthAPI } from './api';

const TOKEN_KEY = 'cpi_token';
const USER_KEY = 'cpi_user';
const ROLE_KEY = 'cpi_role';

export const authService = {
  /**
   * Login user with credentials
   */
  async login({ email, password, rememberMe = false }) {
    try {
      const response = await AuthAPI.login({ email, password });
      const { user, token } = response.data;
      
      this.saveSession(user, token, rememberMe);
      return { success: true, user, token };
    } catch (error) {
      let message = error.response?.data?.message || error.response?.data?.error;
      if (!message) {
        if (error.code === 'ERR_NETWORK' || !error.response) {
          message = 'Cannot connect to backend server. Please ensure the backend is running on port 5000.';
        } else {
          message = 'Invalid email or password.';
        }
      }
      return { success: false, error: message };
    }
  },

  /**
   * Register new student or staff account
   */
  async register({ name, email, password, role, department }) {
    try {
      const response = await AuthAPI.register({ name, email, password, role, department });
      const { user, token } = response.data;
      
      this.saveSession(user, token, true);
      return { success: true, user, token };
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.error || 'Registration failed. Please check your information.';
      return { success: false, error: message };
    }
  },

  /**
   * Save session to storage
   */
  saveSession(user, token, rememberMe = true) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    if (user) {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      if (user.role) {
        localStorage.setItem(ROLE_KEY, user.role);
      }
    }
    if (!rememberMe) {
      sessionStorage.setItem('cpi_session_only', 'true');
    }
  },

  /**
   * Get authenticated user profile from storage
   */
  getUser() {
    try {
      const stored = localStorage.getItem(USER_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      return null;
    }
  },

  /**
   * Get JWT / Session token
   */
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Get current role
   */
  getRole() {
    return localStorage.getItem(ROLE_KEY) || 'Student';
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return Boolean(localStorage.getItem(TOKEN_KEY) && localStorage.getItem(USER_KEY));
  },

  /**
   * Logout user and clear stored authentication
   */
  async logout() {
    try {
      await AuthAPI.logout();
    } catch (e) {
      // Non-blocking if offline or session already terminated
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(ROLE_KEY);
      sessionStorage.removeItem('cpi_session_only');
    }
  }
};

export default authService;
