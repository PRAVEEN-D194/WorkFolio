import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI, AdminAPI, ProblemAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import {
  Search,
  Split,
  FileText,
  UserCheck,
  Building,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertTriangle,
  User,
  MapPin,
  ExternalLink,
  ChevronDown,
  Filter,
  Layers,
  X
} from 'lucide-react';

const STATUS_OPTIONS = ['Submitted', 'Assigned', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];

export default function RawReports() {
  const { reports, clusters, refreshData, notify, loading: appLoading } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [staffFilter, setStaffFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    async function loadStaff() {
      try {
        const res = await AdminAPI.getStaff();
        const data = res.data?.data || res.data?.staff || res.data || [];
        setStaffList(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to load staff list:', err);
      }
    }
    loadStaff();
  }, []);

  const reportList = reports || [];

  // Summary Metrics calculated dynamically
  const totalReports = reportList.length;
  const unassignedCount = reportList.filter(r => !r.assignedTo).length;
  const assignedCount = reportList.filter(r => !!r.assignedTo).length;
  const inProgressCount = reportList.filter(r => ['in progress', 'acknowledged', 'under review'].includes((r.status || '').toLowerCase())).length;
  const resolvedCount = reportList.filter(r => (r.status || '').toLowerCase() === 'resolved').length;

  // Filtered reports
  const filteredReports = reportList.filter((r) => {
    if (statusFilter !== 'ALL' && (r.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;
    if (departmentFilter !== 'ALL' && (r.department_id || r.assignedDepartment?.name) !== departmentFilter) return false;
    
    if (staffFilter === 'UNASSIGNED') {
      if (r.assignedTo) return false;
    } else if (staffFilter === 'ASSIGNED') {
      if (!r.assignedTo) return false;
    } else if (staffFilter !== 'ALL') {
      const assignedId = r.assignedTo?._id || (typeof r.assignedTo === 'string' ? r.assignedTo : '');
      if (assignedId !== staffFilter) return false;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      const matchDesc = (r.description || '').toLowerCase().includes(q);
      const matchTitle = (r.title || '').toLowerCase().includes(q);
      const matchLoc = (r.location || '').toLowerCase().includes(q);
      const matchUser = (r.user_name || '').toLowerCase().includes(q);
      const matchStaff = (r.assignedTo?.name || '').toLowerCase().includes(q);
      const matchId = (r.id || r._id || '').toLowerCase().includes(q);
      if (!matchDesc && !matchTitle && !matchLoc && !matchUser && !matchStaff && !matchId) return false;
    }
    return true;
  });

  const handleManualRefresh = async () => {
    try {
      setIsRefreshing(true);
      await refreshData();
      notify('Incident registry updated with latest database records.', 'success');
    } catch (err) {
      notify('Failed to refresh incident reports.', 'error');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      setUpdatingId(reportId);
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        comment: `Admin transitioned status to ${newStatus}`
      });
      await refreshData();
      notify(`Status successfully updated to "${newStatus}".`, 'success');
    } catch (err) {
      console.error('Status update error:', err);
      const msg = err.response?.data?.message || 'Failed to update report status on server.';
      notify(msg, 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignStaff = async (reportId, staffId) => {
    if (!staffId) return;
    try {
      setAssigningId(reportId);
      const targetStaff = staffList.find(s => (s._id || s.id) === staffId);
      await ProblemAPI.assignStaff(reportId, {
        staffId,
        comment: `Assigned to ${targetStaff?.name || 'Staff'}`
      });
      await refreshData();
      notify(`Report assigned to ${targetStaff?.name || 'Staff'}.`, 'success');
    } catch (err) {
      console.error('Staff assignment error:', err);
      const msg = err.response?.data?.message || 'Failed to assign staff member on server.';
      notify(msg, 'error');
    } finally {
      setAssigningId(null);
    }
  };

  const handleSplit = async (reportId) => {
    try {
      await ReportAPI.splitReport(reportId, { adminName: 'Praveen D (Lead Admin)' });
      await refreshData();
      notify('Report separated from cluster.', 'success');
    } catch (err) {
      notify('Failed to split report.', 'error');
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setDepartmentFilter('ALL');
    setStaffFilter('ALL');
  };

  const hasActiveFilters = searchTerm || statusFilter !== 'ALL' || categoryFilter !== 'ALL' || departmentFilter !== 'ALL' || staffFilter !== 'ALL';

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="glass-card p-5 sm:p-7 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 text-left">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-[#1E2A78]">
              <FileText className="w-3.5 h-3.5 text-[#1E2A78]" />
              <span>Campus Problem Intelligence • Master Registry</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Raw Incident Reports Registry
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Real-time database of all student-submitted campus issues. Assign problems to staff specialists, supervise resolution lifecycle, and manage issue clusters.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing || appLoading}
              className="typography-btn-secondary px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 cursor-pointer shadow-xs hover:bg-slate-100 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#1E2A78]' : ''}`} />
              <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Metric Badges Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-3 border-t border-slate-100 text-left">
          <div className="p-3 bg-white/70 rounded-xl border border-slate-200/80 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Reports</span>
            <span className="text-xl sm:text-2xl font-extrabold text-slate-900 font-heading">{totalReports}</span>
          </div>

          <div className="p-3 bg-white/70 rounded-xl border border-rose-200 bg-rose-50/30 shadow-2xs">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Unassigned
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-rose-600 font-heading">{unassignedCount}</span>
          </div>

          <div className="p-3 bg-white/70 rounded-xl border border-blue-200 bg-blue-50/30 shadow-2xs">
            <span className="text-[11px] font-bold text-[#1E2A78] uppercase tracking-wider block flex items-center gap-1">
              <UserCheck className="w-3 h-3" /> Assigned
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-[#1E2A78] font-heading">{assignedCount}</span>
          </div>

          <div className="p-3 bg-white/70 rounded-xl border border-amber-200 bg-amber-50/30 shadow-2xs">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block flex items-center gap-1">
              <Clock className="w-3 h-3" /> In Progress
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-amber-600 font-heading">{inProgressCount}</span>
          </div>

          <div className="p-3 bg-white/70 rounded-xl border border-emerald-200 bg-emerald-50/30 shadow-2xs col-span-2 sm:col-span-1">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Resolved
            </span>
            <span className="text-xl sm:text-2xl font-extrabold text-emerald-600 font-heading">{resolvedCount}</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card p-3 sm:p-4 space-y-2.5 sm:space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-2.5 text-xs">
          
          {/* Search Input */}
          <div className="lg:col-span-4 relative min-w-0">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search reports, student, location, or staff..."
              className="w-full min-w-0 max-w-full box-border pl-8 sm:pl-9 pr-7 sm:pr-8 py-1.5 sm:py-2 glass-input text-slate-900 text-xs rounded-lg sm:rounded-xl border-slate-200 focus:border-[#1E2A78]"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2" />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="lg:col-span-2 min-w-0">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-800 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
            >
              <option value="ALL">All Categories</option>
              <option value="Wi-Fi">Wi-Fi</option>
              <option value="Network">Network</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Sanitation">Sanitation</option>
              <option value="HVAC">HVAC</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
          </div>

          {/* Department Filter */}
          <div className="lg:col-span-2 min-w-0">
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-800 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
            >
              <option value="ALL">All Departments</option>
              <option value="IT">IT Support</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Housekeeping">Housekeeping</option>
              <option value="Hostel Administration">Hostel Admin</option>
              <option value="Security / Administration">Security</option>
            </select>
          </div>

          {/* Staff Assignment Filter */}
          <div className="lg:col-span-2 min-w-0">
            <select
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
              className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-800 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
            >
              <option value="ALL">All Assignments</option>
              <option value="UNASSIGNED">⚠️ Unassigned Only</option>
              <option value="ASSIGNED">✓ Assigned Only</option>
              <optgroup label="Filter by Staff Member">
                {staffList.map((st) => (
                  <option key={st._id || st.id} value={st._id || st.id}>
                    {st.name} ({st.department || 'Staff'})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Status Filter */}
          <div className="lg:col-span-2 min-w-0">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-800 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

        </div>

        {/* Filter Summary & Quick Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-slate-500 border-t border-slate-100">
          <div>
            Showing <strong className="text-slate-900 font-bold">{filteredReports.length}</strong> of {totalReports} reports
            {hasActiveFilters && (
              <span className="ml-2 text-indigo-600 font-medium">(Filtered)</span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="text-rose-600 hover:text-rose-800 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Desktop / Tablet Table View (hidden on small mobile screens) */}
      <div className="hidden md:block glass-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 text-[11px] uppercase tracking-wider text-slate-600 border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4 font-bold min-w-[260px]">Report Details</th>
                <th className="py-3.5 px-3 font-bold min-w-[100px]">Category</th>
                <th className="py-3.5 px-3 font-bold min-w-[130px]">Location</th>
                <th className="py-3.5 px-3 font-bold min-w-[90px]">Priority</th>
                <th className="py-3.5 px-3 font-bold min-w-[150px]">Cluster</th>
                <th className="py-3.5 px-3 font-bold min-w-[120px]">Department</th>
                <th className="py-3.5 px-3 font-bold min-w-[190px]">Assigned Staff</th>
                <th className="py-3.5 px-3 font-bold min-w-[140px]">Status</th>
                <th className="py-3.5 px-3 font-bold min-w-[95px]">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center text-slate-400">
                    <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No incident reports found</p>
                    <p className="text-xs text-slate-400 mt-1">Try clearing your filters or search keywords.</p>
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => {
                  const cluster = clusters.find(c => c.id === report.cluster_id);
                  const assignedStaffId = report.assignedTo?._id || (typeof report.assignedTo === 'string' ? report.assignedTo : '');
                  const reportId = report._id || report.id;

                  return (
                    <tr key={reportId} className="hover:bg-blue-50/30 transition-colors">
                      
                      {/* Report Details & Reporter */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-3">
                          {(() => {
                            const actualImage = report.image || (Array.isArray(report.images) && report.images.length > 0 ? (typeof report.images[0] === 'string' ? report.images[0] : report.images[0]?.url) : null) || report.image_url;
                            if (!actualImage) return null;
                            return (
                              <img
                                src={actualImage}
                                alt="Report attachment"
                                className="w-10 h-10 rounded-lg object-cover border border-slate-200 shadow-2xs shrink-0 mt-0.5 cursor-pointer hover:opacity-90"
                                onClick={() => window.open(actualImage, '_blank')}
                                onError={(e) => { e.target.style.display = 'none'; }}
                              />
                            );
                          })()}
                          <div className="min-w-0 flex-1">
                            <Link 
                              to={`/student/reports/${reportId}`}
                              className="font-bold text-sm text-[#0F172A] hover:text-[#1E2A78] hover:underline line-clamp-2 leading-snug"
                            >
                              {report.title || report.description}
                            </Link>
                            <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                              <span className="font-mono text-slate-400">#{String(reportId).slice(-6)}</span>
                              <span>•</span>
                              <span className="truncate max-w-[140px]" title={report.user_name}>
                                By: <strong>{report.user_name || 'Student'}</strong>
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="text-[11px] font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full">
                          {report.category}
                        </span>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-3 text-slate-700 font-medium whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate max-w-[120px]" title={report.location}>
                            {report.location}
                          </span>
                        </div>
                      </td>

                      {/* Priority Score */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <PriorityBadge score={report.priority_score || 85} size="sm" />
                      </td>

                      {/* Cluster & Split override */}
                      <td className="py-3.5 px-3">
                        {cluster ? (
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-[#1E2A78] truncate max-w-[120px]" title={cluster.title}>
                              {cluster.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSplit(reportId)}
                              title="Split report from cluster"
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors shrink-0"
                            >
                              <Split className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Unclustered
                          </span>
                        )}
                      </td>

                      {/* Department */}
                      <td className="py-3.5 px-3 text-xs text-slate-700 whitespace-nowrap font-medium">
                        {report.department_id || report.assignedDepartment?.name || 'Maintenance'}
                      </td>

                      {/* Assigned Staff Dropdown */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <div className="relative">
                          <select
                            value={assignedStaffId}
                            disabled={assigningId === reportId}
                            onChange={(e) => handleAssignStaff(reportId, e.target.value)}
                            className={`w-full text-xs font-medium rounded-xl px-2.5 py-1.5 border focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer shadow-2xs transition-all ${
                              assignedStaffId
                                ? 'border-indigo-200 bg-indigo-50/70 text-indigo-900 font-semibold'
                                : 'border-amber-200 bg-amber-50/50 text-amber-800'
                            }`}
                          >
                            <option value="" disabled={!!assignedStaffId}>
                              {assignedStaffId ? 'Unassigned' : '⚡ Assign Staff...'}
                            </option>
                            {staffList.map((st) => (
                              <option key={st._id || st.id} value={st._id || st.id}>
                                {st.name} ({st.department || 'Staff'})
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <select
                          value={report.status}
                          disabled={updatingId === reportId}
                          onChange={(e) => handleStatusChange(reportId, e.target.value)}
                          className={`text-xs font-bold rounded-full px-3 py-1 border focus:outline-none cursor-pointer shadow-2xs transition-all ${
                            report.status === 'Resolved' ? 'text-emerald-700 bg-emerald-50 border-emerald-300' :
                            report.status === 'In Progress' ? 'text-amber-700 bg-amber-50 border-amber-300' :
                            report.status === 'Acknowledged' ? 'text-blue-700 bg-blue-50 border-blue-300' :
                            report.status === 'Assigned' ? 'text-purple-700 bg-purple-50 border-purple-300' :
                            report.status === 'Rejected' ? 'text-rose-700 bg-rose-50 border-rose-300' :
                            'text-indigo-700 bg-indigo-50 border-indigo-300'
                          }`}
                        >
                          {STATUS_OPTIONS.map(st => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>

                      {/* Created */}
                      <td className="py-3.5 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                        {new Date(report.created_at || report.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View (shown strictly on screens < md) */}
      <div className="md:hidden space-y-4">
        {filteredReports.length === 0 ? (
          <div className="glass-card p-10 text-center text-slate-400">
            <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-600">No incident reports match your filter</p>
          </div>
        ) : (
          filteredReports.map((report) => {
            const cluster = clusters.find(c => c.id === report.cluster_id);
            const assignedStaffId = report.assignedTo?._id || (typeof report.assignedTo === 'string' ? report.assignedTo : '');
            const reportId = report._id || report.id;

            return (
              <div key={reportId} className="glass-card p-4 space-y-3 text-left">
                
                {/* Top Badge Strip */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                    {report.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <PriorityBadge score={report.priority_score || 85} size="sm" />
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(report.created_at || report.createdAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                {/* Title and Description & Optional Image */}
                <div className="space-y-2">
                  <div className="flex items-start gap-3">
                    {(() => {
                      const actualImage = report.image || (Array.isArray(report.images) && report.images.length > 0 ? (typeof report.images[0] === 'string' ? report.images[0] : report.images[0]?.url) : null) || report.image_url;
                      if (!actualImage) return null;
                      return (
                        <img
                          src={actualImage}
                          alt="Report attachment"
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200 shadow-2xs shrink-0 cursor-pointer"
                          onClick={() => window.open(actualImage, '_blank')}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      );
                    })()}
                    <div className="min-w-0 flex-1">
                      <Link 
                        to={`/student/reports/${reportId}`}
                        className="font-heading font-bold text-base text-[#0F172A] hover:text-[#1E2A78] leading-snug block"
                      >
                        {report.title || report.description}
                      </Link>
                    </div>
                  </div>
                  {report.ai_summary && (
                    <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      {report.ai_summary}
                    </p>
                  )}
                </div>

                {/* Metadata Pills */}
                <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 pt-1">
                  <div className="flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{report.location}</span>
                  </div>
                  <div className="flex items-center gap-1 truncate">
                    <Building className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{report.department_id || 'Maintenance'}</span>
                  </div>
                </div>

                {/* Cluster if present */}
                {cluster && (
                  <div className="flex items-center justify-between text-xs bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                    <span className="text-[#1E2A78] font-semibold truncate max-w-[200px]">
                      Cluster: {cluster.title}
                    </span>
                    <button
                      onClick={() => handleSplit(reportId)}
                      className="text-xs text-rose-600 font-semibold hover:underline flex items-center gap-0.5"
                    >
                      <Split className="w-3 h-3" /> Split
                    </button>
                  </div>
                )}

                {/* Action Controls: Staff Assignment & Status */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Assigned Staff Specialist
                    </label>
                    <select
                      value={assignedStaffId}
                      disabled={assigningId === reportId}
                      onChange={(e) => handleAssignStaff(reportId, e.target.value)}
                      className={`w-full text-xs font-semibold rounded-xl px-3 py-2 border cursor-pointer focus:outline-none ${
                        assignedStaffId
                          ? 'border-indigo-300 bg-indigo-50/70 text-indigo-900'
                          : 'border-amber-300 bg-amber-50/60 text-amber-900'
                      }`}
                    >
                      <option value="" disabled={!!assignedStaffId}>
                        {assignedStaffId ? 'Unassigned' : '⚡ Select Staff to Assign...'}
                      </option>
                      {staffList.map((st) => (
                        <option key={st._id || st.id} value={st._id || st.id}>
                          {st.name} ({st.department || 'Staff'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Incident Lifecycle Status
                    </label>
                    <select
                      value={report.status}
                      disabled={updatingId === reportId}
                      onChange={(e) => handleStatusChange(reportId, e.target.value)}
                      className="w-full text-xs font-bold rounded-xl px-3 py-2 border border-slate-200 bg-white text-slate-800 cursor-pointer focus:outline-none"
                    >
                      {STATUS_OPTIONS.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Footer details */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                  <span>Reported by: <strong className="text-slate-700">{report.user_name || 'Student'}</strong></span>
                  <Link to={`/student/reports/${reportId}`} className="text-[#1E2A78] font-bold hover:underline flex items-center gap-1">
                    <span>View Detail</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
