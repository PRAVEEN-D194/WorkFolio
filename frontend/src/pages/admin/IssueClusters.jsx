import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClusterAPI, ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { Layers, GitMerge, Split, History, MapPin, Building, ShieldAlert } from 'lucide-react';

export default function IssueClusters() {
  const { clusters, reports, refreshData, notify } = useApp();
  const [selectedClusterId, setSelectedClusterId] = useState(clusters[0]?.id || null);
  
  // Merge Modal state
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [targetMergeId, setTargetMergeId] = useState('');
  const [isMerging, setIsMerging] = useState(false);

  const activeCluster = selectedClusterId
    ? clusters.find(c => c.id === selectedClusterId)
    : clusters[0];

  const attachedReports = activeCluster
    ? reports.filter(r => r.cluster_id === activeCluster.id)
    : [];

  const handleSplitReport = async (reportId) => {
    try {
      await ReportAPI.splitReport(reportId, { adminName: 'Praveen D (Lead Admin)' });
      await refreshData();
      notify('Report split successfully into an independent ticket.', 'success');
    } catch (err) {
      notify('Failed to split report.', 'error');
    }
  };

  const handleMergeSubmit = async (e) => {
    e.preventDefault();
    if (!targetMergeId || targetMergeId === activeCluster.id) {
      notify('Please select a valid different target cluster.', 'error');
      return;
    }

    try {
      setIsMerging(true);
      await ClusterAPI.mergeClusters(activeCluster.id, {
        targetClusterId: targetMergeId,
        adminName: 'Praveen D (Lead Admin)'
      });
      setIsMergeModalOpen(false);
      setSelectedClusterId(targetMergeId);
      await refreshData();
      notify('Clusters successfully merged together.', 'success');
    } catch (err) {
      notify('Merge failed.', 'error');
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            Campus Issue Memory & Recurring Clusters
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Autonomous multi-signal grouping with complete operational memory log and manual admin override controls.
          </p>
        </div>

        {activeCluster && (
          <button
            type="button"
            onClick={() => setIsMergeModalOpen(true)}
            className="px-3.5 py-2 text-xs font-medium bg-surface border border-border rounded-input hover:bg-black/5 dark:hover:bg-white/5 text-ink flex items-center gap-1.5 self-start sm:self-auto"
          >
            <GitMerge className="w-4 h-4 text-accent" />
            <span>Merge This Cluster</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Clusters List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-mono font-semibold text-ink-muted uppercase">
            Active Memory Clusters ({clusters.length})
          </div>

          <div className="space-y-2.5">
            {clusters.map((cluster) => {
              const isSelected = activeCluster?.id === cluster.id;
              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedClusterId(cluster.id)}
                  className={`p-4 rounded-panel border transition-all cursor-pointer bg-surface ${
                    isSelected
                      ? 'border-accent ring-1 ring-accent/30 shadow-xs'
                      : 'border-border hover:border-ink-muted/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-xs font-mono font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-input">
                      {cluster.category}
                    </span>
                    <PriorityBadge score={cluster.priority_score || 85} size="sm" />
                  </div>

                  <h3 className="font-heading font-bold text-sm text-ink">
                    {cluster.title}
                  </h3>

                  <div className="mt-2.5 flex items-center justify-between text-xs font-mono text-ink-muted pt-2 border-t border-border">
                    <span>{cluster.location}</span>
                    <span className="font-bold text-accent">{cluster.report_count} reports</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Cluster Memory Detail & Admin Split Controls (8 cols) */}
        <div className="lg:col-span-8">
          {activeCluster ? (
            <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-6 shadow-xs">
              
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                      {activeCluster.category}
                    </span>
                    <span className="text-xs font-mono text-ink-muted">
                      Cluster Node: {activeCluster.id}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-heading font-bold text-ink mt-2">
                    {activeCluster.title}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono text-ink-muted">Deterministic Priority</div>
                  <div className="text-2xl font-mono font-bold text-signal-high">
                    {activeCluster.priority_score}<span className="text-xs font-normal text-ink-muted">/100</span>
                  </div>
                </div>
              </div>

              {/* Memory Log & Historical Intelligence */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono bg-bg p-4 rounded-panel border border-border">
                <div>
                  <span className="text-ink-muted block text-[10px]">Location Node</span>
                  <strong className="text-ink text-sm">{activeCluster.location}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Assigned Dept</span>
                  <strong className="text-ink text-sm">{activeCluster.department_id}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Historical Incidents</span>
                  <strong className="text-signal-mid text-sm">{activeCluster.previous_incidents_count ?? 3} cycles</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[10px]">Matching Confidence</span>
                  <strong className="text-accent text-sm">{Math.round((activeCluster.matching_confidence || 0.96) * 100)}%</strong>
                </div>
              </div>

              {/* Operational Dispatch Context */}
              {activeCluster.operational_notes && (
                <div className="p-4 bg-bg rounded-panel border border-border space-y-1">
                  <span className="text-xs font-mono font-semibold text-accent block">
                    Infrastructure Memory Context & Dispatch:
                  </span>
                  <p className="text-xs text-ink leading-relaxed">
                    {activeCluster.operational_notes}
                  </p>
                </div>
              )}

              {/* Attached Reports with Manual Split Actions (Section 7 manual override) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink font-heading">
                    Ingested Reports Attached ({attachedReports.length})
                  </span>
                  <span className="text-[11px] font-mono text-ink-muted">
                    Manual AI Override Enabled
                  </span>
                </div>

                <div className="space-y-2">
                  {attachedReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-3.5 bg-bg rounded-panel border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-lg">
                        <div className="font-semibold text-ink">
                          "{rep.description}"
                        </div>
                        <div className="text-[11px] text-ink-muted font-mono flex items-center gap-2">
                          <span>Reporter: {rep.user_name}</span>
                          <span>•</span>
                          <span>{new Date(rep.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="font-semibold text-accent">{rep.status}</span>
                        </div>
                      </div>

                      {/* Manual Split Button */}
                      <button
                        type="button"
                        onClick={() => handleSplitReport(rep.id)}
                        className="px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:text-signal-high bg-surface border border-border rounded-input flex items-center gap-1 self-start sm:self-auto hover:border-signal-high/50 transition-colors"
                        title="Split this report out of this cluster if incorrectly grouped"
                      >
                        <Split className="w-3 h-3" />
                        <span>Split from cluster</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-16 bg-surface rounded-panel border border-border text-ink-muted text-sm font-mono">
              Select a cluster to inspect.
            </div>
          )}
        </div>

      </div>

      {/* Manual Merge Modal */}
      {isMergeModalOpen && activeCluster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fadeIn">
          <div className="bg-surface border border-border rounded-panel w-full max-w-md p-6 space-y-4 shadow-xl">
            <h3 className="font-heading font-bold text-lg text-ink">
              Merge Cluster: "{activeCluster.title}"
            </h3>
            <p className="text-xs text-ink-muted">
              Select an existing target cluster to merge all {attachedReports.length} reports into. This updates deterministic priority and links all histories.
            </p>

            <form onSubmit={handleMergeSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink font-heading block">
                  Target Destination Cluster:
                </label>
                <select
                  value={targetMergeId}
                  onChange={(e) => setTargetMergeId(e.target.value)}
                  className="w-full px-3 py-2 bg-bg text-ink border border-border rounded-input text-xs focus:outline-none focus:ring-1 focus:ring-accent"
                  required
                >
                  <option value="">-- Choose Target Cluster --</option>
                  {clusters.filter(c => c.id !== activeCluster.id).map(c => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.report_count} reports - {c.department_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsMergeModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-ink-muted hover:text-ink bg-surface border border-border rounded-input"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMerging || !targetMergeId}
                  className="px-4 py-1.5 text-xs font-medium text-white bg-accent hover:opacity-90 rounded-input disabled:opacity-50"
                >
                  {isMerging ? 'Merging...' : 'Confirm Cluster Merge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
