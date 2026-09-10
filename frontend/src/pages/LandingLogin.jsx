import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  User,
  ArrowRight,
  LogIn,
  UserPlus,
  Cpu,
  MapPin,
  Layers,
  Activity
} from 'lucide-react';

export default function LandingLogin() {
  const { setCurrentRole, login, refreshData } = useApp();
  const navigate = useNavigate();

  const handleSelectRole = async (role) => {
    setCurrentRole(role);
    if (role === 'Student') {
      await login({ email: 'praveen.student@citchennai.net', password: 'password', rememberMe: true });
      await refreshData();
      navigate('/student');
    } else {
      await login({ email: 'praveen.admin@citchennai.net', password: 'password', rememberMe: true });
      await refreshData();
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-[calc(100vh-6rem)] flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 animate-fadeIn">
      
      {/* Hero Section */}
      <section className="max-w-4xl mx-auto text-center space-y-6 pt-4 sm:pt-8">
        
        {/* Subtle Brand Tag */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full badge-ice text-xs font-semibold shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>Team Solution Sailors</span>
          <span className="text-blue-300">•</span>
          <span>Campus Problem Intelligence</span>
        </div>

        {/* Hero Heading */}
        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
          Turning Fragmented Complaints Into{' '}
          <span className="text-[#1E2A78] underline decoration-blue-200 underline-offset-8">
            Unified Issue Intelligence
          </span>
        </h1>

        {/* Hero Description */}
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          Autonomous multi-signal recurrence detection with deterministic priority scoring, fixed infrastructure routing, and institutional memory.
        </p>

        {/* Dedicated Auth CTA Banner */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/login"
            className="typography-btn-primary px-6 py-3 rounded-full flex items-center gap-2 shadow-xs cursor-pointer text-sm"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In to Your Account</span>
          </Link>

          <Link
            to="/signup"
            className="typography-btn-secondary px-6 py-3 rounded-full flex items-center gap-2 shadow-xs cursor-pointer text-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create New Account</span>
          </Link>
        </div>
      </section>

      {/* Role Selection Entry Portals */}
      <section className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
            Select Your Campus Portal
          </h2>
          <p className="text-slate-500 text-sm">
            Direct institutional entry for students and infrastructure administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto w-full">
          
          {/* Student Portal Card */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectRole('Student')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectRole('Student');
            }}
            className="glass-card p-8 sm:p-10 flex flex-col justify-between space-y-6 cursor-pointer group hover:-translate-y-1 transition-all focus:outline-none focus:ring-2 focus:ring-[#1E2A78]/30"
            aria-label="Enter Student Reporter Portal"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-white/80 text-[#1E2A78] border border-white/90 flex items-center justify-center font-bold shadow-xs backdrop-blur-md">
                  <User className="w-6 h-6 text-[#1E2A78]" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full badge-ice uppercase tracking-wider">
                  Student Access
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-[#0F172A] group-hover:text-[#1E2A78] transition-colors">
                  Student Reporter Portal
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Report campus infrastructure issues, observe real-time AI incident read-back interpretations, and track transparent resolution lifecycles.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#1E2A78]">
              <span>Enter as Student (Praveen D)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </div>

          {/* Admin Command Center Card */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectRole('Admin')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectRole('Admin');
            }}
            className="glass-card p-8 sm:p-10 flex flex-col justify-between space-y-6 cursor-pointer group hover:-translate-y-1 transition-all focus:outline-none focus:ring-2 focus:ring-[#1E2A78]/30"
            aria-label="Enter Infrastructure Command Center"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-[#1E2A78] text-white flex items-center justify-center font-bold shadow-xs">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full badge-lavender uppercase tracking-wider">
                  Admin Access
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="font-heading text-2xl font-bold text-[#0F172A] group-hover:text-[#1E2A78] transition-colors">
                  Infrastructure Command Center
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  Live priority queues, pgvector similarity clusters, GIS campus heatmap, department workload SLAs, and verified administrative AI overrides.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#1E2A78]">
              <span>Enter as Lead Admin</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </div>
          </div>

        </div>
      </section>

      {/* Platform Features Grid */}
      <section className="max-w-5xl mx-auto w-full pt-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#1E2A78] border border-white/90 shadow-2xs backdrop-blur-md flex items-center justify-center">
              <MapPin className="w-4 h-4 text-[#1E2A78]" />
            </div>
            <h4 className="font-heading text-base font-bold text-[#0F172A]">
              Geotagged Pinning
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pin exact campus locations across academic blocks, labs, and hostels.
            </p>
          </div>

          <div className="glass-card p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#1E2A78] border border-white/90 shadow-2xs backdrop-blur-md flex items-center justify-center">
              <Cpu className="w-4 h-4 text-[#1E2A78]" />
            </div>
            <h4 className="font-heading text-base font-bold text-[#0F172A]">
              Semantic Clustering
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Vector embeddings aggregate duplicate complaints into unified tickets.
            </p>
          </div>

          <div className="glass-card p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#1E2A78] border border-white/90 shadow-2xs backdrop-blur-md flex items-center justify-center">
              <Layers className="w-4 h-4 text-[#1E2A78]" />
            </div>
            <h4 className="font-heading text-base font-bold text-[#0F172A]">
              Institutional Routing
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Instant routing to Maintenance, IT, Housekeeping, and Security.
            </p>
          </div>

          <div className="glass-card p-5 space-y-2">
            <div className="w-9 h-9 rounded-xl bg-white/80 text-[#1E2A78] border border-white/90 shadow-2xs backdrop-blur-md flex items-center justify-center">
              <Activity className="w-4 h-4 text-[#1E2A78]" />
            </div>
            <h4 className="font-heading text-base font-bold text-[#0F172A]">
              Deterministic Priority
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Multi-signal formula scoring severity, velocity, and student impact votes.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 pt-6 pb-2 text-center text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
        <div>
          WorkFolio • Campus Problem Intelligence Platform
        </div>
        <div>
          Official System — Chennai Institute of Technology
        </div>
      </footer>

    </div>
  );
}
