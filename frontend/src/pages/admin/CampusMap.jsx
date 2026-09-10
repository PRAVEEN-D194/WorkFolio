import React from 'react';
import { useApp } from '../../context/AppContext';
import MapView from '../../components/MapView';
import { Radio } from 'lucide-react';

export default function CampusMap() {
  const { clusters, reports } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE6F8] dark:border-white/10 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <Radio className="w-4 h-4 text-signal-high animate-pulse" />
            <span className="text-xs font-sans uppercase tracking-widest text-[#232C97] dark:text-[#C4D9FF] font-semibold">
              Live Geographic Intelligence
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#232C97] dark:text-[#EEF3FF] mt-1">
            Campus Infrastructure Heatmap
          </h1>
          <p className="typography-card-desc text-[#5C677D] dark:text-[#8E9EBE] font-sans mt-0.5">
            Geographic positioning of recurring issue hotspots rendered with calibrated signal colors.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-sans">
          <div className="glass-card px-4 py-2 rounded-full border border-border">
            Active Hotspots: <strong className="text-ink font-semibold">{clusters.length} clusters</strong>
          </div>
        </div>
      </div>

      {/* Map Component */}
      <div className="glass-card p-4 shadow-sm overflow-hidden">
        <MapView clusters={clusters} reports={reports} height="620px" />
      </div>

    </div>
  );
}
