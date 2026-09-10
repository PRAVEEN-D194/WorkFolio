import React from 'react';
import { 
  MapPin, 
  Cpu, 
  CheckCircle2, 
  Layers, 
  ShieldCheck, 
  Sparkles, 
  Activity,
  ArrowUpRight
} from 'lucide-react';

export default function AuthBranding() {
  const capabilities = [
    {
      icon: MapPin,
      title: 'Geotagged Incident Pinning',
      desc: 'Pin exact campus locations across academic blocks, labs, and hostels.'
    },
    {
      icon: Cpu,
      title: 'AI Semantic Clustering',
      desc: 'pgvector embeddings aggregate recurring complaints into unified tickets.'
    },
    {
      icon: Layers,
      title: 'Institutional SLA Routing',
      desc: 'Automatic routing to Maintenance, IT, Housekeeping, and Security.'
    },
    {
      icon: ShieldCheck,
      title: 'Deterministic Priority Engine',
      desc: 'Severity, velocity, and impact votes calculate clear resolution urgency.'
    }
  ];

  return (
    <div className="relative h-full flex flex-col justify-between p-8 sm:p-12 lg:p-16 bg-surface/50 border-r border-border backdrop-blur-xs overflow-hidden">
      
      {/* Decorative Subtle Background Grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      {/* Subtle Glow Accent */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-accent/10 blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="relative z-10 space-y-4">
        
        {/* Institutional Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-input bg-surface border border-border text-xs font-mono text-accent shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-signal-low animate-pulse"></span>
          <span>Solution Sailors</span>
          <span className="text-border">•</span>
          <span>WorkFolio Platform</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-input bg-accent text-white flex items-center justify-center font-heading font-bold text-lg shadow-sm">
              CPI
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-ink">
              Campus Problem Intelligence
            </h1>
          </div>

          <p className="text-sm sm:text-base text-ink-muted leading-relaxed max-w-md pt-1">
            Report campus problems. Track their progress. Build a better campus.
          </p>
        </div>
      </div>

      {/* Center Architecture & Multi-Signal Cards */}
      <div className="relative z-10 my-8 sm:my-10 space-y-3 max-w-md">
        <div className="text-[11px] font-mono uppercase tracking-wider text-ink-muted font-semibold">
          Platform Architecture
        </div>

        <div className="grid grid-cols-1 gap-3">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group flex items-start space-x-3.5 p-3.5 rounded-panel bg-surface border border-border/80 hover:border-accent/60 transition-all shadow-2xs hover:shadow-xs"
              >
                <div className="p-2 rounded-input bg-accent/10 text-accent group-hover:bg-accent group-hover:text-white transition-colors flex-shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-xs font-heading font-bold text-ink group-hover:text-accent transition-colors flex items-center gap-1">
                    {item.title}
                  </h2>
                  <p className="text-[11px] text-ink-muted leading-normal">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Credentials & Status */}
      <div className="relative z-10 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-ink-muted">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-signal-low"></span>
          <span>System Status: <strong>Operational</strong></span>
        </div>
        <div className="text-[11px] text-ink-muted">
          Lead: Praveen D • CPI v1.0
        </div>
      </div>

    </div>
  );
}
