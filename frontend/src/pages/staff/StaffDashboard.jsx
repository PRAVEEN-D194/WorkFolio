import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import {
  Building,
  RefreshCw,
  AlertTriangle,
  Clock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  User,
  Inbox,
  Sparkles,
  ChevronRight
} from 'lucide-react';

const getCategoryThumbnail = (category = '') => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('wifi') || cat.includes('wi-fi') || cat.includes('net') || cat.includes('it')) {
    return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=160&h=160&q=80';
  }
  if (cat.includes('water') || cat.includes('plumb') || cat.includes('washroom') || cat.includes('restroom')) {
    return 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=160&h=160&q=80';
  }
  if (cat.includes('electric') || cat.includes('power') || cat.includes('circuit') || cat.includes('light')) {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=160&h=160&q=80';
  }
  return 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=160&h=160&q=80';
};

export default function StaffDashboard() {
  const { currentUser, reports, clusters, refreshData, notify } = useApp();
  const [updatingId, setUpdatingId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const staffDept = currentUser?.department || currentUser?.dept || 'Operations';
  const staffName = currentUser?.name || 'Staff Specialist';

  // Backend strictly enforces staff isolation; reports contains only assigned tasks for this staff member
  const assignedReports = reports || [];

  // Dynamic statistics calculated from real MongoDB reports
  const totalAssigned = assignedReports.length;
  const pendingCount = assignedReports.filter(r => {
    const s = (r.status || '').toLowerCase();
    return s === 'submitted' || s === 'reported' || s === 'pending' || s === 'assigned';
  }).length;
  const inProgressCount = assignedReports.filter(r => {
    const s = (r.status || '').toLowerCase();
    return s === 'in progress' || s === 'acknowledged' || s === 'under review';
  }).length;
  const resolvedCount = assignedReports.filter(r => {
    const s = (r.status || '').toLowerCase();
    return s === 'resolved';
  }).length;

  // Filter clusters relevant to department
  const assignedClusters = (clusters || []).filter(c => {
    const clusterDept = (c.department_id || '').toLowerCase();
    const myDept = staffDept.toLowerCase();
    return clusterDept === myDept ||
           myDept.includes(clusterDept) ||
           clusterDept.includes(myDept) ||
           myDept.includes('maintenance') ||
           clusterDept.includes('maintenance') ||
           clusterDept.includes('electrical') ||
           clusterDept.includes('plumbing') ||
           myDept === 'general' ||
           assignedReports.some(r => r.cluster_id === c.id);
  });

  const displayedReports = filterStatus === 'All'
    ? assignedReports
    : assignedReports.filter(r => {
        const s = (r.status || '').toLowerCase();
        const f = filterStatus.toLowerCase();
        if (f === 'pending' || f === 'reported' || f === 'submitted') {
          return s === 'reported' || s === 'submitted' || s === 'pending' || s === 'assigned';
        }
        if (f === 'in progress') {
          return s === 'in progress' || s === 'acknowledged' || s === 'under review';
        }
        if (f === 'resolved') {
          return s === 'resolved';
        }
        return s === f;
      });

  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refreshData();
      notify('Staff queue refreshed from database.', 'success');
    } catch (err) {
      notify('Failed to refresh queue.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      setUpdatingId(reportId);
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        updatedBy: staffName,
        notes: `Status updated to ${newStatus} by ${staffName}`
      });
      await refreshData();
      notify(`Report status updated to ${newStatus}`, 'success');
    } catch (err) {
      notify('Failed to update report status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'ST';
    const parts = name.split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header Banner with Technician Persona */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 glass-card p-6 sm:p-8 text-left">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#1E2A78] to-blue-500 text-white flex items-center justify-center font-bold text-xl shadow-md border-2 border-white shrink-0 font-heading">
            {getInitials(staffName)}
          </div>
          <div className="space-y-1 text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-[#1E2A78] text-xs font-semibold">
              <Building className="w-3.5 h-3.5" />
              <span>Unit: <strong>{staffDept}</strong></span>
              <span className="text-blue-300">•</span>
              <span className="text-emerald-600 font-bold">Active Staff Dispatch</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              Staff Incident Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Department dispatch queue for <strong className="text-slate-800">{staffName}</strong>. Viewing strictly assigned work orders.
            </p>
          </div>
        </div>

        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="self-start md:self-auto typography-btn-secondary px-4 py-2 rounded-full text-xs font-semibold flex items-center space-x-2 cursor-pointer shadow-xs hover:bg-slate-100 transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#1E2A78]' : ''}`} />
          <span>{isRefreshing ? 'Refreshing...' : 'Refresh Queue'}</span>
        </button>
      </div>

      {/* Dynamic 4-KPI Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 text-left">
        <div className="glass-card p-5 space-y-1">
          <span className="text-xs text-[#1E2A78] font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <Inbox className="w-4 h-4" />
            Total Assigned
          </span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900">{totalAssigned}</div>
          <p className="text-[11px] text-slate-500 pt-0.5">Assigned to your account</p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <span className="text-xs text-rose-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            Pending Action
          </span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-rose-600">{pendingCount}</div>
          <p className="text-[11px] text-slate-500 pt-0.5">Awaiting acknowledgement</p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <span className="text-xs text-amber-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <Clock className="w-4 h-4" />
            In Progress
          </span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-amber-600">{inProgressCount}</div>
          <p className="text-[11px] text-slate-500 pt-0.5">Currently active tasks</p>
        </div>

        <div className="glass-card p-5 space-y-1">
          <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            Resolved
          </span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-emerald-600">{resolvedCount}</div>
          <p className="text-[11px] text-slate-500 pt-0.5">Completed resolutions</p>
        </div>
      </div>

      {/* Main Content Layout: Assigned Tasks & Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
        
        {/* Left Column: Assigned Reports (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A]">My Assigned Work Orders</h2>
              <p className="text-xs text-slate-500">Live MongoDB tasks assigned by Admin to {staffName}</p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs border border-slate-200">
              {[
                { id: 'All', label: `All (${totalAssigned})` },
                { id: 'Pending', label: `Pending (${pendingCount})` },
                { id: 'In Progress', label: `In Progress (${inProgressCount})` },
                { id: 'Resolved', label: `Resolved (${resolvedCount})` }
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterStatus(f.id)}
                  className={`px-3 py-1 rounded-lg font-medium transition-all cursor-pointer text-xs ${
                    filterStatus === f.id
                      ? 'bg-white text-[#1E2A78] font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card overflow-hidden">
            {displayedReports.length === 0 ? (
              <div className="p-14 text-center text-slate-400 space-y-2">
                <Inbox className="w-10 h-10 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">No work orders in this view</p>
                <p className="text-xs text-slate-400">
                  {totalAssigned === 0 
                    ? 'You currently have no issues assigned to your account.' 
                    : `No assigned tasks currently match "${filterStatus}".`}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {displayedReports.map(report => {
                  const reportId = report._id || report.id;

                  return (
                    <div key={reportId} className="p-5 hover:bg-slate-50/70 transition-colors space-y-3.5">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5 flex-1">
                          {(() => {
                            const actualImage = report.image || (Array.isArray(report.images) && report.images.length > 0 ? (typeof report.images[0] === 'string' ? report.images[0] : report.images[0]?.url) : null) || report.image_url;
                            return (
                              <img
                                src={actualImage || getCategoryThumbnail(report.category)}
                                alt={report.category || 'Incident Evidence'}
                                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shadow-2xs shrink-0 mt-0.5"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = getCategoryThumbnail(report.category);
                                }}
                              />
                            );
                          })()}
                          <div className="space-y-1.5 flex-1 text-left">
                            <div className="flex items-center flex-wrap gap-2">
                              <span className="text-xs font-bold text-[#1E2A78]">#{String(reportId).slice(-6)}</span>
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 font-semibold text-[#1E2A78]">
                                {report.category}
                              </span>
                              <PriorityBadge score={report.priority_score || 85} size="sm" />
                              <span className="text-xs text-slate-500 flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" /> {report.location}
                              </span>
                            </div>

                            <Link 
                              to={`/student/reports/${reportId}`}
                              className="font-bold text-base text-[#0F172A] hover:text-[#1E2A78] hover:underline block leading-snug"
                            >
                              {report.title || report.description}
                            </Link>

                            {report.ai_summary && (
                              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 leading-relaxed">
                                <strong>AI Summary:</strong> {report.ai_summary}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Status Transition Control */}
                        <div className="flex-shrink-0 flex sm:flex-col items-end gap-1.5">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider hidden sm:block">
                            Update Lifecycle
                          </span>
                          <select
                            value={report.status}
                            disabled={updatingId === reportId}
                            onChange={(e) => handleStatusChange(reportId, e.target.value)}
                            className={`text-xs font-bold rounded-xl px-3 py-1.5 border focus:outline-none cursor-pointer shadow-2xs transition-all ${
                              report.status === 'Resolved' ? 'text-emerald-700 bg-emerald-50 border-emerald-300' :
                              report.status === 'In Progress' ? 'text-amber-700 bg-amber-50 border-amber-300' :
                              report.status === 'Acknowledged' ? 'text-blue-700 bg-blue-50 border-blue-300' :
                              report.status === 'Assigned' ? 'text-purple-700 bg-purple-50 border-purple-300' :
                              'text-indigo-700 bg-indigo-50 border-indigo-300'
                            }`}
                          >
                            <option value="Submitted">Submitted</option>
                            <option value="Assigned">Assigned</option>
                            <option value="Acknowledged">Acknowledged</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>

                      {/* Footer Metadata */}
                      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                        <div className="flex items-center space-x-2">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          <span>Reported by: <strong className="text-slate-800">{report.user_name || 'Student Reporter'}</strong></span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span>{new Date(report.created_at || report.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                          <Link to={`/student/reports/${reportId}`} className="text-[#1E2A78] font-bold hover:underline flex items-center gap-0.5">
                            <span>Details</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Relevant Recurring Clusters (4 cols) */}
        <div className="lg:col-span-4 space-y-4 text-left">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A]">Campus Hotspots</h2>
            <p className="text-xs text-slate-500">Department clusters & intelligence</p>
          </div>

          <div className="space-y-3">
            {assignedClusters.length === 0 ? (
              <div className="glass-card p-8 text-center text-slate-400 text-xs">
                No active recurring clusters assigned to {staffDept}.
              </div>
            ) : (
              assignedClusters.map(cluster => (
                <div key={cluster.id} className="glass-card overflow-hidden hover:-translate-y-0.5 transition-all text-left">
                  <div className="h-20 relative overflow-hidden">
                    <img
                      src={getCategoryThumbnail(cluster.category)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
                    <span className="absolute bottom-2 left-3 text-[11px] font-bold text-white">
                      📍 {cluster.location}
                    </span>
                    <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white shadow-xs">
                      Score: {cluster.priority_score}/100
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                        {cluster.category}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        {cluster.report_count} reports merged
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-sm text-[#0F172A] leading-snug">
                      {cluster.title}
                    </h3>

                    <Link
                      to={`/student/issues`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E2A78] hover:underline pt-2 border-t border-slate-100 w-full justify-between"
                    >
                      <span>View Cluster Hotspot</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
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
