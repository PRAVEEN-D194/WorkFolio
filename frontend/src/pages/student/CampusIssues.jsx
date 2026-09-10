import React from 'react';
import { useApp } from '../../context/AppContext';
import { ClusterAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { ThumbsUp, MapPin, Building, Flame, Layers } from 'lucide-react';

export default function CampusIssues() {
  const { clusters, refreshData, notify } = useApp();

  const handleUpvote = async (clusterId) => {
    try {
      const res = await ClusterAPI.upvoteCluster(clusterId);
      await refreshData();
      notify('Impact vote added. Deterministic Priority score updated!', 'success');
    } catch (err) {
      notify('Failed to register vote.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
          Active Campus Issue Clusters
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Recurring infrastructure issues identified across campus. Click "I have this problem too" to register student impact.
        </p>
      </div>

      {/* Cluster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clusters.map((cluster) => {
          return (
            <div
              key={cluster.id}
              className="bg-surface border border-border rounded-panel p-6 flex flex-col justify-between space-y-4 hover:border-ink-muted/40 transition-all shadow-xs"
            >
              <div className="space-y-3">
                
                {/* Category & Status */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                    {cluster.category}
                  </span>
                  <PriorityBadge
                    score={cluster.priority_score || 85}
                    breakdown={cluster.priorityBreakdown}
                    size="sm"
                  />
                </div>

                {/* Title */}
                <h2 className="text-lg font-heading font-bold text-ink tracking-tight">
                  {cluster.title}
                </h2>

                {/* Info Metadata */}
                <div className="space-y-1.5 font-mono text-xs text-ink-muted pt-1">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-ink-muted" />
                    <span>Location: <strong className="text-ink">{cluster.location}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-ink-muted" />
                    <span>Department: <strong className="text-ink">{cluster.department_id}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-ink-muted" />
                    <span>Unified Reports: <strong className="text-accent font-bold">{cluster.report_count}</strong></span>
                  </div>
                </div>

                {/* Notes */}
                {cluster.operational_notes && (
                  <p className="text-xs text-ink-muted bg-bg p-2.5 rounded-input border border-border">
                    {cluster.operational_notes}
                  </p>
                )}

              </div>

              {/* Action Button: "I have this problem too" */}
              <div className="pt-3 border-t border-border flex items-center justify-between">
                <span className="text-[11px] font-mono text-ink-muted">
                  Impact votes: <strong className="text-ink">{cluster.impact_votes || 1}</strong>
                </span>

                <button
                  type="button"
                  onClick={() => handleUpvote(cluster.id)}
                  className="px-3.5 py-1.5 text-xs font-medium bg-bg hover:bg-accent hover:text-white border border-border rounded-input flex items-center space-x-1.5 transition-colors text-ink"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>I have this problem too</span>
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}
