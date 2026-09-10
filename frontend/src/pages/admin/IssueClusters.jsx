import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClusterAPI, ReportAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { GitMerge, Split } from 'lucide-react';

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE6F8] dark:border-white/10 pb-6">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#232C97] dark:text-[#EEF3FF] tracking-tight">
            Campus Issue Memory & Recurring Clusters
          </h1>
          <p className="typography-card-desc text-[#5C677D] dark:text-[#8E9EBE] font-sans">
            Autonomous multi-signal grouping with complete operational memory log and manual admin override controls.
          </p>
        </div>

        {activeCluster && (
          <button
            type="button"
            onClick={() => setIsMergeModalOpen(true)}
            className="typography-btn-secondary px-5 py-2.5 rounded-full text-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer"
          >
            <GitMerge className="w-4 h-4 text-[#232C97] dark:text-[#C4D9FF]" />
            <span>Merge This Cluster</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Clusters List (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-sans font-semibold text-ink-muted uppercase tracking-wider">
            Active Memory Clusters ({clusters.length})
          </div>

          <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
            {clusters.map((cluster) => {
              const isSelected = activeCluster?.id === cluster.id;
              return (
                <div
                  key={cluster.id}
                  onClick={() => setSelectedClusterId(cluster.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white dark:bg-white/10 border-[#232C97] dark:border-[#C4D9FF] ring-2 ring-[#232C97]/15 dark:ring-[#C4D9FF]/25 shadow-sm'
                      : 'glass-card hover:border-[#232C97]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-sans font-semibold text-[#232C97] dark:text-[#C4D9FF] bg-[#E8F9FF] dark:bg-white/10 border border-[#C4D9FF] px-2.5 py-0.5 rounded-full">
                      {cluster.category}
                    </span>
                    <PriorityBadge score={cluster.priority_score || 85} size="sm" />
                  </div>

                  <h3 className="font-serif font-bold text-lg text-ink leading-snug">
                    {cluster.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-xs font-sans text-ink-muted pt-2.5 border-t border-border/70">
                    <span>{cluster.location}</span>
                    <span className="font-bold text-[#232C97] dark:text-[#C4D9FF]">{cluster.report_count} reports</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Cluster Memory Detail & Admin Split Controls (8 cols) */}
        <div className="lg:col-span-8">
          {activeCluster ? (
            <div className="glass-card p-6 sm:p-9 space-y-6">
              
              {/* Top Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DCE6F8] dark:border-white/10">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-sans font-bold text-[#232C97] dark:text-[#C4D9FF] bg-[#E8F9FF] dark:bg-white/10 border border-[#C4D9FF] px-3 py-1 rounded-full uppercase tracking-wider">
                      {activeCluster.category}
                    </span>
                    <span className="text-xs font-sans text-ink-muted">
                      Cluster Node: #{activeCluster.id}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
                    {activeCluster.title}
                  </h2>
                </div>

                <div className="text-right">
                  <div className="text-xs font-sans text-ink-muted">Deterministic Priority</div>
                  <div className="font-serif text-3xl font-bold text-signal-high">
                    {activeCluster.priority_score}<span className="text-sm font-normal text-ink-muted">/100</span>
                  </div>
                </div>
              </div>

              {/* Memory Log & Historical Intelligence */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-sans bg-white/60 dark:bg-white/5 p-4 rounded-xl border border-border">
                <div>
                  <span className="text-ink-muted block text-[11px]">Location Node</span>
                  <strong className="text-ink text-sm font-semibold">{activeCluster.location}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[11px]">Assigned Dept</span>
                  <strong className="text-ink text-sm font-semibold">{activeCluster.department_id}</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[11px]">Historical Incidents</span>
                  <strong className="text-signal-mid text-sm font-semibold">{activeCluster.previous_incidents_count ?? 3} cycles</strong>
                </div>
                <div>
                  <span className="text-ink-muted block text-[11px]">Matching Confidence</span>
                  <strong className="text-[#232C97] dark:text-[#C4D9FF] text-sm font-semibold">{Math.round((activeCluster.matching_confidence || 0.96) * 100)}%</strong>
                </div>
              </div>

              {/* Operational Dispatch Context */}
              {activeCluster.operational_notes && (
                <div className="p-4 bg-[#E8F9FF]/40 dark:bg-white/5 rounded-xl border border-[#C4D9FF]/50 space-y-1">
                  <span className="text-xs font-sans font-semibold text-[#232C97] dark:text-[#C4D9FF] uppercase tracking-wider block">
                    Infrastructure Memory Context & Dispatch:
                  </span>
                  <p className="text-sm text-ink leading-relaxed font-sans">
                    {activeCluster.operational_notes}
                  </p>
                </div>
              )}

              {/* Attached Reports with Manual Split Actions */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-lg font-bold text-ink">
                    Ingested Reports Attached ({attachedReports.length})
                  </span>
                  <span className="text-[11px] font-sans text-ink-muted">
                    Manual AI Override Enabled
                  </span>
                </div>

                <div className="space-y-2.5">
                  {attachedReports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-4 bg-white/70 dark:bg-white/5 rounded-2xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1 max-w-lg">
                        <div className="font-medium text-sm text-ink">
                          "{rep.description}"
                        </div>
                        <div className="text-[11px] text-ink-muted font-sans flex items-center gap-2">
                          <span>Reporter: {rep.user_name}</span>
                          <span>•</span>
                          <span>{new Date(rep.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          <span>•</span>
                          <span className="font-semibold text-[#232C97] dark:text-[#C4D9FF]">{rep.status}</span>
                        </div>
                      </div>

                      {/* Manual Split Button */}
                      <button
                        type="button"
                        onClick={() => handleSplitReport(rep.id)}
                        className="px-3.5 py-1.5 text-xs font-sans font-medium text-ink-muted hover:text-signal-high bg-white/80 dark:bg-white/5 border border-border rounded-full flex items-center gap-1.5 self-start sm:self-auto hover:border-signal-high/50 transition-colors cursor-pointer"
                        title="Split this report out of this cluster if incorrectly grouped"
                      >
                        <Split className="w-3.5 h-3.5" />
                        <span>Split from cluster</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-16 glass-card text-ink-muted text-sm font-sans">
              Select a cluster to inspect.
            </div>
          )}
        </div>

      </div>

      {/* Manual Merge Modal */}
      {isMergeModalOpen && activeCluster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-fadeIn">
          <div className="glass-card w-full max-w-md p-6 sm:p-8 space-y-4 shadow-xl">
            <h3 className="font-serif font-bold text-2xl text-ink">
              Merge Cluster: "{activeCluster.title}"
            </h3>
            <p className="typography-card-desc text-xs text-ink-muted">
              Select an existing target cluster to merge all {attachedReports.length} reports into. This updates deterministic priority and links all histories.
            </p>

            <form onSubmit={handleMergeSubmit} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink font-sans uppercase tracking-wider block">
                  Target Destination Cluster:
                </label>
                <select
                  value={targetMergeId}
                  onChange={(e) => setTargetMergeId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white/80 dark:bg-white/5 text-ink border border-border rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-accent font-sans"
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

              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsMergeModalOpen(false)}
                  className="px-4 py-2 text-xs font-sans text-ink-muted hover:text-ink rounded-full"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMerging || !targetMergeId}
                  className="typography-btn-primary px-5 py-2 rounded-full text-xs disabled:opacity-50"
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
