import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function AuthInput({
  id,
  name,
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  icon: Icon,
  required = false,
  autoComplete,
  disabled = false,
  helperText
}) {
  return (
    <div className="space-y-1.5 text-left w-full">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-ink tracking-tight select-none"
        >
          {label} {required && <span className="text-signal-high">*</span>}
        </label>
        {helperText && !error && (
          <span className="text-[11px] text-ink-muted">{helperText}</span>
        )}
      </div>

      <div className="relative rounded-input transition-all">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-muted">
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
        )}

        <input
          id={id}
          name={name || id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full text-sm bg-surface text-ink placeholder:text-ink-muted/50 border rounded-input py-2.5 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/20 ${
            Icon ? 'pl-9 pr-3' : 'px-3'
          } ${
            error
              ? 'border-signal-high focus:border-signal-high focus:ring-signal-high/20'
              : 'border-border focus:border-accent'
          } ${disabled ? 'opacity-60 cursor-not-allowed bg-black/5 dark:bg-white/5' : ''}`}
        />
      </div>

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
