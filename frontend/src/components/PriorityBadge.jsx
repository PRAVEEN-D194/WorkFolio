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
        className={`inline-flex items-center space-x-1.5 font-mono cursor-pointer select-none rounded-input px-2 py-0.5 border border-border bg-surface ${
          size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base px-3 py-1 font-semibold' : 'text-xs'
        }`}
        title="Click to view deterministic factor breakdown"
      >
        <span className={`w-2 h-2 rounded-full ${signal.dot}`}></span>
        <span className="font-semibold text-ink">{score}</span>
        <span className="text-ink-muted text-[11px]">/100</span>
      </div>

      {(showBreakdown || isOpen) && breakdown && (
        <div className="absolute z-30 top-full mt-1.5 left-0 w-56 p-3 bg-surface border border-border rounded-panel shadow-lg text-xs space-y-2 animate-fadeIn">
          <div className="flex justify-between items-center pb-1 border-b border-border">
            <span className="font-semibold text-ink font-heading">Deterministic Formula</span>
            <span className={`font-mono font-bold ${signal.text}`}>{score}/100</span>
          </div>
          
          <div className="space-y-1.5 font-mono text-[11px]">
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

          <div className="pt-1 text-[10px] text-ink-muted border-t border-border">
            Calculated strictly by fixed weights (0.35S + 0.25F + 0.20I + 0.20A)
          </div>
        </div>
      )}
    </div>
  );
}
