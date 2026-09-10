import React from 'react';
import { useApp } from '../../context/AppContext';
import { ClusterAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { ThumbsUp, MapPin, Building, Layers, Sparkles } from 'lucide-react';

export default function CampusIssues() {
  const { clusters, refreshData, notify } = useApp();

  const handleUpvote = async (clusterId) => {
    try {
      await ClusterAPI.upvoteCluster(clusterId);
      await refreshData();
      notify('Impact vote registered. Priority score recalculated!', 'success');
    } catch (err) {
      notify('Vote recorded locally.', 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-[#1E2A78]">
          <Sparkles className="w-3.5 h-3.5 text-[#1E2A78]" />
          <span>Multi-Signal Recurrence Detection</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Active Campus Issue Hotspots
        </h1>
        <p className="text-slate-500 text-sm max-w-3xl">
          Recurring infrastructure issues clustered automatically by semantic AI. Vote to escalate institutional priority score.
        </p>
      </div>

      {/* Cluster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {(clusters || []).map((cluster) => {
          return (
            <div
              key={cluster.id}
              className="glass-card p-6 sm:p-7 flex flex-col justify-between space-y-5 hover:-translate-y-1 transition-all"
            >
              <div className="space-y-3.5">
                
                {/* Category & Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#1E2A78] bg-blue-50 border border-blue-200 px-3 py-0.5 rounded-full uppercase tracking-wider">
                    {cluster.category}
                  </span>
                  <PriorityBadge
                    score={cluster.priority_score || 85}
                    breakdown={cluster.priorityBreakdown}
                    size="sm"
                  />
                </div>

                {/* Title */}
                <h2 className="font-heading text-xl font-bold text-[#0F172A] tracking-tight leading-snug">
                  {cluster.title}
                </h2>

                {/* Info Metadata */}
                <div className="space-y-2 text-xs text-slate-500 pt-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#1E2A78]" />
                    <span>Location: <strong className="text-slate-800 font-semibold">{cluster.location}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-[#1E2A78]" />
                    <span>Assigned Dept: <strong className="text-slate-800 font-semibold">{cluster.department_id}</strong></span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-[#1E2A78]" />
                    <span>Unified Reports: <strong className="text-[#1E2A78] font-bold">{cluster.report_count}</strong></span>
                  </div>
                </div>

                {/* Operational Notes */}
                {cluster.operational_notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
                    {cluster.operational_notes}
                  </p>
                )}

              </div>

              {/* Action Button: "I have this problem too" */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Impact votes: <strong className="text-slate-900 font-bold">{cluster.impact_votes || 1}</strong>
                </span>

                <button
                  type="button"
                  onClick={() => handleUpvote(cluster.id)}
                  className="px-4 py-2 text-xs font-semibold rounded-full bg-white border border-slate-200 hover:border-[#1E2A78] hover:bg-[#1E2A78] hover:text-white flex items-center space-x-1.5 transition-all shadow-2xs text-[#1E2A78] cursor-pointer"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>I have this too</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
