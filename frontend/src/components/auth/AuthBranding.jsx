import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  CheckCircle2,
  Users,
  Wrench,
  Sparkles,
  Building
} from 'lucide-react';

export default function AuthBranding() {
  return (
    <div className="relative h-full min-h-[620px] flex flex-col justify-between p-8 sm:p-10 lg:p-12 overflow-hidden text-white select-none">
      
      {/* High-Resolution Collegiate Stock Photography Background */}
      <img
        src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80"
        alt="University Campus Architecture"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />

      {/* Frosted Midnight Glass Gradient Vignette Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-slate-900/50 backdrop-blur-[2px]" />

      {/* Header Section */}
      <div className="relative z-10 space-y-4 text-left">
        
        {/* Institutional Badge */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold text-white shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Chennai Institute of Technology</span>
          <span className="text-white/40">•</span>
          <span>WorkFolio</span>
        </div>

        <div className="space-y-2">
          <Link 
            to="/" 
            className="flex items-center space-x-3 group cursor-pointer w-fit" 
            title="WorkFolio Home"
          >
            <img src="/logo.png" alt="WorkFolio" className="h-8 w-auto object-contain drop-shadow-sm group-hover:scale-105 transition-transform" />
            <span className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight group-hover:text-blue-200 transition-colors">
              WorkFolio
            </span>
          </Link>

          <h1 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-white/95">
            Campus Infrastructure Intelligence
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
            A transparent platform connecting students, department technicians, and campus leads to resolve infrastructure problems faster.
          </p>
        </div>
      </div>

      {/* Center Frosted Glass Community Testimonial & Metrics */}
      <div className="relative z-10 my-6 space-y-4 text-left max-w-sm">
        
        {/* Floating Testimonial Card */}
        <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-lg space-y-2.5">
          <div className="flex items-center space-x-1 text-amber-300 text-xs">
            <span>★★★★★</span>
            <span className="text-white/80 text-[11px] font-semibold ml-1.5">Official CIT System</span>
          </div>
          <p className="text-xs text-white/90 leading-relaxed italic">
            "Report campus problems in under 30 seconds. No lost paperwork, no ignored complaints — every ticket is publicly tracked to resolution."
          </p>
          <div className="flex items-center space-x-2.5 pt-1 border-t border-white/10">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
              alt="Student Reporter"
              className="w-6 h-6 rounded-full border border-white/50 object-cover"
            />
            <div className="text-[11px] leading-tight">
              <span className="font-semibold text-white block">Student Representative</span>
              <span className="text-slate-300 text-[10px]">Department of Computer Science & Engineering</span>
            </div>
          </div>
        </div>

        {/* 3 Supported Institutional Portals */}
        <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
          <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
            <span className="font-bold text-white block">Students</span>
            <span className="text-[10px] text-slate-300 block">Photo & GPS</span>
          </div>
          <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
            <span className="font-bold text-white block">Staff</span>
            <span className="text-[10px] text-slate-300 block">Field Triage</span>
          </div>
          <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/15">
            <span className="font-bold text-white block">Admin</span>
            <span className="text-[10px] text-slate-300 block">SLA & Heatmap</span>
          </div>
        </div>

      </div>

      {/* Footer Credentials & Status */}
      <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-slate-300">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>System Status: <strong className="text-white">Active (8 Zones)</strong></span>
        </div>
        <div className="text-[11px] text-slate-400">
          CIT Chennai v1.0
        </div>
      </div>

    </div>
  );
}
