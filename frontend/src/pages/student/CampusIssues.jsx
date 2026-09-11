import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ClusterAPI } from '../../services/api';
import PriorityBadge from '../../components/PriorityBadge';
import { ThumbsUp, MapPin, Building, Layers, Sparkles, Check } from 'lucide-react';

const getCategoryThumbnail = (category = '') => {
  const cat = (category || '').toLowerCase();
  if (cat.includes('wifi') || cat.includes('wi-fi') || cat.includes('net') || cat.includes('it')) {
    return 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('water') || cat.includes('plumb') || cat.includes('washroom') || cat.includes('restroom')) {
    return 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80';
  }
  if (cat.includes('electric') || cat.includes('power') || cat.includes('circuit') || cat.includes('light')) {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80';
  }
  return 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80';
};

export default function CampusIssues() {
  const { clusters, refreshData, notify, currentUser } = useApp();
  const [locallyLiked, setLocallyLiked] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  // Dynamically load freshest MongoDB state every time Campus Hotspots mounts / refreshes
  useEffect(() => {
    refreshData();
  }, []);


  const handleLike = async (clusterId) => {
    if (submittingId || locallyLiked[clusterId]) return;

    setSubmittingId(clusterId);
    try {
      const response = await ClusterAPI.upvoteCluster(clusterId);
      setLocallyLiked(prev => ({ ...prev, [clusterId]: true }));
      await refreshData();
      notify('Like recorded! Institutional priority score recalculated.', 'success');
    } catch (err) {
      if (err.response?.data?.alreadyLiked) {
        setLocallyLiked(prev => ({ ...prev, [clusterId]: true }));
        notify('You have already liked this report.', 'warning');
      } else {
        notify(err.response?.data?.message || 'Failed to record like.', 'error');
      }
    } finally {
      setSubmittingId(null);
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
          Recurring infrastructure issues clustered automatically by semantic AI. Students can like hotspots to escalate institutional priority score (maximum 1 like per report).
        </p>
      </div>

      {/* Cluster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
        {(clusters || []).map((cluster) => {
          const isLiked = Boolean(cluster.isLikedByCurrentUser ?? cluster.hasLiked ?? locallyLiked[cluster.id]);
          const likeCount = cluster.likeCount ?? cluster.impact_votes ?? 1;
          const isSubmitting = submittingId === cluster.id;


          return (
            <div
              key={cluster.id}
              className="glass-card overflow-hidden flex flex-col justify-between hover:-translate-y-1 transition-all text-left group shadow-sm hover:shadow-md"
            >
              {/* Photo Header */}
              <div className="h-40 relative overflow-hidden">
                <img
                  src={cluster.image || (Array.isArray(cluster.images) && cluster.images.length > 0 ? (typeof cluster.images[0] === 'string' ? cluster.images[0] : cluster.images[0]?.url) : null) || cluster.image_url || getCategoryThumbnail(cluster.category)}
                  alt=""
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = getCategoryThumbnail(cluster.category);
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className="text-xs font-bold text-white bg-black/40 backdrop-blur-md border border-white/20 px-3 py-0.5 rounded-full uppercase tracking-wider">
                    {cluster.category}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3 text-white text-xs font-semibold">
                  📍 {cluster.location}
                </div>
                <div className="absolute top-3 right-3">
                  <PriorityBadge
                    score={cluster.priority_score || 85}
                    breakdown={cluster.priorityBreakdown}
                    size="sm"
                  />
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-3.5 flex-1 flex flex-col justify-between">
                <div className="space-y-2">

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

                {/* Action Section: Like Count and Like / Liked Button */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Likes: <strong className="text-slate-900 font-bold">{likeCount}</strong>
                  </span>


                  {isLiked ? (
                    <button
                      type="button"
                      disabled={true}
                      className="px-4 py-2 text-xs font-bold rounded-full bg-[#1E2A78] text-white border border-[#1E2A78] flex items-center space-x-1.5 shadow-2xs cursor-default transition-all"
                      title="You have already liked this report"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Liked</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleLike(cluster.id)}
                      className="px-4 py-2 text-xs font-semibold rounded-full bg-white border border-slate-200 hover:border-[#1E2A78] hover:bg-[#1E2A78] hover:text-white flex items-center space-x-1.5 transition-all shadow-2xs text-[#1E2A78] cursor-pointer disabled:opacity-50"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Liking...' : 'Like'}</span>
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}

