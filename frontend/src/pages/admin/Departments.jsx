import React from 'react';
import { useApp } from '../../context/AppContext';

export default function Departments() {
  const { departments, clusters, reports } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="space-y-2 border-b border-[#DCE6F8] dark:border-white/10 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#232C97] dark:text-[#EEF3FF] tracking-tight">
          Department Workload & Routing Analytics
        </h1>
        <p className="typography-card-desc text-[#5C677D] dark:text-[#8E9EBE] font-sans">
          Visual verification of the deterministic category-to-department routing matrix with active workload distribution and resolution SLAs.
        </p>
      </div>

      {/* Routing Table Proof Banner */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-sans font-semibold text-[#232C97] dark:text-[#C4D9FF] uppercase tracking-wider">
            Deterministic Backend Routing Rules
          </span>
          <span className="text-[11px] text-ink-muted font-sans">Immutable infrastructure rules</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs font-sans text-center">
          <div className="bg-[#E8F9FF]/50 dark:bg-white/5 p-2.5 rounded-xl border border-[#C4D9FF]/60">
            <span className="text-ink-muted block text-[11px]">Wi-Fi</span>
            <strong className="text-[#232C97] dark:text-[#C4D9FF] font-semibold">→ IT</strong>
          </div>
          <div className="bg-[#E8F9FF]/50 dark:bg-white/5 p-2.5 rounded-xl border border-[#C4D9FF]/60">
            <span className="text-ink-muted block text-[11px]">Network</span>
            <strong className="text-[#232C97] dark:text-[#C4D9FF] font-semibold">→ IT</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Electrical</span>
            <strong className="text-ink font-semibold">→ Maintenance</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Plumbing</span>
            <strong className="text-ink font-semibold">→ Maintenance</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Cleanliness</span>
            <strong className="text-ink font-semibold">→ Housekeeping</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Hostel</span>
            <strong className="text-ink font-semibold">→ Hostel Admin</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Safety</span>
            <strong className="text-signal-high font-semibold">→ Security</strong>
          </div>
          <div className="bg-white/70 dark:bg-white/5 p-2.5 rounded-xl border border-border">
            <span className="text-ink-muted block text-[11px]">Academic</span>
            <strong className="text-ink font-semibold">→ Academic Off.</strong>
          </div>
        </div>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {departments.map((dept) => {
          const deptId = dept.id || dept.code || dept.name;
          const deptClusters = clusters.filter(c => c.department_id === dept.id || c.department_id === dept.name || c.department_id === dept.code);
          const deptReports = reports.filter(r => r.department_id === dept.id || r.department_id === dept.name || r.department_id === dept.code);
          const highPriority = deptClusters.filter(c => (c.priority_score || 0) >= 80).length;
          const headName = typeof dept.head === 'object' ? (dept.head?.name || 'Assigned Lead') : (dept.head || 'Assigned Lead');

          return (
            <div
              key={dept.id || dept._id || dept.name}
              className="glass-card p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:-translate-y-1 transition-all"
            >
              <div className="space-y-4">
                
                {/* Top Badge */}
                <div className="flex items-center justify-between">
                  <span className="font-sans text-xs font-bold text-[#232C97] dark:text-[#C4D9FF] bg-[#E8F9FF] dark:bg-white/10 border border-[#C4D9FF] px-3 py-1 rounded-full uppercase tracking-wider">
                    {deptId}
                  </span>
                  <span className={`text-[11px] font-sans px-2.5 py-0.5 rounded-full border ${
                    dept.workloadLevel === 'High' 
                      ? 'text-signal-high bg-signal-high/10 border-signal-high/30 font-semibold' 
                      : 'text-ink-muted bg-white/70 dark:bg-white/5 border-border'
                  }`}>
                    ● {dept.workloadLevel || 'Medium'} Workload
                  </span>
                </div>

                {/* Name & Head */}
                <div>
                  <h2 className="font-serif text-2xl font-bold text-ink leading-snug">
                    {dept.name}
                  </h2>
                  <div className="text-xs text-ink-muted font-sans mt-1">
                    Lead: {headName}
                  </div>
                </div>

                {/* Metrics 4-tile grid */}
                <div className="grid grid-cols-2 gap-2.5 text-xs font-sans text-center pt-2">
                  <div className="bg-white/70 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-[11px] text-ink-muted block">Open Clusters</span>
                    <strong className="text-base font-serif font-bold text-ink">{deptClusters.length}</strong>
                  </div>
                  <div className="bg-white/70 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-[11px] text-ink-muted block">Total Reports</span>
                    <strong className="text-base font-serif font-bold text-[#232C97] dark:text-[#C4D9FF]">{deptReports.length}</strong>
                  </div>
                  <div className="bg-white/70 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-[11px] text-ink-muted block">High Priority</span>
                    <strong className="text-base font-serif font-bold text-signal-high">{highPriority}</strong>
                  </div>
                  <div className="bg-white/70 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-[11px] text-ink-muted block">Avg Resolution</span>
                    <strong className="text-base font-serif font-bold text-ink">{dept.averageResolutionHours}h</strong>
                  </div>
                </div>

                {/* Active Clusters List */}
                {deptClusters.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-border/80">
                    <span className="text-xs font-sans font-semibold text-ink-muted uppercase tracking-wider block">
                      Active Priority Clusters:
                    </span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {deptClusters.map(c => (
                        <div key={c.id} className="text-xs font-sans p-2.5 bg-white/70 dark:bg-white/5 rounded-xl border border-border flex items-center justify-between">
                          <span className="truncate text-ink font-medium">{c.title}</span>
                          <span className="font-bold text-signal-high whitespace-nowrap ml-2">
                            {c.priority_score}/100
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              <div className="pt-4 border-t border-border/80 text-xs font-sans text-ink-muted flex items-center justify-between">
                <span>Routing: Active</span>
                <span className="text-[#232C97] dark:text-[#C4D9FF] font-semibold">{dept.email}</span>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
