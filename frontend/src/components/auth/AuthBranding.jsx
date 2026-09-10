import React from 'react';
import { 
  MapPin, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  Activity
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
    <div className="relative h-full flex flex-col justify-between p-8 sm:p-12 lg:p-14 bg-[#E8F9FF]/20 dark:bg-white/[0.02] overflow-hidden">
      
      {/* Decorative Subtle Ambient Glow */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#C4D9FF]/20 dark:bg-[#C5BAFF]/10 blur-3xl pointer-events-none" />

      {/* Header Section */}
      <div className="relative z-10 space-y-5">
        
        {/* Institutional Badge */}
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/80 dark:bg-white/5 border border-[#C4D9FF] text-xs font-sans text-[#232C97] dark:text-[#C4D9FF] shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-signal-low animate-pulse"></span>
          <span>Solution Sailors</span>
          <span className="text-[#C4D9FF]">•</span>
          <span>WorkFolio Platform</span>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center space-x-3">
            <img src="/logo.png" alt="WorkFolio" className="h-8 w-auto object-contain" />
            <span className="font-heading font-extrabold text-2xl text-[#0F172A] tracking-tight">
              WorkFolio
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            Campus Problem Intelligence
          </h1>

          <p className="typography-card-desc text-[#5C677D] dark:text-[#8E9EBE] font-sans max-w-md pt-1">
            Report campus problems. Track their progress. Build a better campus through transparent intelligence.
          </p>
        </div>
      </div>

      {/* Center Architecture & Multi-Signal Cards */}
      <div className="relative z-10 my-8 space-y-3 max-w-md">
        <div className="text-xs font-sans uppercase tracking-wider text-ink-muted font-semibold">
          Platform Architecture
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {capabilities.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="group flex items-start space-x-3 p-3 rounded-xl bg-white/80 dark:bg-white/5 border border-border/80 hover:border-[#232C97]/40 dark:hover:border-[#C4D9FF]/40 transition-all shadow-2xs"
              >
                <div className="p-2 rounded-lg bg-[#E8F9FF] text-[#232C97] dark:bg-white/10 dark:text-white group-hover:bg-[#232C97] group-hover:text-white transition-colors flex-shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-xs font-serif font-bold text-ink group-hover:text-[#232C97] dark:group-hover:text-[#C4D9FF] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-[11px] font-sans text-ink-muted leading-normal">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Credentials & Status */}
      <div className="relative z-10 pt-5 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-sans text-ink-muted">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-signal-low"></span>
          <span>System Status: <strong className="text-ink">Operational</strong></span>
        </div>
        <div className="text-[11px]">
          Lead: Praveen D • CPI v1.0
        </div>
      </div>

    </div>
  );
}
