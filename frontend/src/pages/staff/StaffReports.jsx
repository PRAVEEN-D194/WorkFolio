import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import {
  FileText,
  Search,
  Filter,
  Building,
  RefreshCw,
  Layers,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  User
} from 'lucide-react';

const STATUS_OPTIONS = ['Submitted', 'Assigned', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];

export default function StaffReports() {
  const { currentUser, reports, clusters, refreshData, notify } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const staffDept = currentUser?.dept || currentUser?.department || 'Maintenance';

  // Backend strictly enforces staff isolation; reports contains only assigned tasks
  const departmentReports = reports || [];

  const filteredReports = departmentReports.filter((r) => {
    if (statusFilter !== 'ALL') {
      const s = (r.status || '').toLowerCase();
      const f = statusFilter.toLowerCase();
      if (f === 'in progress') {
        if (s !== 'in progress' && s !== 'acknowledged' && s !== 'assigned') return false;
      } else if (f === 'submitted') {
        if (s !== 'submitted' && s !== 'reported') return false;
      } else if (s !== f) {
        return false;
      }
    }

    if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;

    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      const matchDesc = (r.description || '').toLowerCase().includes(q);
      const matchLoc = (r.location || '').toLowerCase().includes(q);
      const matchUser = (r.user_name || '').toLowerCase().includes(q);
      if (!matchDesc && !matchLoc && !matchUser) return false;
    }

    return true;
  });

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      setUpdatingId(reportId);
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        updatedBy: currentUser?.name || 'Er. S. Murugesan',
        notes: `Status updated to ${newStatus} by ${currentUser?.name || 'Staff'}`
      });
      await refreshData();
      notify(`Status updated to "${newStatus}"`, 'success');
    } catch (err) {
      notify('Failed to update status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const categories = Array.from(new Set(departmentReports.map(r => r.category).filter(Boolean)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1 text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-[#1E2A78]">
            <Building className="w-3.5 h-3.5" />
            <span>{staffDept} Department Registry</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Incident Reports Database
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm">
            Complete registry of student problem reports routed to <strong className="text-slate-800">{staffDept}</strong>. Manage lifecycle status, inspect clusters, and record resolution notes.
          </p>
        </div>

        <button
          onClick={refreshData}
          className="self-start sm:self-auto typography-btn-secondary px-4 py-2 rounded-full text-xs flex items-center space-x-2 cursor-pointer shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh List</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-4 glass-card text-xs">
        
        {/* Search Input */}
        <div className="sm:col-span-2 lg:col-span-2 relative min-w-0">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search incident descriptions, locations, student names..."
            className="w-full min-w-0 max-w-full box-border pl-8 sm:pl-9 pr-3.5 py-1.5 sm:py-2 glass-input text-slate-900 text-xs rounded-lg sm:rounded-xl border-slate-200 focus:border-[#1E2A78]"
          />
          <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category Filter */}
        <div className="min-w-0">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-700 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
          >
            <option value="ALL">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div className="min-w-0">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full min-w-0 max-w-full truncate box-border px-2.5 sm:px-3 py-1.5 sm:py-2 glass-input text-slate-700 text-xs cursor-pointer rounded-lg sm:rounded-xl border-slate-200"
          >
            <option value="ALL">All Statuses</option>
            <option value="Submitted">Submitted / Reported</option>
            <option value="In Progress">In Progress / Acknowledged</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      {/* Reports Table */}
      <div className="glass-card overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/50 text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-4 font-semibold">Incident Details</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Location</th>
                <th className="py-3.5 px-4 font-semibold">Priority</th>
                <th className="py-3.5 px-4 font-semibold">Cluster Association</th>
                <th className="py-3.5 px-4 font-semibold">Status & Action</th>
                <th className="py-3.5 px-4 font-semibold">Filed Date</th>
                <th className="py-3.5 px-4 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {filteredReports.map((report) => {
                const cluster = (clusters || []).find(c => c.id === report.cluster_id);
                const isUpdating = updatingId === (report.id || report._id);

                return (
                  <tr key={report.id || report._id} className="hover:bg-white/70 transition-colors">
                    
                    {/* Report Description & Reporter */}
                    <td className="py-4 px-4 max-w-xs">
                      <div className="font-semibold text-sm text-slate-900 line-clamp-2">
                        {report.title || report.description}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{report.user_name || 'Student Reporter'}</span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="text-xs font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                        {report.category}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-4 px-4 whitespace-nowrap text-slate-700 font-medium">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{report.location}</span>
                      </div>
                    </td>

                    {/* Priority Score */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <PriorityBadge score={report.priority_score || 80} size="sm" />
                    </td>

                    {/* Cluster Association */}
                    <td className="py-4 px-4">
                      {cluster ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <Layers className="w-3.5 h-3.5 text-[#1E2A78] shrink-0" />
                          <span className="text-[#1E2A78] font-semibold truncate max-w-[160px]" title={cluster.title}>
                            {cluster.title}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          Single / Unclustered
                        </span>
                      )}
                    </td>

                    {/* Status Select */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <select
                        value={report.status}
                        onChange={(e) => handleStatusChange(report.id || report._id, e.target.value)}
                        disabled={isUpdating}
                        className={`text-xs font-semibold rounded-full px-3 py-1 border transition-all cursor-pointer ${
                          report.status === 'Resolved'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                            : report.status === 'In Progress' || report.status === 'Acknowledged'
                            ? 'bg-amber-50 text-amber-700 border-amber-300'
                            : 'bg-rose-50 text-rose-700 border-rose-300'
                        }`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>

                    {/* Created Date */}
                    <td className="py-4 px-4 whitespace-nowrap text-slate-500 text-[11px]">
                      {new Date(report.createdAt || report.created_at || Date.now()).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </td>

                    {/* Link */}
                    <td className="py-4 px-4 text-right">
                      <Link
                        to={`/student/report/${report.id || report._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-slate-500 hover:text-[#1E2A78] hover:bg-slate-100 text-xs font-medium transition-colors"
                      >
                        <span>View</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </td>

                  </tr>
                );
              })}

              {filteredReports.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No reports match your current filter criteria in {staffDept}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
