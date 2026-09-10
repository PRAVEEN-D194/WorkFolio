import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function PasswordInput({
  id,
  name,
  label = 'Password',
  placeholder = '••••••••',
  value,
  onChange,
  onBlur,
  error,
  required = false,
  autoComplete = 'current-password',
  disabled = false,
  showStrengthMeter = false
}) {
  const [showPassword, setShowPassword] = useState(false);

  // Simple password strength calculation
  const getStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass) || /[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0 - 4
  };

  const strength = getStrength(value);

  const getStrengthLabel = (score) => {
    switch (score) {
      case 1: return { text: 'Weak', color: 'bg-signal-high text-signal-high' };
      case 2: return { text: 'Fair', color: 'bg-signal-mid text-signal-mid' };
      case 3: return { text: 'Good', color: 'bg-signal-low text-signal-low' };
      case 4: return { text: 'Strong', color: 'bg-signal-low text-signal-low' };
      default: return { text: 'Too short', color: 'bg-border text-ink-muted' };
    }
  };

  const strengthInfo = getStrengthLabel(strength);

  return (
    <div className="space-y-1.5 text-left w-full">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-ink tracking-tight select-none"
        >
          {label} {required && <span className="text-signal-high">*</span>}
        </label>
        {showStrengthMeter && value && (
          <span className="text-[11px] font-mono font-medium">
            Strength: <span className={strengthInfo.color.split(' ')[1]}>{strengthInfo.text}</span>
          </span>
        )}
      </div>

      <div className="relative rounded-input transition-all">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
          <Lock className="w-4 h-4" aria-hidden="true" />
        </div>

        <input
          id={id}
          name={name || id}
          type={showPassword ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full text-sm bg-surface text-ink placeholder:text-ink-muted/50 border rounded-input py-2.5 pl-9 pr-10 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/20 ${
            error
              ? 'border-signal-high focus:border-signal-high focus:ring-signal-high/20'
              : 'border-border focus:border-accent'
          } ${disabled ? 'opacity-60 cursor-not-allowed bg-black/5 dark:bg-white/5' : ''}`}
        />

        <button
          type="button"
          onClick={() => setShowPassword(prev => !prev)}
          tabIndex={0}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-ink-muted hover:text-ink transition-colors focus:outline-none"
        >
          {showPassword ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Password Strength Progress Bars for Signup */}
      {showStrengthMeter && value && (
        <div className="grid grid-cols-4 gap-1.5 pt-1">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`h-1 rounded-full transition-colors ${
                strength >= step ? strengthInfo.color.split(' ')[0] : 'bg-border'
              }`}
            />
          ))}
        </div>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center space-x-1.5 text-xs text-signal-high font-medium animate-fadeIn pt-0.5"
        >
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
