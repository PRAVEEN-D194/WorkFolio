import React from 'react';
import { ArrowRight, X, Cpu } from 'lucide-react';

export default function AIReadbackModal({ isOpen, onClose, onConfirm, aiData, isSubmitting = false }) {
  if (!isOpen || !aiData) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn">
      <div className="glass-card w-full max-w-lg p-6 sm:p-8 shadow-2xl relative">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#DCE6F8] dark:border-white/10">
          <div className="flex items-center space-x-2.5">
            <Cpu className="w-5 h-5 text-[#232C97] dark:text-[#C4D9FF]" />
            <h3 className="font-serif font-bold text-2xl text-[#232C97] dark:text-[#EEF3FF]">
              AI Incident Interpretation
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="text-ink-muted hover:text-ink p-1 rounded-full cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Read-back Content */}
        <div className="py-5 space-y-4 font-sans">
          <p className="text-xs text-ink-muted">
            Our campus intelligence model processed your report text and extracted the following structured incident classification:
          </p>

          <div className="bg-white/70 dark:bg-white/5 p-4 sm:p-5 rounded-2xl border border-border space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted font-medium">AI Category:</span>
              <span className="font-bold bg-[#E8F9FF] dark:bg-white/10 text-[#232C97] dark:text-[#C4D9FF] border border-[#C4D9FF] px-3 py-0.5 rounded-full">
                {aiData.category}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted font-medium">Severity Estimation:</span>
              <span className="font-bold text-signal-high flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-signal-high"></span>
                {aiData.severity} ({aiData.severityScore}/100)
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-border/50">
              <span className="text-ink-muted font-medium">Backend Routed Dept:</span>
              <span className="font-semibold text-ink">
                {aiData.department}
              </span>
            </div>

            <div>
              <span className="text-ink-muted block mb-1.5 font-medium">Synthesized Summary:</span>
              <div className="text-ink bg-white/80 dark:bg-white/5 p-3 rounded-xl border border-border text-xs leading-relaxed">
                {aiData.summary}
              </div>
            </div>
          </div>

          <div className="text-[11px] text-ink-muted bg-white/40 dark:bg-white/5 p-3 rounded-xl border border-border">
            ⚡ <strong>Department Routing Rule:</strong> Department is deterministically bound to Category via fixed infrastructure routing tables.
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-border/80">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="typography-btn-secondary px-4 py-2 rounded-full text-xs cursor-pointer"
          >
            Edit Report
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isSubmitting}
            className="typography-btn-primary px-6 py-2.5 rounded-full text-xs flex items-center space-x-2 transition-opacity cursor-pointer disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Registering...' : 'Confirm & Ingest Report'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
