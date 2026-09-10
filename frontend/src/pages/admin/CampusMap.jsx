import React from 'react';
import { useApp } from '../../context/AppContext';
import MapView from '../../components/MapView';
import { MapPin, Layers, Radio } from 'lucide-react';

export default function CampusMap() {
  const { clusters, reports } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <Radio className="w-4 h-4 text-signal-high animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-widest text-accent font-semibold">
              Live Geographic Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink mt-1">
            Campus Infrastructure Heatmap
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Geographic positioning of recurring issue hotspots rendered with calibrated signal colors.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="bg-surface px-3 py-2 rounded-panel border border-border">
            Active Hotspots: <strong className="text-ink">{clusters.length} clusters</strong>
          </div>
        </div>
      </div>

      {/* Map Component */}
      <div className="bg-surface border border-border rounded-panel p-4 shadow-xs">
        <MapView clusters={clusters} reports={reports} height="620px" />
      </div>

    </div>
  );
}
