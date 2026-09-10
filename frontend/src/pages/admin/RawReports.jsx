import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { Search, Filter, Split, Edit3, CheckCircle, RefreshCw } from 'lucide-react';

const STATUS_OPTIONS = ['Reported', 'Acknowledged', 'In Progress', 'Resolved'];

export default function RawReports() {
  const { reports, clusters, refreshData, notify } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');

  // Filtered reports
  const filteredReports = reports.filter((r) => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;
    if (departmentFilter !== 'ALL' && r.department_id !== departmentFilter) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const matchDesc = r.description.toLowerCase().includes(q);
      const matchLoc = r.location.toLowerCase().includes(q);
      const matchUser = (r.user_name || '').toLowerCase().includes(q);
      if (!matchDesc && !matchLoc && !matchUser) return false;
    }
    return true;
  });

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      await ReportAPI.updateStatus(reportId, {
        status: newStatus,
        updatedBy: 'Praveen D (Lead Admin)',
        notes: `Admin transitioned status to ${newStatus}`
      });
      await refreshData();
      notify(`Status updated to ${newStatus}.`, 'success');
    } catch (err) {
      notify('Failed to update status.', 'error');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            Raw Incident Reports Registry
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Complete database of all individual campus incident submissions with operational status control and cluster overrides.
          </p>
        </div>

        <div className="text-xs font-mono text-ink-muted">
          Showing <strong className="text-ink">{filteredReports.length}</strong> of {reports.length} reports
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-surface border border-border rounded-panel text-xs font-mono">
        
        {/* Search Input */}
        <div className="lg:col-span-2 relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search descriptions, buildings, or student names..."
            className="w-full pl-8 pr-3 py-2 bg-bg text-ink border border-border rounded-input focus:outline-none focus:ring-1 focus:ring-accent"
          />
          <Search className="w-4 h-4 text-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-bg text-ink border border-border rounded-input focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="ALL">All Categories</option>
          <option value="Wi-Fi">Wi-Fi</option>
          <option value="Network">Network</option>
          <option value="Electrical">Electrical</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Cleanliness">Cleanliness</option>
          <option value="Hostel">Hostel</option>
          <option value="Safety">Safety</option>
        </select>

        {/* Department Filter */}
        <select
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          className="px-3 py-2 bg-bg text-ink border border-border rounded-input focus:outline-none focus:ring-1 focus:ring-accent"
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
          className="px-3 py-2 bg-bg text-ink border border-border rounded-input focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="ALL">All Statuses</option>
          <option value="Reported">Reported</option>
          <option value="Acknowledged">Acknowledged</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>

      </div>

      {/* Raw Reports Table */}
      <div className="bg-surface border border-border rounded-panel overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-bg border-b border-border text-[11px] font-mono uppercase text-ink-muted">
              <tr>
                <th className="py-3 px-4">Report</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Cluster Association</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status & Action</th>
                <th className="py-3 px-4">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredReports.map((report) => {
                const cluster = clusters.find(c => c.id === report.cluster_id);

                return (
                  <tr key={report.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                    
                    {/* Report Description & Reporter */}
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-semibold text-ink line-clamp-2">
                        {report.description}
                      </div>
                      <div className="text-[10px] text-ink-muted font-mono mt-0.5">
                        By: {report.user_name}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-input">
                        {report.category}
                      </span>
                    </td>

                    {/* Location */}
                    <td className="py-3.5 px-4 font-mono whitespace-nowrap text-ink">
                      {report.location}
                    </td>

                    {/* Priority Score */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <PriorityBadge score={report.priority_score || 85} size="sm" />
                    </td>

                    {/* Cluster & Split override */}
                    <td className="py-3.5 px-4">
                      {cluster ? (
                        <div className="flex items-center gap-1.5 font-mono text-[11px]">
                          <span className="text-ink font-semibold truncate max-w-[150px]" title={cluster.title}>
                            {cluster.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSplit(report.id)}
                            title="Split from cluster"
                            className="p-1 text-ink-muted hover:text-signal-high rounded hover:bg-black/5 dark:hover:bg-white/5"
                          >
                            <Split className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] font-mono text-ink-muted italic">
                          Single / Unclustered
                        </span>
                      )}
                    </td>

                    {/* Department */}
                    <td className="py-3.5 px-4 font-mono text-xs text-ink whitespace-nowrap">
                      {report.department_id}
                    </td>

                    {/* Status Dropdown */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <select
                        value={report.status}
                        onChange={(e) => handleStatusChange(report.id, e.target.value)}
                        className={`text-xs font-mono font-medium rounded-input px-2 py-1 border border-border bg-surface focus:outline-none ${
                          report.status === 'Resolved' ? 'text-signal-low' :
                          report.status === 'In Progress' ? 'text-signal-mid' : 'text-ink'
                        }`}
                      >
                        {STATUS_OPTIONS.map(st => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>

                    {/* Created */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                      {new Date(report.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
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
