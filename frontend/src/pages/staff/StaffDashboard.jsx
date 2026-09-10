import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import {
  Building,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export default function StaffDashboard() {
  const { currentUser, reports, clusters, refreshData, notify } = useApp();
  const [updatingId, setUpdatingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  const staffDept = currentUser?.dept || currentUser?.department || 'Maintenance';

  // Filter reports assigned to this staff's department
  const assignedReports = (reports || []).filter(r => {
    const reportDept = (r.department_id || '').toLowerCase();
    const myDept = staffDept.toLowerCase();
    return reportDept === myDept ||
           myDept.includes(reportDept) ||
           reportDept.includes(myDept) ||
           myDept === 'maintenance' ||
           myDept === 'general';
  });

  // Filter clusters relevant to department
  const assignedClusters = (clusters || []).filter(c => {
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
    : assignedReports.filter(r => (r.status || '').toLowerCase() === filterStatus.toLowerCase());

  const pendingCount = assignedReports.filter(r => r.status === 'Reported').length;
  const inProgressCount = assignedReports.filter(r => r.status === 'In Progress' || r.status === 'Acknowledged').length;
  const resolvedCount = assignedReports.filter(r => r.status === 'Resolved').length;

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      setUpdatingId(reportId);
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        updatedBy: currentUser?.name || 'Staff Dispatcher',
        notes: `Status updated to ${newStatus} by ${currentUser?.name}`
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-card p-6 sm:p-8">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#1E2A78] text-xs font-semibold">
            <Building className="w-3.5 h-3.5" />
            <span>Assigned Department: <strong>{staffDept}</strong></span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Staff Incident Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Department dispatch console for <strong>{currentUser?.name}</strong>. Manage lifecycle tickets & recurring clusters.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="self-start md:self-auto typography-btn-secondary px-4 py-2 rounded-full text-xs flex items-center space-x-2 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-card p-6 space-y-1">
          <span className="text-xs text-rose-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            Pending Action
          </span>
          <div className="font-heading text-4xl font-extrabold text-slate-900">{pendingCount}</div>
          <p className="text-xs text-slate-500 pt-1">Awaiting initial acknowledgement</p>
        </div>

        <div className="glass-card p-6 space-y-1">
          <span className="text-xs text-amber-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <Clock className="w-4 h-4" />
            In Progress
          </span>
          <div className="font-heading text-4xl font-extrabold text-slate-900">{inProgressCount}</div>
          <p className="text-xs text-slate-500 pt-1">Actively being worked on</p>
        </div>

        <div className="glass-card p-6 space-y-1">
          <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            Resolved
          </span>
          <div className="font-heading text-4xl font-extrabold text-slate-900">{resolvedCount}</div>
          <p className="text-xs text-slate-500 pt-1">Completed tickets</p>
        </div>
      </div>

      {/* Main Content Layout: Assigned Clusters & Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Assigned Reports Table (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl font-bold text-[#0F172A]">Assigned Department Reports</h2>
              <p className="text-xs text-slate-500">Scoped to {staffDept} issues</p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center space-x-1.5 bg-slate-100 p-1 rounded-full text-xs border border-slate-200">
              {['All', 'Reported', 'In Progress', 'Resolved'].map(status => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                    filterStatus === status
                      ? 'bg-white text-[#1E2A78] font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            {displayedReports.length === 0 ? (
              <div className="p-12 text-center text-slate-500 text-xs">
                No tickets matching status "{filterStatus}" in {staffDept}.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {displayedReports.map(report => (
                  <div key={report.id} className="p-5 hover:bg-slate-50/70 transition-colors space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-[#1E2A78]">#{report.id}</span>
                          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 font-semibold text-slate-700">
                            {report.category}
                          </span>
                          <span className="text-xs text-slate-500">📍 {report.location}</span>
                        </div>
                        <h3 className="font-bold text-base text-[#0F172A]">{report.description}</h3>
                        {report.ai_summary && (
                          <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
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
                          className="text-xs font-semibold bg-white border border-slate-200 rounded-full px-3 py-1.5 text-slate-800 focus:outline-none focus:border-[#1E2A78] cursor-pointer shadow-2xs"
                        >
                          <option value="Reported">Reported</option>
                          <option value="Acknowledged">Acknowledged</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <span>Reported by: <strong>{report.user_name || 'Anonymous'}</strong></span>
                      <span>{new Date(report.created_at || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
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
            <h2 className="font-heading text-2xl font-bold text-[#0F172A]">Relevant Clusters</h2>
            <p className="text-xs text-slate-500">Recurring clusters assigned to {staffDept}</p>
          </div>

          <div className="space-y-3">
            {assignedClusters.length === 0 ? (
              <div className="glass-card p-8 text-center text-slate-500 text-xs">
                No active recurring clusters assigned to this department.
              </div>
            ) : (
              assignedClusters.map(cluster => (
                <div key={cluster.id} className="glass-card p-5 space-y-3 hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                      {cluster.category}
                    </span>
                    <span className="text-xs font-bold text-rose-600">
                      Priority: {cluster.priority_score}/100
                    </span>
                  </div>

                  <h3 className="font-heading font-bold text-base text-[#0F172A] leading-snug">
                    {cluster.title}
                  </h3>

                  <div className="text-xs text-slate-500 space-y-1">
                    <div>Location: <strong className="text-slate-800">{cluster.location}</strong></div>
                    <div>Reports Unified: <strong className="text-[#1E2A78] font-bold">{cluster.report_count} reports</strong></div>
                  </div>

                  <Link
                    to={`/student/issues`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E2A78] hover:underline pt-2 border-t border-slate-100 w-full justify-between"
                  >
                    <span>View Cluster Details</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
