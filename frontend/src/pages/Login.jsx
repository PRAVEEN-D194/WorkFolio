import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal';
import { useApp } from '../context/AppContext';

// Strictly validate official Chennai Institute of Technology domain
const COLLEGE_EMAIL_REGEX = /^[^\s@]+@citchennai\.net$/i;

export default function Login() {
  const { login, notify } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);

  // Validate form fields
  const validateField = (name, value) => {
    let error = '';
    if (name === 'email') {
      if (!value.trim()) {
        error = 'Email address is required.';
      } else if (!COLLEGE_EMAIL_REGEX.test(value.trim())) {
        error = 'Please use your official college email address (@citchennai.net).';
      }
    } else if (name === 'password') {
      if (!value) {
        error = 'Password is required.';
      }
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;

    setFormData(prev => ({ ...prev, [name]: val }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // Validate all fields
    const emailErr = validateField('email', formData.email);
    const passErr = validateField('password', formData.password);

    if (emailErr || passErr) {
      setErrors({
        email: emailErr,
        password: passErr
      });
      return;
    }

    try {
      setIsLoading(true);
      const result = await login({
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe
      });

      if (result.success) {
        notify(`Welcome back, ${result.user.name}!`, 'success');
        
        // Role-based Redirection
        const role = result.user.role;
        const redirectPath = location.state?.from?.pathname || (
          role === 'Student' ? '/student' : '/admin'
        );
        navigate(redirectPath, { replace: true });
      } else {
        setServerError(result.error || 'Invalid email or password.');
      }
    } catch (err) {
      setServerError('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Fast Demo Credentials Auto-Fill
  const handleDemoFill = (roleType) => {
    if (roleType === 'Student') {
      setFormData({
        email: 'praveen.student@citchennai.net',
        password: 'password',
        rememberMe: true
      });
    } else if (roleType === 'Staff') {
      setFormData({
        email: 'murugesan.staff@citchennai.net',
        password: 'password',
        rememberMe: true
      });
    } else if (roleType === 'Admin') {
      setFormData({
        email: 'praveen.admin@citchennai.net',
        password: 'password',
        rememberMe: true
      });
    }
    setErrors({});
    setServerError('');
  };

  return (
    <AuthLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="space-y-1.5 text-left">
          <h2 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-ink">
            Welcome Back
          </h2>
          <p className="text-xs sm:text-sm text-ink-muted">
            Sign in with your CIT Chennai credentials to continue.
          </p>
        </div>

        {/* Global Error Banner */}
        {serverError && (
          <div
            role="alert"
            className="flex items-start space-x-2.5 p-3 rounded-input bg-signal-high/10 border border-signal-high/30 text-signal-high text-xs animate-fadeIn"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="font-medium">{serverError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          
          <AuthInput
            id="email"
            name="email"
            type="email"
            label="College Email Address"
            placeholder="e.g. name.dept2025@citchennai.net"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            icon={Mail}
            required
            helperText="Use your official college email (@citchennai.net)"
            autoComplete="email"
            disabled={isLoading}
          />

          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password}
            required
            autoComplete="current-password"
            disabled={isLoading}
          />

          {/* Remember Me & Forgot Password Row */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center space-x-2 cursor-pointer select-none">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                disabled={isLoading}
                className="w-4 h-4 rounded border-border text-accent focus:ring-accent accent-accent cursor-pointer"
              />
              <span className="text-ink-muted hover:text-ink">Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              className="text-accent hover:underline font-medium focus:outline-none"
            >
              Forgot Password?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-input bg-accent text-white text-sm font-medium hover:bg-accent/90 focus:outline-none focus:ring-2 focus:ring-accent/40 transition-all flex items-center justify-center space-x-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

        </form>

        {/* Quick Demo Credentials Autofill Helper */}
        <div className="pt-2 border-t border-border/70 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span className="flex items-center gap-1 font-mono uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-signal-mid" />
              Quick Demo Fill
            </span>
            <span className="text-[10px] text-ink-muted/70">Password: demo123</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleDemoFill('Student')}
              className="py-1.5 px-2 text-xs font-mono rounded-input bg-surface border border-border hover:border-accent text-ink hover:text-accent transition-colors text-center"
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('Staff')}
              className="py-1.5 px-2 text-xs font-mono rounded-input bg-surface border border-border hover:border-accent text-ink hover:text-accent transition-colors text-center"
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => handleDemoFill('Admin')}
              className="py-1.5 px-2 text-xs font-mono rounded-input bg-surface border border-border hover:border-accent text-ink hover:text-accent transition-colors text-center"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Switch to Signup */}
        <div className="text-center text-xs text-ink-muted pt-2">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="text-accent font-semibold hover:underline focus:outline-none"
          >
            Sign up
          </Link>
        </div>

      </div>

      {/* Forgot Password Information Dialog */}
      <ForgotPasswordModal
        isOpen={showForgotModal}
        onClose={() => setShowForgotModal(false)}
      />
    </AuthLayout>
  );
}
