import React, { useEffect } from 'react';
import { X, ShieldAlert, Mail, Phone, CheckCircle } from 'lucide-react';

export default function ForgotPasswordModal({ isOpen, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div
        className="bg-surface border border-border rounded-panel w-full max-w-md shadow-2xl p-6 space-y-5 text-ink relative"
        role="dialog"
        aria-modal="true"
        aria-labelledby="forgot-password-title"
      >
        <button
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-1 rounded-input text-ink-muted hover:text-ink hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-input bg-signal-mid/10 text-signal-mid flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 id="forgot-password-title" className="text-lg font-heading font-bold text-ink">
              Password Reset Assistance
            </h3>
            <p className="text-xs text-ink-muted">Campus Problem Intelligence Credentials</p>
          </div>
        </div>

        <div className="text-xs text-ink-muted space-y-3 leading-relaxed">
          <p>
            For institutional security, student and staff password resets are managed directly through the <strong>Institutional IT & Infrastructure Helpdesk</strong>.
          </p>

          <div className="bg-bg/60 border border-border rounded-input p-3.5 space-y-2 font-sans">
            <div className="flex items-center space-x-2 text-ink">
              <Mail className="w-4 h-4 text-accent" />
              <span>Email: <strong>it-helpdesk@campus.edu</strong></span>
            </div>
            <div className="flex items-center space-x-2 text-ink">
              <Phone className="w-4 h-4 text-accent" />
              <span>Extension: <strong>Ext. 4022 (IT Block Room 204)</strong></span>
            </div>
          </div>

          <div className="flex items-start space-x-2 text-[11px] text-ink-muted">
            <CheckCircle className="w-4 h-4 text-signal-low flex-shrink-0 mt-0.5" />
            <span>
              For immediate demonstration access during evaluation, you may use the standard demo presets on the login screen.
            </span>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-accent text-white rounded-input hover:bg-accent/90 transition-colors shadow-xs"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
