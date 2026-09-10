import React from 'react';
import { ShieldCheck, ArrowRight, X, Cpu } from 'lucide-react';

export default function AIReadbackModal({ isOpen, onClose, onConfirm, aiData, isSubmitting = false }) {
  if (!isOpen || !aiData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
      <div className="bg-surface border border-border rounded-panel w-full max-w-lg p-6 shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-accent" />
            <h3 className="font-heading font-bold text-lg text-ink">
              AI Incident Interpretation
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-ink-muted hover:text-ink p-1 rounded-input"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Read-back Content */}
        <div className="py-4 space-y-4">
          <p className="text-xs text-ink-muted">
            Our campus intelligence model processed your report text and extracted the following structured incident classification:
          </p>

          <div className="bg-bg p-4 rounded-panel border border-border space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted">AI Category:</span>
              <span className="font-bold text-ink bg-accent/10 text-accent px-2 py-0.5 rounded-input">
                {aiData.category}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted">Severity Estimation:</span>
              <span className="font-bold text-signal-high flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-signal-high"></span>
                {aiData.severity} ({aiData.severityScore}/100)
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted">Backend Routed Dept:</span>
              <span className="font-semibold text-ink">
                {aiData.department}
              </span>
            </div>

            <div>
              <span className="text-ink-muted block mb-1">Synthesized Summary:</span>
              <div className="text-ink font-sans bg-surface p-2.5 rounded-input border border-border text-xs leading-relaxed">
                {aiData.summary}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-ink-muted bg-surface p-2 rounded-input border border-border">
            ⚡ <strong>Department Routing Rule:</strong> Department is deterministically bound to Category via fixed infrastructure routing tables, not LLM discretion.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-border">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-xs font-medium text-ink-muted hover:text-ink bg-surface border border-border rounded-input"
          >
            Edit Report
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="px-5 py-2 text-xs font-medium text-white bg-accent hover:opacity-90 rounded-input flex items-center space-x-1.5 transition-opacity"
          >
            <span>{isSubmitting ? 'Registering...' : 'Confirm & Ingest Report'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
