import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import PriorityBadge from '../../components/PriorityBadge';
import { AlertTriangle, Clock, Layers, ArrowUpRight, CheckCircle, ShieldCheck, Activity } from 'lucide-react';

export default function CommandCenter() {
  const { clusters, reports, departments, loading } = useApp();
  const [selectedClusterId, setSelectedClusterId] = useState(null);

  // Compute KPI Strip metrics
  const totalOpenIssues = reports.filter(r => r.status !== 'Resolved').length;
  const highPriorityCount = clusters.filter(c => (c.priority_score || 0) >= 80).length;
  const avgResolutionTime = '6.4 hrs';
  const recurringClustersCount = clusters.length;

  const activeCluster = selectedClusterId
    ? clusters.find(c => c.id === selectedClusterId)
    : clusters[0];

  const clusterAttachedReports = activeCluster
    ? reports.filter(r => r.cluster_id === activeCluster.id)
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Control Room Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-signal-low animate-pulse"></span>
            <span className="text-xs font-mono uppercase tracking-widest text-accent font-semibold">
              Live Campus Infrastructure Command Center
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink mt-1">
            Problem Intelligence Command Center
          </h1>
        </div>

        <div className="flex items-center space-x-2 font-mono text-xs text-ink-muted">
          <span className="bg-surface px-3 py-1.5 rounded-input border border-border">
            Nodes Monitored: <strong className="text-ink">8 Campus Blocks</strong>
          </span>
        </div>
      </div>

      {/* Top KPI Strip (Minimalist, No template clutter) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-ink-muted block uppercase">Open Issues</span>
          <div className="text-3xl font-heading font-bold text-ink">{totalOpenIssues}</div>
          <span className="text-[11px] text-ink-muted block pt-1">Across all campus zones</span>
        </div>

        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-ink-muted block uppercase">High Priority</span>
          <div className="text-3xl font-heading font-bold text-signal-high">{highPriorityCount}</div>
          <span className="text-[11px] text-ink-muted block pt-1">Priority score ≥ 80/100</span>
        </div>

        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-ink-muted block uppercase">Avg Resolution Time</span>
          <div className="text-3xl font-heading font-bold text-ink">{avgResolutionTime}</div>
          <span className="text-[11px] text-ink-muted block pt-1">Infrastructure SLA average</span>
        </div>

        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-ink-muted block uppercase">Recurring Clusters</span>
          <div className="text-3xl font-heading font-bold text-accent">{recurringClustersCount}</div>
          <span className="text-[11px] text-ink-muted block pt-1">Multi-report aggregations</span>
        </div>

      </div>

      {/* Main Work Area: Priority Queue (Left) & Active Cluster Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Priority Queue (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-ink-muted uppercase">
              Priority Queue (Ranked Deterministically)
            </span>
            <Link to="/admin/clusters" className="text-xs text-accent hover:underline font-medium">
              View all clusters →
            </Link>
          </div>

          <div className="space-y-2.5">
            {clusters.map((cluster, idx) => {
              const isSelected = activeCluster?.id === cluster.id;
              const breakdown = cluster.priorityBreakdown || { severity: 95, frequency: 90, impact: 88, age: 92 };

              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedClusterId(cluster.id)}
                  className={`p-4 rounded-panel border transition-all cursor-pointer bg-surface ${
                    isSelected
                      ? 'border-accent ring-1 ring-accent/30 shadow-xs'
                      : 'border-border hover:border-ink-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-ink-muted">
                        {idx + 1}.
                      </span>
                      <span className="text-xs font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-input">
                        {cluster.category}
                      </span>
                    </div>
                    <PriorityBadge score={cluster.priority_score || 85} size="sm" />
                  </div>

                  <h3 className="font-heading font-bold text-sm sm:text-base text-ink">
                    {cluster.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-xs font-mono text-ink-muted pt-2 border-t border-border">
                    <span>{cluster.location} • {cluster.department_id}</span>
                    <span className="font-semibold text-accent">{cluster.report_count} reports</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Cluster Deep-Dive & Deterministic Factor Inspection (7 cols) */}
        <div className="lg:col-span-7">
          {activeCluster ? (
            <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-6 shadow-xs">
              
              {/* Cluster Title Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                      {activeCluster.category}
                    </span>
                    <span className="text-xs font-mono text-ink-muted">
                      Cluster Node #{activeCluster.id}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink mt-2">
                    {activeCluster.title}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono text-ink-muted">Calculated Priority</div>
                  <div className="text-2xl font-mono font-bold text-signal-high">
                    {activeCluster.priority_score}<span className="text-xs font-normal text-ink-muted">/100</span>
                  </div>
                </div>
              </div>

              {/* Deterministic Factor Breakdown Grid (Section 4 requirement) */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-ink font-heading flex justify-between">
                  <span>Deterministic Score Breakdown</span>
                  <span className="font-mono text-ink-muted font-normal text-[11px]">0.35S + 0.25F + 0.20I + 0.20A</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
                  <div className="bg-bg p-3 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Severity (35%)</span>
                    <span className="font-bold text-ink text-base">{activeCluster.priorityBreakdown?.severity ?? 95}</span>
                  </div>
                  <div className="bg-bg p-3 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Frequency (25%)</span>
                    <span className="font-bold text-ink text-base">{activeCluster.priorityBreakdown?.frequency ?? 90}</span>
                  </div>
                  <div className="bg-bg p-3 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Impact/Votes (20%)</span>
                    <span className="font-bold text-ink text-base">{activeCluster.priorityBreakdown?.impact ?? 88}</span>
                  </div>
                  <div className="bg-bg p-3 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Age (20%)</span>
                    <span className="font-bold text-ink text-base">{activeCluster.priorityBreakdown?.age ?? 92}</span>
                  </div>
                </div>
              </div>

              {/* Cluster Core Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono bg-bg p-4 rounded-panel border border-border">
                <div>
                  <span className="text-ink-muted block text-[10px]">Location</span>
                  <strong className="text-ink">{activeCluster.location}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Department</span>
                  <strong className="text-ink">{activeCluster.department_id}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Total Reports</span>
                  <strong className="text-accent font-bold">{activeCluster.report_count}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Confidence</span>
                  <strong className="text-ink">{Math.round((activeCluster.matching_confidence || 0.96) * 100)}%</strong>
                </div>
              </div>

              {/* Operational Dispatch Notes */}
              {activeCluster.operational_notes && (
                <div className="p-3.5 bg-bg rounded-panel border border-border space-y-1">
                  <span className="text-[11px] font-mono font-semibold text-accent block">
                    Engineering Dispatch Context:
                  </span>
                  <p className="text-xs text-ink leading-relaxed">
                    {activeCluster.operational_notes}
                  </p>
                </div>
              )}

              {/* Attached Reports List */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink font-heading">
                    Attached Ingested Reports ({clusterAttachedReports.length})
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted">Unified into single cluster</span>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {clusterAttachedReports.map((rep) => (
                    <div key={rep.id} className="p-2.5 bg-bg rounded-input border border-border text-xs flex items-center justify-between">
                      <div className="truncate mr-2">
                        <span className="font-medium text-ink">"{rep.description}"</span>
                        <span className="text-[10px] text-ink-muted block font-mono">
                          {rep.user_name} • {new Date(rep.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-border text-ink whitespace-nowrap">
                        ● {rep.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-border">
                <Link
                  to="/admin/map"
                  className="text-xs font-medium text-ink hover:text-accent font-mono flex items-center gap-1"
                >
                  Inspect on Campus Map →
                </Link>

                <Link
                  to="/admin/clusters"
                  className="px-4 py-2 text-xs font-medium text-white bg-accent hover:opacity-90 rounded-input shadow-xs"
                >
                  Manage Cluster in Memory Log
                </Link>
              </div>

            </div>
          ) : (
            <div className="text-center py-16 bg-surface rounded-panel border border-border text-ink-muted text-sm font-mono">
              Select a cluster from the priority queue to inspect details.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
