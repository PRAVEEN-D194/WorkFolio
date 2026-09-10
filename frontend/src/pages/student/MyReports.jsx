import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Timeline from '../../components/Timeline';
import PriorityBadge from '../../components/PriorityBadge';
import { Clock, CheckCircle, AlertCircle, ArrowUpRight } from 'lucide-react';

export default function MyReports() {
  const { reports, clusters, currentUser } = useApp();
  const [selectedReportId, setSelectedReportId] = useState(null);

  // Filter reports submitted by student or relevant
  const myReports = reports;

  const selectedReport = selectedReportId 
    ? myReports.find(r => r.id === selectedReportId) 
    : myReports[0];

  const matchedCluster = selectedReport?.cluster_id 
    ? clusters.find(c => c.id === selectedReport.cluster_id) 
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
          My Reported Campus Issues
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Track real-time status progression, AI resolution notes, and unified recurring cluster linkages.
        </p>
      </div>

      {myReports.length === 0 ? (
        <div className="text-center py-12 bg-surface rounded-panel border border-border">
          <p className="text-sm text-ink-muted">No reports submitted yet.</p>
          <Link to="/student" className="mt-3 inline-block text-xs font-medium text-accent hover:underline">
            Submit your first report →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left: Reports List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-mono font-semibold text-ink-muted uppercase">
              Submitted Incidents ({myReports.length})
            </div>
            
            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {myReports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                const cluster = clusters.find(c => c.id === report.cluster_id);

                return (
                  <div
                    key={report.id}
                    onClick={() => setSelectedReportId(report.id)}
                    className={`p-4 rounded-panel border transition-all cursor-pointer bg-surface ${
                      isSelected
                        ? 'border-accent ring-1 ring-accent/30 shadow-xs'
                        : 'border-border hover:border-ink-muted/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-input">
                        {report.category}
                      </span>
                      <span className="text-[10px] font-mono text-ink-muted">
                        {new Date(report.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h3 className="font-heading font-semibold text-sm text-ink line-clamp-2">
                      {report.description}
                    </h3>

                    <div className="mt-2.5 flex items-center justify-between text-xs font-mono pt-2 border-t border-border">
                      <span className="text-ink-muted">{report.location}</span>
                      <span className={`font-medium ${
                        report.status === 'Resolved' ? 'text-signal-low' :
                        report.status === 'In Progress' ? 'text-signal-mid' : 'text-ink'
                      }`}>
                        ● {report.status}
                      </span>
                    </div>

                    {cluster && (
                      <div className="mt-2 text-[10px] font-mono text-ink-muted bg-bg p-1.5 rounded-input border border-border/60">
                        ⚡ Clustered into: <strong className="text-ink">{cluster.title}</strong> ({cluster.report_count} reports)
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Report Detail & Lifecycle Timeline (7 cols) */}
          <div className="lg:col-span-7">
            {selectedReport && (
              <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-6 shadow-xs">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                        {selectedReport.category}
                      </span>
                      <span className="text-xs font-mono text-ink-muted">
                        ID: {selectedReport.id}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-heading font-bold text-ink mt-2">
                      {selectedReport.description}
                    </h2>
                  </div>

                  <div>
                    <PriorityBadge score={selectedReport.priority_score || 85} size="md" />
                  </div>
                </div>

                {/* Staged Lifecycle Timeline */}
                <div className="bg-bg/60 p-5 rounded-panel border border-border">
                  <div className="text-xs font-semibold text-ink font-heading mb-2">
                    Resolution Lifecycle
                  </div>
                  <Timeline
                    currentStatus={selectedReport.status}
                    createdAt={selectedReport.created_at}
                  />
                </div>

                {/* AI Insights & Department Routing Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-bg p-3.5 rounded-panel border border-border space-y-1">
                    <span className="text-ink-muted block text-[10px]">Assigned Department</span>
                    <strong className="text-ink text-sm font-heading">{selectedReport.department_id}</strong>
                    <span className="text-[10px] text-ink-muted block pt-1">Automated infrastructure dispatch</span>
                  </div>

                  <div className="bg-bg p-3.5 rounded-panel border border-border space-y-1">
                    <span className="text-ink-muted block text-[10px]">Location Node</span>
                    <strong className="text-ink text-sm font-heading">{selectedReport.location}</strong>
                    <span className="text-[10px] text-ink-muted block pt-1">Physical campus coordinate</span>
                  </div>
                </div>

                {/* AI Synthesized Summary */}
                {selectedReport.ai_summary && (
                  <div className="p-4 rounded-panel bg-bg border border-border space-y-1.5">
                    <span className="text-xs font-mono font-semibold text-accent block">
                      AI Incident Interpretation Summary:
                    </span>
                    <p className="text-xs text-ink leading-relaxed font-sans">
                      {selectedReport.ai_summary}
                    </p>
                  </div>
                )}

                {/* Linked Recurring Cluster */}
                {matchedCluster && (
                  <div className="p-4 rounded-panel border border-accent/30 bg-accent/5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-accent font-heading">
                        Unified Recurring Cluster
                      </span>
                      <span className="text-xs font-mono text-accent font-semibold">
                        {matchedCluster.report_count} Total Reports
                      </span>
                    </div>
                    <div className="text-sm font-heading font-bold text-ink">
                      {matchedCluster.title}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {matchedCluster.operational_notes || 'Engineers actively addressing infrastructure node failure.'}
                    </p>
                  </div>
                )}

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
