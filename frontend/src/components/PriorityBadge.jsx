import React, { useState } from 'react';

export default function PriorityBadge({ score = 70, breakdown = null, showBreakdown = false, size = 'md' }) {
  const [isOpen, setIsOpen] = useState(false);

  const getSignalClass = (s) => {
    if (s >= 80) return { dot: 'bg-signal-high', text: 'text-signal-high', label: 'High' };
    if (s >= 60) return { dot: 'bg-signal-mid', text: 'text-signal-mid', label: 'Medium' };
    return { dot: 'bg-signal-low', text: 'text-signal-low', label: 'Low' };
  };

  const signal = getSignalClass(score);

  return (
    <div className="relative inline-block">
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center space-x-1.5 font-sans cursor-pointer select-none rounded-full px-3 py-0.5 border border-border bg-white/80 dark:bg-white/5 transition-colors hover:border-[#232C97] dark:hover:border-[#C4D9FF] ${
          size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm px-3.5 py-1 font-semibold' : 'text-xs'
        }`}
        title="Click to view deterministic factor breakdown"
      >
        <span className={`w-2 h-2 rounded-full ${signal.dot}`}></span>
        <span className="font-semibold text-ink">{score}</span>
        <span className="text-ink-muted text-[11px]">/100</span>
      </div>

      {(showBreakdown || isOpen) && breakdown && (
        <div className="absolute z-30 top-full mt-2 left-0 w-60 p-4 glass-card shadow-xl text-xs space-y-2.5 animate-fadeIn">
          <div className="flex justify-between items-center pb-2 border-b border-border/80">
            <span className="font-serif font-bold text-sm text-ink">Deterministic Formula</span>
            <span className={`font-sans font-bold ${signal.text}`}>{score}/100</span>
          </div>
          
          <div className="space-y-1.5 font-sans text-xs">
            <div className="flex justify-between text-ink-muted">
              <span>Severity (35%):</span>
              <span className="font-medium text-ink">{breakdown.severity ?? 95}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Frequency (25%):</span>
              <span className="font-medium text-ink">{breakdown.frequency ?? 90}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Impact (20%):</span>
              <span className="font-medium text-ink">{breakdown.impact ?? 88}</span>
            </div>
            <div className="flex justify-between text-ink-muted">
              <span>Age (20%):</span>
              <span className="font-medium text-ink">{breakdown.age ?? 92}</span>
            </div>
          </div>

          <div className="pt-2 text-[10px] text-ink-muted border-t border-border/80 font-sans">
            Calculated strictly by fixed weights (0.35S + 0.25F + 0.20I + 0.20A)
          </div>
        </div>
      )}
    </div>
  );
}
