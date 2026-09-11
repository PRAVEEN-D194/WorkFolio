import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import {
  Building,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock,
  Layers,
  ExternalLink,
  User,
  MapPin
} from 'lucide-react';

export default function StaffIssues() {
  const { currentUser, reports, clusters, refreshData, notify } = useApp();
  const [updatingId, setUpdatingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const staffDept = currentUser?.dept || currentUser?.department || 'Maintenance';

  // Filter reports assigned to this staff's department
  const departmentReports = (reports || []).filter(r => {
    const reportDept = (r.department_id || '').toLowerCase();
    const myDept = staffDept.toLowerCase();
    return reportDept === myDept ||
           myDept.includes(reportDept) ||
           reportDept.includes(myDept) ||
           myDept.includes('maintenance') ||
           reportDept.includes('maintenance') ||
           reportDept.includes('electrical') ||
           reportDept.includes('plumbing') ||
           myDept === 'general';
  });

  const filteredIssues = departmentReports.filter(issue => {
    if (statusFilter !== 'All') {
      const s = (issue.status || '').toLowerCase();
      const f = statusFilter.toLowerCase();
      if (f === 'pending') {
        if (s !== 'reported' && s !== 'submitted') return false;
      } else if (f === 'in progress') {
        if (s !== 'in progress' && s !== 'acknowledged' && s !== 'assigned' && s !== 'under review') return false;
      } else if (f === 'resolved') {
        if (s !== 'resolved') return false;
      } else if (s !== f) {
        return false;
      }
    }

    if (priorityFilter !== 'All') {
      const p = (issue.severity || issue.priority || '').toLowerCase();
      if (p !== priorityFilter.toLowerCase()) return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      const matchDesc = (issue.description || '').toLowerCase().includes(q);
      const matchLoc = (issue.location || '').toLowerCase().includes(q);
      const matchUser = (issue.user_name || '').toLowerCase().includes(q);
      const matchCat = (issue.category || '').toLowerCase().includes(q);
      if (!matchDesc && !matchLoc && !matchUser && !matchCat) return false;
    }

    return true;
  });

  const handleStatusTransition = async (issueId, newStatus) => {
    try {
      setUpdatingId(issueId);
      await ReportAPI.updateStatus(issueId, {
        status: newStatus,
        updatedBy: currentUser?.name || 'Er. S. Murugesan',
        notes: `Ticket transitioned to ${newStatus} by field staff ${currentUser?.name || 'Er. S. Murugesan'}`
      });
      await refreshData();
      notify(`Issue status moved to "${newStatus}"`, 'success');
    } catch (err) {
      notify('Failed to update issue status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = departmentReports.filter(r => r.status === 'Reported' || r.status === 'Submitted').length;
  const activeCount = departmentReports.filter(r => r.status === 'In Progress' || r.status === 'Acknowledged' || r.status === 'Assigned').length;
  const resolvedCount = departmentReports.filter(r => r.status === 'Resolved').length;
  const highPriorityCount = departmentReports.filter(r => (r.priority_score || 0) >= 80 || r.severity === 'Critical' || r.severity === 'High').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass-card p-6 sm:p-8">
        <div className="space-y-2 text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#1E2A78] text-xs font-semibold">
            <Building className="w-3.5 h-3.5" />
            <span>Unit: <strong>{staffDept}</strong></span>
            <span className="text-blue-300">•</span>
            <span className="text-emerald-600 font-bold">Field Dispatch Queue</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Assigned Operational Issues
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Prioritized work queue for <strong className="text-slate-800">{currentUser?.name || 'Er. S. Murugesan'}</strong>. Acknowledge new reports, transition work states, and resolve campus infrastructure incidents.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="self-start md:self-auto typography-btn-secondary px-4 py-2 rounded-full text-xs flex items-center space-x-2 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Assigned Total</span>
          <div className="font-heading text-3xl font-extrabold text-slate-900">{departmentReports.length}</div>
          <span className="text-[11px] text-slate-400">Scoped to {staffDept}</span>
        </div>
        <div className="glass-card p-5 space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">High / Critical</span>
          <div className="font-heading text-3xl font-extrabold text-rose-600">{highPriorityCount}</div>
          <span className="text-[11px] text-slate-400">Needs immediate dispatch</span>
        </div>
        <div className="glass-card p-5 space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">In Progress</span>
          <div className="font-heading text-3xl font-extrabold text-amber-600">{activeCount}</div>
          <span className="text-[11px] text-slate-400">Field work active</span>
        </div>
        <div className="glass-card p-5 space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Resolved</span>
          <div className="font-heading text-3xl font-extrabold text-emerald-600">{resolvedCount}</div>
          <span className="text-[11px] text-slate-400">Completed lifecycle</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by issue, room, location, or student..."
              className="w-full pl-9 pr-4 py-2 glass-input text-xs text-slate-900"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 p-1 glass-panel rounded-full text-xs font-medium self-start sm:self-auto overflow-x-auto max-w-full">
            {['All', 'Pending', 'In Progress', 'Resolved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-white/95 text-[#1E2A78] shadow-xs font-semibold backdrop-blur-md'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-medium">Priority Level:</span>
          {['All', 'Critical', 'High', 'Medium'].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                priorityFilter === p
                  ? 'bg-[#1E2A78] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {p}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-slate-400">
            Showing <strong>{filteredIssues.length}</strong> of {departmentReports.length} tickets
          </span>
        </div>
      </div>

      {/* Issues Queue List */}
      {filteredIssues.length === 0 ? (
        <div className="glass-card p-16 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-[#1E2A78] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-lg font-bold text-slate-900">No issues matching filters</h3>
          <p className="text-sm text-slate-500">All assigned tickets in this filter are currently clear.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIssues.map((issue) => {
            const cluster = clusters.find(c => c.id === issue.cluster_id);
            const isUpdating = updatingId === (issue.id || issue._id);

            return (
              <div
                key={issue.id || issue._id}
                className="glass-card p-5 sm:p-6 transition-all hover:border-[#1E2A78]/30 flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                {/* Left: Info */}
                <div className="space-y-2.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full badge-ice">
                      {issue.category}
                    </span>
                    <PriorityBadge score={issue.priority_score || 80} size="sm" />
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                      issue.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-700'
                        : issue.status === 'In Progress' || issue.status === 'Acknowledged'
                        ? 'bg-amber-100 text-amber-700 animate-pulse'
                        : 'bg-rose-100 text-rose-700'
                    }`}>
                      ● {issue.status}
                    </span>
                    <span className="text-[11px] text-slate-400 ml-auto sm:ml-0 font-medium">
                      Ticket #{String(issue.id || issue._id).slice(0, 10)}
                    </span>
                  </div>

                  <h3 className="font-heading text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                    {issue.title || issue.description}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1 font-medium text-slate-700">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {issue.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {issue.user_name || 'Student Reporter'}
                    </span>
                    <span className="text-slate-400">
                      Filed: {new Date(issue.createdAt || issue.created_at || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Cluster Linkage Callout */}
                  {cluster && (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/60 text-xs text-[#1E2A78]">
                      <Layers className="w-3.5 h-3.5 text-[#1E2A78] shrink-0" />
                      <span>
                        Part of Hotspot: <strong className="font-bold">{cluster.title}</strong> ({cluster.report_count} reports linked)
                      </span>
                    </div>
                  )}
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  {issue.status === 'Reported' || issue.status === 'Submitted' ? (
                    <button
                      onClick={() => handleStatusTransition(issue.id || issue._id, 'Acknowledged')}
                      disabled={isUpdating}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-[#1E2A78] border border-blue-200 transition-colors cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  ) : null}

                  {issue.status !== 'In Progress' && issue.status !== 'Resolved' ? (
                    <button
                      onClick={() => handleStatusTransition(issue.id || issue._id, 'In Progress')}
                      disabled={isUpdating}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-xs transition-colors cursor-pointer"
                    >
                      Start Work
                    </button>
                  ) : null}

                  {issue.status !== 'Resolved' ? (
                    <button
                      onClick={() => handleStatusTransition(issue.id || issue._id, 'Resolved')}
                      disabled={isUpdating}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStatusTransition(issue.id || issue._id, 'In Progress')}
                      disabled={isUpdating}
                      className="px-3 py-1.5 rounded-full text-xs font-medium text-slate-500 hover:text-slate-800 border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Reopen
                    </button>
                  )}

                  <Link
                    to={`/student/report/${issue.id || issue._id}`}
                    className="p-2 rounded-full text-slate-400 hover:text-[#1E2A78] hover:bg-slate-100 transition-colors cursor-pointer"
                    title="View Full Incident Detail"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
