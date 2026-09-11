import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import PriorityBadge from '../../components/PriorityBadge';
import { Radio, AlertTriangle, Clock, Layers, ArrowRight } from 'lucide-react';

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

export default function CommandCenter() {
  const { clusters, reports } = useApp();
  const [selectedClusterId, setSelectedClusterId] = useState(null);

  const clusterList = clusters || [];
  const reportList = reports || [];

  // Compute KPI Strip metrics
  const totalOpenIssues = reportList.filter(r => r.status !== 'Resolved').length;
  const highPriorityCount = clusterList.filter(c => (c.priority_score || 0) >= 80).length;
  const avgResolutionTime = '4.2 hrs';
  const recurringClustersCount = clusterList.length;

  const activeCluster = selectedClusterId
    ? clusterList.find(c => c.id === selectedClusterId) || clusterList[0]
    : clusterList[0];

  const clusterAttachedReports = activeCluster
    ? (reportList.filter(r => r.cluster_id === activeCluster.id).length > 0
        ? reportList.filter(r => r.cluster_id === activeCluster.id)
        : (activeCluster.reports || []))
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Control Room Header with Director Persona */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-200 pb-6">
        <div className="flex items-center space-x-4">
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80"
            alt="Dr. K. Praveen Operations Director"
            className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md shrink-0"
          />
          <div className="space-y-1 text-left">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1E2A78]">
                Institutional Command & Surveillance
              </span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Infrastructure Command Center
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Campus operations oversight for <strong className="text-slate-800">Dr. K. Praveen</strong> (Chief Operations Officer).
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <span className="glass-panel px-4 py-2 rounded-full border border-white/80 font-medium shadow-2xs backdrop-blur-md">
            Active Zones: <strong className="text-slate-900">8 Campus Blocks</strong>
          </span>
        </div>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        <div className="glass-kpi p-6 space-y-1">
          <span className="text-xs text-slate-500 block uppercase tracking-wider font-bold">Open Incidents</span>
          <div className="font-heading text-4xl font-extrabold text-slate-900">{totalOpenIssues}</div>
          <span className="text-xs text-slate-400 block pt-1">Across all campus zones</span>
        </div>

        <div className="glass-kpi p-6 space-y-1">
          <span className="text-xs text-rose-600 block uppercase tracking-wider font-bold">High Priority</span>
          <div className="font-heading text-4xl font-extrabold text-rose-600">{highPriorityCount}</div>
          <span className="text-xs text-slate-400 block pt-1">Priority score ≥ 80/100</span>
        </div>

        <div className="glass-kpi p-6 space-y-1">
          <span className="text-xs text-slate-500 block uppercase tracking-wider font-bold">Avg SLA Resolution</span>
          <div className="font-heading text-4xl font-extrabold text-slate-900">{avgResolutionTime}</div>
          <span className="text-xs text-slate-400 block pt-1">Across active departments</span>
        </div>

        <div className="glass-kpi p-6 space-y-1">
          <span className="text-xs text-[#1E2A78] block uppercase tracking-wider font-bold">Active Hotspots</span>
          <div className="font-heading text-4xl font-extrabold text-[#1E2A78]">{recurringClustersCount}</div>
          <span className="text-xs text-slate-400 block pt-1">Multi-report aggregations</span>
        </div>

      </div>

      {/* Main Work Area: Priority Queue (Left) & Active Cluster Breakdown (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Priority Queue (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Priority Queue (Ranked Deterministically)
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {clusterList.length} Active Hotspots
            </span>
          </div>

          <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {clusterList.map((cluster, idx) => {
              const isSelected = activeCluster?.id === cluster.id;

              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedClusterId(cluster.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 text-left ${
                    isSelected
                      ? 'bg-white/95 border-[#1E2A78] ring-2 ring-[#1E2A78]/15 shadow-sm backdrop-blur-md'
                      : 'glass-card hover:border-slate-300'
                  }`}
                >
                  <img
                    src={getCategoryThumbnail(cluster.category)}
                    alt=""
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 mt-0.5 shadow-2xs"
                  />
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="text-xs font-bold text-slate-400">
                          {idx + 1}.
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full badge-ice truncate">
                          {cluster.category}
                        </span>
                      </div>
                      <PriorityBadge score={cluster.priority_score || 85} size="sm" />
                    </div>

                    <h3 className="font-heading font-bold text-sm text-[#0F172A] leading-snug line-clamp-2">
                      {cluster.title}
                    </h3>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
                      <span className="truncate">{cluster.location}</span>
                      <span className="font-bold text-[#1E2A78] shrink-0">{cluster.report_count} reports</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Cluster Deep-Dive & Deterministic Factor Inspection (7 cols) */}
        <div className="lg:col-span-7">
          {activeCluster ? (
            <div className="glass-card p-6 sm:p-8 space-y-6 text-left">
              
              {/* Active Cluster Visual Banner */}
              <div className="h-36 relative overflow-hidden rounded-2xl">
                <img
                  src={getCategoryThumbnail(activeCluster.category)}
                  alt=""
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30">
                      📍 {activeCluster.location}
                    </span>
                    <span className="text-xs text-slate-200">
                      Dept: {activeCluster.department_id}
                    </span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                    Priority Score: {activeCluster.priority_score}/100
                  </span>
                </div>
              </div>

              {/* Cluster Title Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full uppercase tracking-wider">
                      {activeCluster.category}
                    </span>
                    <span className="text-xs text-slate-400">
                      Cluster ID: #{activeCluster.id}
                    </span>
                  </div>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0F172A] mt-1">
                    {activeCluster.title}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-400 font-medium">Calculated Priority</div>
                  <div className="font-heading text-3xl font-extrabold text-rose-600">
                    {activeCluster.priority_score}<span className="text-sm font-normal text-slate-400">/100</span>
                  </div>
                </div>
              </div>

              {/* Deterministic Factor Breakdown Grid */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-600 flex justify-between uppercase tracking-wider">
                  <span>Deterministic Score Breakdown</span>
                  <span className="text-slate-400 font-normal text-[11px]">0.35S + 0.25F + 0.20I + 0.20A</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Severity (35%)</span>
                    <span className="font-bold text-slate-900 text-base font-heading">{activeCluster.priorityBreakdown?.severity ?? 95}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Frequency (25%)</span>
                    <span className="font-bold text-slate-900 text-base font-heading">{activeCluster.priorityBreakdown?.frequency ?? 90}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Impact/Votes (20%)</span>
                    <span className="font-bold text-slate-900 text-base font-heading">{activeCluster.priorityBreakdown?.impact ?? 88}</span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <span className="text-slate-500 text-[11px] block">Age (20%)</span>
                    <span className="font-bold text-slate-900 text-base font-heading">{activeCluster.priorityBreakdown?.age ?? 92}</span>
                  </div>
                </div>
              </div>

              {/* Cluster Core Parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block text-[11px]">Location</span>
                  <strong className="text-slate-900 text-sm font-semibold">{activeCluster.location}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Department</span>
                  <strong className="text-slate-900 text-sm font-semibold">{activeCluster.department_id}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Total Reports</span>
                  <strong className="text-[#1E2A78] text-sm font-bold">{activeCluster.report_count}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Confidence</span>
                  <strong className="text-slate-900 text-sm font-semibold">{Math.round((activeCluster.matching_confidence || 0.96) * 100)}%</strong>
                </div>
              </div>

              {/* Operational Dispatch Notes */}
              {activeCluster.operational_notes && (
                <div className="p-4 bg-blue-50/70 rounded-xl border border-blue-100 space-y-1">
                  <span className="text-xs font-bold text-[#1E2A78] uppercase tracking-wider block">
                    Engineering Dispatch Context:
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {activeCluster.operational_notes}
                  </p>
                </div>
              )}

              {/* Attached Reports List */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-heading text-base font-bold text-[#0F172A]">
                    Attached Incident Reports ({clusterAttachedReports.length})
                  </span>
                  <span className="text-xs text-slate-400">Unified into single cluster</span>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {clusterAttachedReports.map((rep) => (
                    <div key={rep.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
                      <div className="flex items-center space-x-2.5 truncate mr-2">
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=60&h=60&q=80"
                          alt=""
                          className="w-6 h-6 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div className="truncate">
                          <span className="font-semibold text-slate-800">"{rep.description}"</span>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {rep.user_name} • {new Date(rep.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] px-2.5 py-1 rounded-full bg-white border border-slate-200 font-medium text-slate-700 whitespace-nowrap">
                        ● {rep.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-5 border-t border-slate-100">
                <Link
                  to="/admin/map"
                  className="text-xs font-semibold text-[#1E2A78] hover:underline flex items-center gap-1.5"
                >
                  Inspect on Campus Map →
                </Link>

                <Link
                  to="/admin/reports"
                  className="typography-btn-primary px-5 py-2 rounded-full text-xs"
                >
                  View Reports Registry
                </Link>
              </div>

            </div>
          ) : (
            <div className="text-center py-16 glass-card text-slate-500 text-sm">
              Select a cluster from the priority queue to inspect details.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
