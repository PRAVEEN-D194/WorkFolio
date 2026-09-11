import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, ArrowRight, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal';
import { useApp } from '../context/AppContext';

// Generic college email validation regex
const COLLEGE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

// Official demo personas with real stock photography avatars
const PERSONAS = [
  {
    role: 'Student',
    name: 'Praveen M.',
    title: 'Student Representative',
    dept: 'IV Year CSE',
    email: 'praveen.student@student.net',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&h=120&q=80',
    badge: 'Student Portal'
  },
  {
    role: 'Staff',
    name: 'Murugesan K.',
    title: 'Senior Field Technician',
    dept: 'Maintenance & Electrical',
    email: 'murugesan.staff@faculty.net',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&h=120&q=80',
    badge: 'Facility Ops'
  },
  {
    role: 'Admin',
    name: 'Dr. K. Praveen',
    title: 'Operations Director',
    dept: 'Institutional Lead',
    email: 'praveen.admin@faculty.net',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&h=120&q=80',
    badge: 'Lead Admin'
  }
];

export default function Login() {
  const { login, notify } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0]);

  const [formData, setFormData] = useState({
    email: PERSONAS[0].email,
    password: 'password',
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
        error = 'Please enter a valid email address.';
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
          role === 'Student' ? '/student' : role === 'Staff' ? '/staff' : '/admin'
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
  const handleDemoFill = (persona) => {
    setSelectedPersona(persona);
    setFormData({
      email: persona.email,
      password: 'password',
      rememberMe: true
    });
    setErrors({});
    setServerError('');
  };

  return (
    <AuthLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="space-y-1.5 text-left">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Welcome Back
          </h2>
          <p className="typography-card-desc text-xs sm:text-sm text-ink-muted">
            Sign in with your college credentials to continue.
          </p>
        </div>

        {/* Role Persona Switcher with Real Stock Avatars */}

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
            placeholder="e.g. user@student.net or user@faculty.net"
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            icon={Mail}
            required
            helperText="Enter your @student.net or @faculty.net email"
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
            className="w-full typography-btn-primary py-3 px-5 rounded-full flex items-center justify-center space-x-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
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

        {/* Quick Demo Credentials Helper */}
        <div className="pt-3 border-t border-border/70 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-ink-muted font-sans">
            <span className="flex items-center gap-1 uppercase tracking-wider font-semibold">
              <Sparkles className="w-3 h-3 text-signal-mid" />
              Quick Demo Personas
            </span>
            {/* <span className="text-[10px] text-ink-muted/80">Default Password: demo123</span> */}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PERSONAS.map((p) => {
              const isSelected = selectedPersona.role === p.role;
              return (
                <button
                  key={p.role}
                  type="button"
                  onClick={() => handleDemoFill(p)}
                  className={`py-1.5 px-2 text-xs font-sans rounded-full border transition-all text-center flex items-center justify-center space-x-1.5 cursor-pointer ${isSelected
                    ? 'bg-[#1E2A78] text-white border-[#1E2A78] font-semibold shadow-xs'
                    : 'bg-white/70 hover:bg-white border-border hover:border-[#1E2A78]/40 text-ink hover:text-[#1E2A78]'
                    }`}
                >
                  <img src={p.avatar} alt="" className="w-3.5 h-3.5 rounded-full object-cover" />
                  <span>{p.role}</span>
                </button>
              );
            })}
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
