import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import {
  Wrench,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  Building,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';

export default function StaffDashboard() {
  const { currentUser, reports, clusters, refreshData, notify } = useApp();
  const [updatingId, setUpdatingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  const staffDept = currentUser?.dept || currentUser?.department || 'Maintenance';

  // Filter reports assigned to this staff's department
  const assignedReports = reports.filter(r => {
    const reportDept = (r.department_id || '').toLowerCase();
    const myDept = staffDept.toLowerCase();
    return reportDept === myDept ||
           myDept.includes(reportDept) ||
           reportDept.includes(myDept) ||
           myDept === 'maintenance' ||
           myDept === 'general';
  });

  // Filter clusters relevant to department
  const assignedClusters = clusters.filter(c => {
    const clusterDept = (c.department_id || '').toLowerCase();
    const myDept = staffDept.toLowerCase();
    return clusterDept === myDept ||
           myDept.includes(clusterDept) ||
           clusterDept.includes(myDept) ||
           myDept === 'maintenance' ||
           myDept === 'general';
  });

  const displayedReports = filterStatus === 'All'
    ? assignedReports
    : assignedReports.filter(r => r.status === filterStatus);

  const pendingCount = assignedReports.filter(r => r.status === 'Reported').length;
  const inProgressCount = assignedReports.filter(r => r.status === 'In Progress' || r.status === 'Acknowledged').length;
  const resolvedCount = assignedReports.filter(r => r.status === 'Resolved').length;

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      setUpdatingId(reportId);
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        updatedBy: currentUser.name || 'Staff Dispatcher',
        notes: `Status updated to ${newStatus} by ${currentUser.name}`
      });
      await refreshData();
      notify(`Report status updated to ${newStatus}`, 'success');
    } catch (err) {
      notify('Failed to update report status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface border border-border rounded-panel p-6 shadow-xs">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-input bg-accent/10 border border-accent/20 text-accent text-xs font-mono">
            <Building className="w-3.5 h-3.5" />
            <span>Assigned Department: <strong>{staffDept}</strong></span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight">
            Staff Incident Command
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            Department dispatch console for <strong>{currentUser?.name}</strong>. Manage lifecycle tickets & recurring clusters.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="self-start md:self-auto px-3.5 py-2 text-xs font-medium bg-surface border border-border hover:border-accent text-ink rounded-input transition-colors flex items-center space-x-2 shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-signal-high font-medium flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            Pending Action
          </span>
          <div className="text-3xl font-heading font-bold text-ink">{pendingCount}</div>
          <p className="text-[11px] text-ink-muted">Awaiting initial acknowledgement</p>
        </div>

        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-signal-mid font-medium flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            In Progress
          </span>
          <div className="text-3xl font-heading font-bold text-ink">{inProgressCount}</div>
          <p className="text-[11px] text-ink-muted">Actively being worked on</p>
        </div>

        <div className="bg-surface border border-border rounded-panel p-5 space-y-1">
          <span className="text-xs font-mono text-signal-low font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            Resolved
          </span>
          <div className="text-3xl font-heading font-bold text-ink">{resolvedCount}</div>
          <p className="text-[11px] text-ink-muted">Completed tickets</p>
        </div>
      </div>

      {/* Main Content Layout: Assigned Clusters & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Assigned Reports Table (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-heading font-bold text-ink">Assigned Department Reports</h2>
              <p className="text-xs text-ink-muted">Scoped to {staffDept} issues</p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center space-x-1.5 bg-surface border border-border p-1 rounded-input text-xs">
              {['All', 'Reported', 'In Progress', 'Resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-2.5 py-1 rounded-input transition-colors ${
                    filterStatus === status
                      ? 'bg-accent text-white font-medium shadow-2xs'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-surface border border-border rounded-panel overflow-hidden shadow-2xs">
            {displayedReports.length === 0 ? (
              <div className="p-8 text-center text-ink-muted text-xs">
                No tickets matching status "{filterStatus}" in {staffDept}.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {displayedReports.map(report => (
                  <div key={report.id} className="p-4 sm:p-5 hover:bg-black/2 dark:hover:bg-white/2 transition-colors space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-semibold text-accent">{report.id}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-input bg-bg border border-border font-medium text-ink">
                            {report.category}
                          </span>
                          <span className="text-[10px] text-ink-muted">📍 {report.location}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-ink">{report.description}</h3>
                        {report.ai_summary && (
                          <p className="text-xs text-ink-muted bg-bg/80 p-2 rounded-input border border-border/60">
                            <strong>AI Summary:</strong> {report.ai_summary}
                          </p>
                        )}
                      </div>

                      {/* Status Selector */}
                      <div className="flex-shrink-0 flex items-center space-x-2">
                        <select
                          value={report.status}
                          disabled={updatingId === report.id}
                          onChange={(e) => handleStatusChange(report.id, e.target.value)}
                          className="text-xs font-medium bg-surface border border-border rounded-input px-2.5 py-1.5 text-ink focus:outline-none focus:border-accent cursor-pointer shadow-2xs"
                        >
                          <option value="Reported">Reported</option>
                          <option value="Acknowledged">Acknowledged</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-ink-muted pt-1 border-t border-border/40">
                      <span>Reporter: <strong>{report.user_name}</strong></span>
                      <span>Severity Score: <strong>{report.severity || 85} / 100</strong></span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Relevant Recurring Clusters (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div>
            <h2 className="text-lg font-heading font-bold text-ink">Active Clusters</h2>
            <p className="text-xs text-ink-muted">Recurring problems under {staffDept}</p>
          </div>

          <div className="space-y-3">
            {assignedClusters.length === 0 ? (
              <div className="bg-surface border border-border rounded-panel p-6 text-center text-xs text-ink-muted">
                No active recurring clusters in this department.
              </div>
            ) : (
              assignedClusters.map(cluster => (
                <div key={cluster.id} className="bg-surface border border-border rounded-panel p-4 space-y-2.5 shadow-2xs hover:border-accent transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-mono text-accent font-semibold">{cluster.id}</span>
                      <h4 className="text-xs font-heading font-bold text-ink">{cluster.title}</h4>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-input bg-signal-high/10 text-signal-high border border-signal-high/20">
                      P{cluster.priority_score || 85}
                    </span>
                  </div>

                  <p className="text-[11px] text-ink-muted leading-relaxed">
                    {cluster.operational_notes || 'Multi-signal issue cluster requiring assigned technician review.'}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-border/50 text-[11px] text-ink-muted">
                    <span>Reports: <strong>{cluster.report_count}</strong></span>
                    <span>Confidence: <strong>{Math.round((cluster.matching_confidence || 0.95) * 100)}%</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
