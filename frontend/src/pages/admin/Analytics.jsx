import React, { useEffect, useState } from 'react';
import { AnalyticsAPI } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { BarChart3, TrendingUp, Layers, Activity } from 'lucide-react';

export default function Analytics() {
  const { clusters, reports, departments } = useApp();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        setLoading(true);
        const res = await AnalyticsAPI.getAnalytics();
        setAnalyticsData(res.data.analytics);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
          Campus Infrastructure Analytics & Intelligence Trends
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Quantitative telemetry evaluating multi-report recurring clusters, resolution velocity, and department capacity.
        </p>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="bg-surface border border-border rounded-panel p-6 space-y-2 shadow-xs">
          <span className="text-xs font-mono text-ink-muted uppercase">Incident Clustering Ratio</span>
          <div className="text-3xl font-heading font-bold text-accent">
            {Math.round(((reports.filter(r => r.cluster_id).length) / Math.max(1, reports.length)) * 100)}%
          </div>
          <p className="text-xs text-ink-muted">
            {reports.filter(r => r.cluster_id).length} of {reports.length} incoming reports resolved into unified recurring clusters.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-panel p-6 space-y-2 shadow-xs">
          <span className="text-xs font-mono text-ink-muted uppercase">High Priority Urgency Index</span>
          <div className="text-3xl font-heading font-bold text-signal-high">
            {clusters.filter(c => (c.priority_score || 0) >= 80).length} Clusters
          </div>
          <p className="text-xs text-ink-muted">
            Recurring infrastructure failures requiring immediate senior dispatcher intervention.
          </p>
        </div>

        <div className="bg-surface border border-border rounded-panel p-6 space-y-2 shadow-xs">
          <span className="text-xs font-mono text-ink-muted uppercase">Mean Time to Resolution (MTTR)</span>
          <div className="text-3xl font-heading font-bold text-ink">
            7.8 hrs
          </div>
          <p className="text-xs text-ink-muted">
            Aggregated institutional resolution turnaround across IT, Maintenance, and Security.
          </p>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Category Breakdown Bar Chart */}
        <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="font-heading font-bold text-base text-ink">
              Category Distribution (Bar Chart)
            </h2>
            <span className="text-xs font-mono text-ink-muted">Reports Volume</span>
          </div>

          <div className="space-y-3.5 pt-2">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const pct = Math.round((count / maxCatCount) * 100);
              return (
                <div key={cat} className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between text-ink">
                    <span className="font-medium">{cat}</span>
                    <span className="font-bold text-accent">{count} reports</span>
                  </div>
                  <div className="w-full h-3 bg-bg rounded-input overflow-hidden border border-border">
                    <div
                      className="h-full bg-accent transition-all duration-700 rounded-input"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Department Performance & Workload */}
        <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h2 className="font-heading font-bold text-base text-ink">
              Department Resolution Velocity (SLA)
            </h2>
            <span className="text-xs font-mono text-ink-muted">Avg Hours</span>
          </div>

          <div className="space-y-3.5 pt-2">
            {departments.map((dept) => {
              const maxHours = 24;
              const pct = Math.round((dept.averageResolutionHours / maxHours) * 100);

              return (
                <div key={dept.id} className="space-y-1 font-mono text-xs">
                  <div className="flex justify-between text-ink">
                    <span className="font-medium">{dept.name}</span>
                    <span className="font-bold text-ink">{dept.averageResolutionHours} hrs</span>
                  </div>
                  <div className="w-full h-3 bg-bg rounded-input overflow-hidden border border-border">
                    <div
                      className="h-full bg-signal-mid transition-all duration-700 rounded-input"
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
      <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div>
            <h2 className="font-heading font-bold text-base text-ink">
              Clustered Issue Intelligence Telemetry
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">
              Comparison between noise (isolated reports) vs actionable signal (recurring multi-student clusters).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 font-mono text-xs">
          <div className="p-4 rounded-panel bg-bg border border-border space-y-2">
            <span className="text-ink-muted block text-[10px]">Unified Recurring Clusters</span>
            <div className="text-2xl font-bold text-accent">
              {clusters.length} active clusters ({reports.filter(r => r.cluster_id).length} reports)
            </div>
            <p className="text-[11px] text-ink-muted">
              Auto-grouped by semantic similarity, spatial location, and category compatibility.
            </p>
          </div>

          <div className="p-4 rounded-panel bg-bg border border-border space-y-2">
            <span className="text-ink-muted block text-[10px]">Isolated Unclustered Incidents</span>
            <div className="text-2xl font-bold text-ink">
              {reports.filter(r => !r.cluster_id).length} single incidents
            </div>
            <p className="text-[11px] text-ink-muted">
              Individual minor observations without spatial recurrence.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
