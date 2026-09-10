import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { Search, Split, FileText } from 'lucide-react';

const STATUS_OPTIONS = ['Submitted', 'Acknowledged', 'In Progress', 'Resolved', 'Rejected'];

export default function RawReports() {
  const { reports, clusters, refreshData, notify } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const reportList = reports || [];

  // Filtered reports
  const filteredReports = reportList.filter((r) => {
    if (statusFilter !== 'ALL' && (r.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
    if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;
    if (departmentFilter !== 'ALL' && r.department_id !== departmentFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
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

  const handleSplit = async (reportId) => {
    try {
      await ReportAPI.splitReport(reportId, { adminName: 'Praveen D (Lead Admin)' });
      await refreshData();
      notify('Report separated from cluster.', 'success');
    } catch (err) {
      notify('Failed to split report.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-[#1E2A78]">
            <FileText className="w-3.5 h-3.5 text-[#1E2A78]" />
            <span>Master Incident Registry</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Raw Incident Reports Registry
          </h1>
          <p className="text-slate-500 text-sm">
            Complete database of campus incident submissions with status controls and cluster overrides.
          </p>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-slate-900 font-bold">{filteredReports.length}</strong> of {reportList.length} reports
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 glass-card text-xs">
        
        {/* Search Input */}
        <div className="lg:col-span-2 relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search descriptions, buildings, or student names..."
            className="w-full pl-9 pr-3.5 py-2 glass-input text-slate-900 text-xs"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 glass-input text-slate-800 text-xs cursor-pointer"
        >
          <option value="ALL">All Categories</option>
          <option value="Wi-Fi">Wi-Fi</option>
          <option value="Network">Network</option>
          <option value="Electrical">Electrical</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Sanitation">Sanitation</option>
          <option value="HVAC">HVAC</option>
        </select>

        {/* Department Filter */}
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3 py-2 glass-input text-slate-800 text-xs cursor-pointer"
        >
          <option value="ALL">All Departments</option>
          <option value="IT">IT</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Housekeeping">Housekeeping</option>
          <option value="Hostel Administration">Hostel Admin</option>
          <option value="Security / Administration">Security</option>
        </select>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 glass-input text-slate-800 text-xs cursor-pointer"
        >
          <option value="ALL">All Statuses</option>
          {STATUS_OPTIONS.map(st => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>

      </div>

      {/* Raw Reports Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs glass-table">
            <thead className="text-[11px] uppercase tracking-wider text-slate-600">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Report</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold">Location</th>
                <th className="py-3.5 px-4 font-semibold">Priority</th>
                <th className="py-3.5 px-4 font-semibold">Cluster Association</th>
                <th className="py-3.5 px-4 font-semibold">Department</th>
                <th className="py-3.5 px-4 font-semibold">Status & Action</th>
                <th className="py-3.5 px-4 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/80">
              {filteredReports.map((report) => {
                const cluster = clusters.find(c => c.id === report.cluster_id);

                return (
                  <tr key={report.id} className="hover:bg-white/70 transition-colors">
                    
                    {/* Report Description & Reporter */}
                    <td className="py-4 px-4 max-w-xs">
                      <div className="font-semibold text-sm text-slate-900 line-clamp-2">
                        {report.description}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        By: {report.user_name}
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
                      {report.location}
                    </td>

                    {/* Priority Score */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <PriorityBadge score={report.priority_score || 85} size="sm" />
                    </td>

                    {/* Cluster & Split override */}
                    <td className="py-4 px-4">
                      {cluster ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#1E2A78] font-semibold truncate max-w-[150px]" title={cluster.title}>
                            {cluster.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSplit(report.id)}
                            title="Split from cluster"
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-full hover:bg-rose-50 cursor-pointer transition-colors"
                          >
                            <Split className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">
                          Single / Unclustered
                        </span>
                      )}
                    </td>

                    {/* Department */}
                    <td className="py-4 px-4 text-xs text-slate-700 whitespace-nowrap font-medium">
                      {report.department_id}
                    </td>

                    {/* Status Dropdown */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <select
                        value={report.status}
                        disabled={updatingId === (report._id || report.id)}
                        onChange={(e) => handleStatusChange(report._id || report.id, e.target.value)}
                        className={`text-xs font-semibold rounded-full px-3 py-1 border border-slate-200 bg-white focus:outline-none cursor-pointer shadow-2xs transition-all ${
                          report.status === 'Resolved' ? 'text-emerald-700 bg-emerald-50 border-emerald-300' :
                          report.status === 'In Progress' ? 'text-amber-700 bg-amber-50 border-amber-300' :
                          report.status === 'Acknowledged' ? 'text-blue-700 bg-blue-50 border-blue-300' :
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
                    <td className="py-4 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(report.created_at || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
