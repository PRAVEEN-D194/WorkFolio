import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Timeline from '../../components/Timeline';
import PriorityBadge from '../../components/PriorityBadge';
import { Filter, AlertCircle, CheckCircle2, Clock, Layers } from 'lucide-react';

export default function MyReports() {
  const { reports, clusters } = useApp();
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const myReports = reports || [];

  const filteredReports = myReports.filter(r => {
    if (statusFilter === 'ALL') return true;
    return (r.status || '').toLowerCase() === statusFilter.toLowerCase();
  });

  const selectedReport = selectedReportId 
    ? filteredReports.find(r => r.id === selectedReportId) || filteredReports[0]
    : filteredReports[0];

  const matchedCluster = selectedReport?.cluster_id 
    ? clusters.find(c => c.id === selectedReport.cluster_id) 
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full badge-ice text-xs font-semibold shadow-2xs">
            <span>Campus Incident Tracking</span>
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
            Reported Campus Issues
          </h1>
          <p className="text-slate-500 text-sm">
            Track real-time status progression, AI resolution notes, and unified recurring cluster linkages.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 glass-panel rounded-full text-xs font-medium self-start sm:self-auto">
          {['ALL', 'Reported', 'In Progress', 'Resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-white/95 text-[#1E2A78] shadow-xs font-semibold backdrop-blur-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st === 'ALL' ? `All (${myReports.length})` : st}
            </button>
          ))}
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="text-center py-16 glass-card space-y-3">
          <p className="text-sm text-slate-500 font-medium">No reports found matching this filter.</p>
          <button
            onClick={() => setStatusFilter('ALL')}
            className="text-xs font-semibold text-[#1E2A78] hover:underline"
          >
            Show all reports →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          
          {/* Left: Reports List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Campus Incidents ({filteredReports.length})
            </div>
            
            <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
              {filteredReports.map((report) => {
                const isSelected = selectedReport?.id === report.id;
                const cluster = clusters.find(c => c.id === report.cluster_id);

                return (
                  <div
                    key={report.id}
                    onClick={() => setSelectedReportId(report.id)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white/95 border-[#1E2A78] ring-2 ring-[#1E2A78]/15 shadow-sm backdrop-blur-md'
                        : 'glass-card hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full badge-ice">
                        {report.category}
                      </span>
                      <span className="text-[11px] text-slate-500 font-medium">
                        {new Date(report.created_at || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h3 className="font-heading text-base font-bold text-[#0F172A] line-clamp-2 leading-snug">
                      {report.description}
                    </h3>

                    <div className="mt-3 flex items-center justify-between text-xs pt-2.5 border-t border-slate-100">
                      <span className="text-slate-500 font-medium">{report.location}</span>
                      <span className={`font-semibold ${
                        report.status === 'Resolved' ? 'text-emerald-600' :
                        report.status === 'In Progress' ? 'text-amber-600' : 'text-slate-700'
                      }`}>
                        ● {report.status}
                      </span>
                    </div>

                    {cluster && (
                      <div className="mt-2.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-200 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#1E2A78] flex-shrink-0" />
                        <span className="truncate">
                          Clustered: <strong className="text-[#1E2A78]">{cluster.title}</strong>
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Selected Report Detail & Lifecycle Timeline (7 cols) */}
          <div className="lg:col-span-7">
            {selectedReport ? (
              <div className="glass-card p-6 sm:p-8 space-y-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full uppercase tracking-wider">
                        {selectedReport.category}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        ID: #{selectedReport.id}
                      </span>
                    </div>
                    <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
                      {selectedReport.description}
                    </h2>
                  </div>

                  <div>
                    <PriorityBadge score={selectedReport.priority_score || 85} size="md" />
                  </div>
                </div>

                {/* Staged Lifecycle Timeline */}
                <div className="bg-white/50 backdrop-blur-md p-6 rounded-2xl border border-white/80">
                  <div className="font-heading text-base font-bold text-[#0F172A] mb-3">
                    Resolution Lifecycle
                  </div>
                  <Timeline
                    currentStatus={selectedReport.status}
                    createdAt={selectedReport.created_at}
                  />
                </div>

                {/* AI Insights & Department Routing Card */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="bg-white/60 backdrop-blur-md p-4 rounded-xl border border-white/80 space-y-1 shadow-2xs">
                    <span className="text-slate-500 block text-[11px]">Assigned Department</span>
                    <strong className="text-[#0F172A] text-base font-heading font-bold">{selectedReport.department_id}</strong>
                    <span className="text-[11px] text-slate-500 block pt-1">Automated infrastructure dispatch</span>
                  </div>

                  <div className="bg-white/60 backdrop-blur-md p-4 rounded-xl border border-white/80 space-y-1 shadow-2xs">
                    <span className="text-slate-500 block text-[11px]">Location Node</span>
                    <strong className="text-[#0F172A] text-base font-heading font-bold">{selectedReport.location}</strong>
                    <span className="text-[11px] text-slate-500 block pt-1">Physical campus coordinate</span>
                  </div>
                </div>

                {/* AI Synthesized Summary */}
                {selectedReport.ai_summary && (
                  <div className="p-5 rounded-2xl bg-blue-50/40 backdrop-blur-md border border-blue-100/60 space-y-1.5">
                    <span className="text-xs font-bold text-[#1E2A78] uppercase tracking-wider block">
                      AI Incident Interpretation Summary
                    </span>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {selectedReport.ai_summary}
                    </p>
                  </div>
                )}

                {/* Linked Recurring Cluster */}
                {matchedCluster && (
                  <div className="p-5 rounded-2xl border border-indigo-200/60 bg-indigo-50/40 backdrop-blur-md space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#1E2A78] uppercase tracking-wider">
                        Unified Recurring Cluster
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white text-[#1E2A78] border border-indigo-200">
                        {matchedCluster.report_count} Reports Unified
                      </span>
                    </div>
                    <div className="font-heading text-lg font-bold text-[#0F172A]">
                      {matchedCluster.title}
                    </div>
                    <p className="text-xs text-slate-600">
                      {matchedCluster.operational_notes || 'Engineers actively addressing infrastructure node failure.'}
                    </p>
                  </div>
                )}

              </div>
            ) : (
              <div className="glass-card p-12 text-center text-slate-500 text-sm">
                Select an incident from the list to view its complete resolution status.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
