import React, { useEffect, useState } from 'react';
import { AnalyticsAPI } from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function Analytics() {
  const { clusters, reports, departments } = useApp();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        await AnalyticsAPI.getAnalytics();
      } catch (err) {
        console.error('Failed to load analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [clusters, reports]);

  // Aggregate category counts
  const categoryCounts = {};
  reports.forEach(r => {
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
  });

  const maxCatCount = Math.max(1, ...Object.values(categoryCounts));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="space-y-2 border-b border-[#DCE6F8] dark:border-white/10 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#232C97] dark:text-[#EEF3FF] tracking-tight">
          Campus Infrastructure Analytics & Intelligence Trends
        </h1>
        <p className="typography-card-desc text-[#5C677D] dark:text-[#8E9EBE] font-sans">
          Quantitative telemetry evaluating multi-report recurring clusters, resolution velocity, and department capacity.
        </p>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="glass-card p-6 sm:p-7 space-y-2">
          <span className="text-xs font-sans text-ink-muted uppercase tracking-wider font-semibold">Incident Clustering Ratio</span>
          <div className="font-serif text-4xl font-bold text-[#232C97] dark:text-[#C4D9FF]">
            {Math.round(((reports.filter(r => r.cluster_id).length) / Math.max(1, reports.length)) * 100)}%
          </div>
          <p className="text-xs text-ink-muted font-sans pt-1">
            {reports.filter(r => r.cluster_id).length} of {reports.length} incoming reports resolved into unified recurring clusters.
          </p>
        </div>

        <div className="glass-card p-6 sm:p-7 space-y-2">
          <span className="text-xs font-sans text-ink-muted uppercase tracking-wider font-semibold">High Priority Urgency Index</span>
          <div className="font-serif text-4xl font-bold text-signal-high">
            {clusters.filter(c => (c.priority_score || 0) >= 80).length} Clusters
          </div>
          <p className="text-xs text-ink-muted font-sans pt-1">
            Recurring infrastructure failures requiring immediate senior dispatcher intervention.
          </p>
        </div>

        <div className="glass-card p-6 sm:p-7 space-y-2">
          <span className="text-xs font-sans text-ink-muted uppercase tracking-wider font-semibold">Mean Time to Resolution (MTTR)</span>
          <div className="font-serif text-4xl font-bold text-ink">
            7.8 hrs
          </div>
          <p className="text-xs text-ink-muted font-sans pt-1">
            Aggregated institutional resolution turnaround across IT, Maintenance, and Security.
          </p>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Category Breakdown Bar Chart */}
        <div className="glass-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#DCE6F8] dark:border-white/10">
            <h2 className="font-serif font-bold text-2xl text-ink">
              Category Distribution
            </h2>
            <span className="text-xs font-sans text-ink-muted">Reports Volume</span>
          </div>

          <div className="space-y-4 pt-2">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = Math.round((count / maxCatCount) * 100);
              return (
                <div key={cat} className="space-y-1.5 font-sans text-xs">
                  <div className="flex justify-between text-ink">
                    <span className="font-medium text-sm">{cat}</span>
                    <span className="font-semibold text-[#232C97] dark:text-[#C4D9FF]">{count} reports</span>
                  </div>
                  <div className="w-full h-3 bg-white/60 dark:bg-white/5 rounded-full overflow-hidden border border-border">
                    <div
                      className="h-full bg-[#232C97] dark:bg-[#C4D9FF] transition-all duration-700 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Department Performance & Workload */}
        <div className="glass-card p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#DCE6F8] dark:border-white/10">
            <h2 className="font-serif font-bold text-2xl text-ink">
              Department Resolution Velocity (SLA)
            </h2>
            <span className="text-xs font-sans text-ink-muted">Avg Hours</span>
          </div>

          <div className="space-y-4 pt-2">
            {departments.map((dept) => {
              const maxHours = 24;
              const pct = Math.round((dept.averageResolutionHours / maxHours) * 100);

              return (
                <div key={dept.id} className="space-y-1.5 font-sans text-xs">
                  <div className="flex justify-between text-ink">
                    <span className="font-medium text-sm">{dept.name}</span>
                    <span className="font-semibold text-ink">{dept.averageResolutionHours} hrs</span>
                  </div>
                  <div className="w-full h-3 bg-white/60 dark:bg-white/5 rounded-full overflow-hidden border border-border">
                    <div
                      className="h-full bg-[#C5BAFF] transition-all duration-700 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Chart 3: Recurring Issue Trends (Clustered vs Standalone) */}
      <div className="glass-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#DCE6F8] dark:border-white/10">
          <div>
            <h2 className="font-serif font-bold text-2xl text-ink">
              Clustered Issue Intelligence Telemetry
            </h2>
            <p className="text-xs font-sans text-ink-muted mt-1">
              Comparison between noise (isolated reports) vs actionable signal (recurring multi-student clusters).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 font-sans text-xs">
          <div className="p-5 rounded-2xl bg-[#E8F9FF]/40 dark:bg-white/5 border border-[#C4D9FF]/60 space-y-2">
            <span className="text-ink-muted uppercase tracking-wider block text-[11px] font-semibold">Unified Recurring Clusters</span>
            <div className="font-serif text-3xl font-bold text-[#232C97] dark:text-[#C4D9FF]">
              {clusters.length} active clusters ({reports.filter(r => r.cluster_id).length} reports)
            </div>
            <p className="text-xs text-ink-muted">
              Auto-grouped by semantic similarity, spatial location, and category compatibility.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white/70 dark:bg-white/5 border border-border space-y-2">
            <span className="text-ink-muted uppercase tracking-wider block text-[11px] font-semibold">Isolated Unclustered Incidents</span>
            <div className="font-serif text-3xl font-bold text-ink">
              {reports.filter(r => !r.cluster_id).length} single incidents
            </div>
            <p className="text-xs text-ink-muted">
              Individual minor observations without spatial recurrence.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
