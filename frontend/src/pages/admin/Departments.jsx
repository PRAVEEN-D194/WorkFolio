import React from 'react';
import { useApp } from '../../context/AppContext';
import { Building, ArrowUpRight, ShieldCheck, Clock, Layers } from 'lucide-react';

export default function Departments() {
  const { departments, clusters, reports } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
          Department Workload & Routing Analytics
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Visual verification of the deterministic category-to-department routing matrix with active workload distribution and resolution SLAs.
        </p>
      </div>

      {/* Routing Table Proof Banner */}
      <div className="bg-surface border border-border rounded-panel p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-accent uppercase">
            Deterministic Backend Routing Rules
          </span>
          <span className="text-[11px] text-ink-muted font-mono">Immutable infrastructure rules</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs font-mono text-center">
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Wi-Fi</span>
            <strong className="text-accent">→ IT</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Network</span>
            <strong className="text-accent">→ IT</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Electrical</span>
            <strong className="text-ink">→ Maintenance</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Plumbing</span>
            <strong className="text-ink">→ Maintenance</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Cleanliness</span>
            <strong className="text-ink">→ Housekeeping</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Hostel</span>
            <strong className="text-ink">→ Hostel Admin</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Safety</span>
            <strong className="text-signal-high">→ Security</strong>
          </div>
          <div className="bg-bg p-2 rounded-input border border-border">
            <span className="text-ink-muted block text-[10px]">Academic</span>
            <strong className="text-ink">→ Academic Off.</strong>
          </div>
        </div>
      </div>

      {/* Department Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const deptClusters = clusters.filter(c => c.department_id === dept.id);
          const deptReports = reports.filter(r => r.department_id === dept.id);
          const highPriority = deptClusters.filter(c => (c.priority_score || 0) >= 80).length;

          return (
            <div
              key={dept.id}
              className="bg-surface border border-border rounded-panel p-6 flex flex-col justify-between space-y-5 shadow-xs hover:border-ink-muted/40 transition-all"
            >
              <div className="space-y-4">
                
                {/* Top Badge */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                    {dept.id}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded-input border ${
                    dept.workloadLevel === 'High' 
                      ? 'text-signal-high bg-signal-high/10 border-signal-high/30' 
                      : 'text-ink-muted bg-bg border-border'
                  }`}>
                    ● {dept.workloadLevel} Workload
                  </span>
                </div>

                {/* Name & Head */}
                <div>
                  <h2 className="text-lg font-heading font-bold text-ink">
                    {dept.name}
                  </h2>
                  <div className="text-xs text-ink-muted font-mono mt-0.5">
                    Lead: {dept.head}
                  </div>
                </div>

                {/* Metrics 4-tile grid */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono text-center pt-2">
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-[10px] text-ink-muted block">Open Clusters</span>
                    <strong className="text-sm text-ink">{deptClusters.length}</strong>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-[10px] text-ink-muted block">Total Reports</span>
                    <strong className="text-sm text-accent font-bold">{deptReports.length}</strong>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-[10px] text-ink-muted block">High Priority</span>
                    <strong className="text-sm text-signal-high font-bold">{highPriority}</strong>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-[10px] text-ink-muted block">Avg Resolution</span>
                    <strong className="text-sm text-ink">{dept.averageResolutionHours}h</strong>
                  </div>
                </div>

                {/* Active Clusters List */}
                {deptClusters.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-border">
                    <span className="text-[11px] font-mono text-ink-muted block">
                      Active Priority Clusters:
                    </span>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {deptClusters.map(c => (
                        <div key={c.id} className="text-xs font-mono p-2 bg-bg rounded-input border border-border flex items-center justify-between">
                          <span className="truncate text-ink">{c.title}</span>
                          <span className="font-bold text-signal-high whitespace-nowrap ml-2">
                            {c.priority_score}/100
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              <div className="pt-3 border-t border-border text-[11px] font-mono text-ink-muted flex items-center justify-between">
                <span>Routing: Active</span>
                <span className="text-accent font-semibold">{dept.email}</span>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
