import React from 'react';

const STAGES = ['Reported', 'Acknowledged', 'In Progress', 'Resolved'];

export default function Timeline({ currentStatus = 'Reported', history = [], createdAt = null }) {
  // Normalize Submitted and other status synonyms
  const normalizedStatus = (!currentStatus || currentStatus === 'Submitted') 
    ? 'Reported' 
    : (currentStatus === 'Under Review' || currentStatus === 'Assigned')
    ? 'Acknowledged'
    : currentStatus;

  const currentIndex = Math.max(0, STAGES.indexOf(normalizedStatus));

  const getStageDate = (stage) => {
    const entry = history.find(h => h.new_status === stage || (stage === 'Reported' && h.new_status === 'Submitted'));
    if (entry && (entry.timestamp || entry.createdAt)) {
      return new Date(entry.timestamp || entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
    }
    if (stage === 'Reported' && createdAt) {
      return new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' });
    }
    return null;
  };

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Background connector line */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-[2px] bg-border z-0" />
        
        {/* Active progress connector line */}
        <div 
          className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#232C97] dark:bg-[#C4D9FF] z-0 transition-all duration-500"
          style={{ width: `${Math.max(0, (currentIndex / (STAGES.length - 1)) * 100)}%` }}
        />

        {STAGES.map((stage, idx) => {
          const isCompleted = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const timestamp = getStageDate(stage);

          return (
            <div key={stage} className="relative z-10 flex flex-col items-center group">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                  isCompleted
                    ? 'bg-[#232C97] text-white dark:bg-[#C4D9FF] dark:text-[#232C97] border-2 border-white dark:border-[#0F172A]'
                    : 'bg-white dark:bg-white/10 text-ink-muted border-2 border-border'
                } ${isCurrent ? 'ring-2 ring-[#232C97]/30 dark:ring-[#C4D9FF]/40 scale-110' : ''}`}
              >
                {isCompleted ? '✓' : idx + 1}
              </div>

              <div className="mt-2 text-center">
                <span className={`block text-xs font-medium ${isCurrent ? 'text-ink font-bold' : isCompleted ? 'text-ink' : 'text-ink-muted'}`}>
                  {stage}
                </span>
                {timestamp && (
                  <span className="block text-[10px] text-ink-muted font-mono mt-0.5">
                    {timestamp}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* History Log entries if available */}
      {history && history.length > 0 && (
        <div className="mt-6 pt-4 border-t border-border space-y-2">
          <div className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
            Operational Audit Trail
          </div>
          <div className="space-y-1.5 text-xs font-mono">
            {history.map((item, i) => (
              <div key={item.id || i} className="flex items-start justify-between text-ink-muted bg-surface/50 p-2 rounded-input border border-border/50">
                <div>
                  <span className="text-ink font-medium">{item.updated_by || 'Staff'}: </span>
                  <span>{item.notes || `Changed status to ${item.new_status}`}</span>
                </div>
                <span className="text-[10px] whitespace-nowrap ml-2 text-ink-muted">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
