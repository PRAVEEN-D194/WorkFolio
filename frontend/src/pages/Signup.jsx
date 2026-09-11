import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Building, ArrowRight, Loader2, AlertCircle, CheckCircle2, Shield } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthInput from '../components/auth/AuthInput';
import PasswordInput from '../components/auth/PasswordInput';
import { useApp } from '../context/AppContext';

// Role-based email validation regexes
const STUDENT_EMAIL_REGEX = /^[^\s@]+@student\.net$/i;
const FACULTY_EMAIL_REGEX = /^[^\s@]+@faculty\.net$/i;

export default function Signup() {
  const { signup, notify } = useApp();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Student', // 'Student' or 'Staff' only. Admin is strictly disallowed.
    department: 'Computer Science',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const departmentsList = [
    'Computer Science',
    'Electronics & Communication',
    'Electrical & Electronics',
    'Mechanical Engineering',
    'Civil Engineering',
    'Information Technology',
    'Maintenance',
    'Housekeeping',
    'Hostel Administration',
    'Security / Administration'
  ];

  const validateField = (name, value, allValues = formData) => {
    let error = '';
    switch (name) {
      case 'name':
        if (!value.trim()) {
          error = 'Full name is required.';
        } else if (value.trim().length < 2) {
          error = 'Name must be at least 2 characters long.';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email address is required.';
        } else if (allValues.role === 'Student' && !STUDENT_EMAIL_REGEX.test(value.trim())) {
          error = 'Please use your student email address ending with @student.net';
        } else if (allValues.role === 'Staff' && !FACULTY_EMAIL_REGEX.test(value.trim())) {
          error = 'Please use your faculty email address ending with @faculty.net';
        }
        break;
      case 'password':
        if (!value) {
          error = 'Password is required.';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters long.';
        }
        break;
      case 'confirmPassword':
        if (!value) {
          error = 'Please confirm your password.';
        } else if (value !== allValues.password) {
          error = 'Passwords do not match.';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleRoleChange = (newRole) => {
    const nextFormData = { ...formData, role: newRole };
    setFormData(nextFormData);
    if (formData.email) {
      const emailErr = validateField('email', formData.email, nextFormData);
      setErrors(prev => ({ ...prev, email: emailErr }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextFormData = { ...formData, [name]: value };
    setFormData(nextFormData);

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }

    if (name === 'password' && formData.confirmPassword) {
      const confirmErr = validateField('confirmPassword', formData.confirmPassword, nextFormData);
      setErrors(prev => ({ ...prev, confirmPassword: confirmErr }));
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

    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const err = validateField(key, formData[key], formData);
      if (err) newErrors[key] = err;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setIsLoading(true);
      const result = await signup({
        name: formData.name,
        email: formData.email,
        role: formData.role,
        department: formData.department,
        password: formData.password
      });

      if (result.success) {
        setIsSuccess(true);
        notify('Account created successfully!', 'success');
        setTimeout(() => {
          if (formData.role === 'Student') {
            navigate('/student', { replace: true });
          } else {
            navigate('/admin', { replace: true });
          }
        }, 1200);
      } else {
        setServerError(result.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setServerError('Unable to connect to the server. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-5">
        
        {/* Header */}
        <div className="space-y-1 text-left">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Create Your Account
          </h2>
          <p className="typography-card-desc text-xs sm:text-sm text-ink-muted">
            Join the campus intelligence network.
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

        {/* Success Banner */}
        {isSuccess && (
          <div
            role="status"
            className="flex items-start space-x-2.5 p-3 rounded-input bg-signal-low/10 border border-signal-low/30 text-signal-low text-xs animate-fadeIn"
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span className="font-medium">Account created successfully! Redirecting to your dashboard...</span>
          </div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          
          {/* Role Selection Tabs (Student & Staff Only) */}
          <div className="space-y-1.5 text-left">
            <label className="block text-xs font-medium text-ink tracking-tight">
              Select Your Role <span className="text-signal-high">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-surface border border-border rounded-input">
              <button
                type="button"
                onClick={() => handleRoleChange('Student')}
                className={`py-2 px-3 text-xs font-medium rounded-input transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                  formData.role === 'Student'
                    ? 'bg-accent text-white shadow-xs font-semibold'
                    : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Student</span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange('Staff')}
                className={`py-2 px-3 text-xs font-medium rounded-input transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                  formData.role === 'Staff'
                    ? 'bg-accent text-white shadow-xs font-semibold'
                    : 'text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Staff / Faculty</span>
              </button>
            </div>
            <p className="text-[11px] text-ink-muted/80">
              * Note: Administrator accounts are managed securely via backend provisioning.
            </p>
          </div>

          {/* Full Name */}
          <AuthInput
            id="name"
            name="name"
            label="Full Name"
            placeholder="e.g. Alex Johnson"
            value={formData.name}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.name}
            icon={User}
            required
            autoComplete="name"
            disabled={isLoading || isSuccess}
          />

          {/* College Email */}
          <AuthInput
            id="email"
            name="email"
            type="email"
            label={formData.role === 'Student' ? 'Student Email Address' : 'Faculty / Staff Email Address'}
            placeholder={formData.role === 'Student' ? 'e.g. name@student.net' : 'e.g. name@faculty.net'}
            value={formData.email}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.email}
            icon={Mail}
            required
            helperText={formData.role === 'Student' ? 'Must end with @student.net' : 'Must end with @faculty.net'}
            autoComplete="email"
            disabled={isLoading || isSuccess}
          />

          {/* Department */}
          <div className="space-y-1.5 text-left w-full">
            <label htmlFor="department" className="block text-xs font-medium text-ink tracking-tight">
              Department
            </label>
            <div className="relative rounded-input">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
                <Building className="w-4 h-4" />
              </div>
              <select
                id="department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                disabled={isLoading || isSuccess}
                className="w-full text-sm bg-surface text-ink border border-border rounded-input py-2.5 pl-9 pr-8 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent appearance-none cursor-pointer"
              >
                {departmentsList.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink-muted text-xs">▼</span>
            </div>
          </div>

          {/* Password with Strength Meter */}
          <PasswordInput
            id="password"
            name="password"
            label="Password"
            placeholder="Min. 6 characters"
            value={formData.password}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.password}
            required
            autoComplete="new-password"
            disabled={isLoading || isSuccess}
            showStrengthMeter={true}
          />

          {/* Confirm Password */}
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            placeholder="Re-enter password"
            value={formData.confirmPassword}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.confirmPassword}
            required
            autoComplete="new-password"
            disabled={isLoading || isSuccess}
          />

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isLoading || isSuccess}
              className="w-full typography-btn-primary py-3 px-5 rounded-full flex items-center justify-center space-x-2 shadow-xs disabled:opacity-60 disabled:cursor-not-allowed group cursor-pointer"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </div>

        </form>

        {/* Switch to Login */}
        <div className="text-center text-xs text-ink-muted pt-2 border-t border-border/70">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-accent font-semibold hover:underline focus:outline-none"
          >
            Sign in
          </Link>
        </div>

      </div>
    </AuthLayout>
  );
}
