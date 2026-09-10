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
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
  Wifi,
  Wrench,
  Zap,
  Building2,
  Check,
  ChevronRight,
  Flame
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
    } else if (role === 'Staff') {
      await login({ email: 'murugesan.staff@citchennai.net', password: 'password', rememberMe: true });
      await refreshData();
      navigate('/staff');
    } else {
      await login({ email: 'praveen.admin@citchennai.net', password: 'password', rememberMe: true });
      await refreshData();
      navigate('/admin');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-16 sm:space-y-24 animate-fadeIn">
      
      {/* 1. Split-Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-2 sm:pt-6">
        
        {/* Left Column: Authentic Human Copy & Primary Actions */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-7 text-left">
          
          {/* Institutional Trust Badge */}
          <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full badge-ice text-xs font-semibold shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Official Campus Infrastructure Platform</span>
            <span className="text-blue-300">•</span>
            <span>Chennai Institute of Technology</span>
          </div>

          {/* Hero Heading */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0F172A] tracking-tight leading-[1.12]">
            A smarter, faster way to resolve{' '}
            <span className="text-[#1E2A78] relative inline-block">
              campus problems.
              <svg className="absolute -bottom-1.5 left-0 w-full text-blue-300 h-2" viewBox="0 0 100 10" preserveAspectRatio="none">
                <path d="M0 5 Q 50 12, 100 5" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          {/* Human, Relatable Subtitle */}
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl">
            Report infrastructure issues in seconds. From C-Block Wi-Fi drops to hostel maintenance, 
            WorkFolio combines duplicate reports, prioritizes repairs, and keeps you updated every step of the way.
          </p>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => handleSelectRole('Student')}
              className="typography-btn-primary px-7 py-3.5 rounded-full flex items-center gap-2.5 shadow-sm hover:shadow-md transition-all cursor-pointer text-sm font-semibold"
            >
              <span>Report an Issue (Student)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => handleSelectRole('Admin')}
              className="typography-btn-secondary px-7 py-3.5 rounded-full flex items-center gap-2 shadow-2xs hover:shadow-xs transition-all cursor-pointer text-sm font-semibold"
            >
              <ShieldCheck className="w-4 h-4 text-[#1E2A78]" />
              <span>Enter Command Center</span>
            </button>
          </div>

          {/* Active Community Proof */}
          <div className="flex items-center space-x-3 pt-2">
            <div className="flex -space-x-2">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                alt="Student avatar"
                className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-2xs"
              />
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80"
                alt="Student avatar"
                className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-2xs"
              />
              <img
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80"
                alt="Student avatar"
                className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-2xs"
              />
              <img
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80"
                alt="Student avatar"
                className="w-8 h-8 rounded-full border-2 border-white object-cover shadow-2xs"
              />
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Over <strong className="text-slate-800 font-bold">1,200+ students & staff</strong> actively reporting across 8 campus blocks
            </p>
          </div>

        </div>

        {/* Right Column: Hero Visual Spotlight Card with Real Campus Photography */}
        <div className="lg:col-span-5 relative">
          <div className="glass-card p-3 sm:p-4 relative overflow-hidden shadow-lg group">
            
            {/* Real Campus Architecture Photography */}
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-2xl">
              <img
                src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1000&q=80"
                alt="Modern University Campus Building"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                loading="eager"
              />
              {/* Subtle Gradient Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-slate-900/10 to-transparent" />
            </div>

            {/* Floating Live Status Badge: Resolved Incident */}
            <div className="absolute top-6 left-6 right-auto p-3 rounded-2xl glass-card backdrop-blur-xl border border-white/95 shadow-md flex items-center space-x-3 animate-fadeIn">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-left text-xs">
                <p className="font-bold text-slate-900 leading-tight">C-Block Wi-Fi Hub Upgraded</p>
                <p className="text-[11px] text-slate-500 mt-0.5">Resolved in 42 mins • IT Dispatch</p>
              </div>
            </div>

            {/* Floating Live Status Badge: Active Recurring Triage */}
            <div className="absolute bottom-6 right-6 left-auto p-3 rounded-2xl glass-card backdrop-blur-xl border border-white/95 shadow-md flex items-center space-x-3 animate-fadeIn">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                <Flame className="w-4 h-4" />
              </div>
              <div className="text-left text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-slate-900">Priority Score: 88/100</span>
                  <span className="px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">Urgent</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">3 Reports Merged • Hostel B Water</p>
              </div>
            </div>

            {/* Live Campus Sensor Indicator */}
            <div className="absolute bottom-6 left-6 hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Live Campus Feed</span>
            </div>

          </div>
        </div>

      </section>

      {/* 2. Live Campus Infrastructure Metric Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="glass-kpi p-5 sm:p-6 text-left space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Active Zones</span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A]">8 Blocks</div>
          <span className="text-xs text-slate-500 block">Academic blocks, hostels & labs</span>
        </div>

        <div className="glass-kpi p-5 sm:p-6 text-left space-y-1">
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">Avg SLA Resolution</span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-emerald-600">4.2 hrs</div>
          <span className="text-xs text-slate-500 block">From report to verified fix</span>
        </div>

        <div className="glass-kpi p-5 sm:p-6 text-left space-y-1">
          <span className="text-xs font-bold text-[#1E2A78] uppercase tracking-wider block">Duplicate Reduction</span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-[#1E2A78]">91%</div>
          <span className="text-xs text-slate-500 block">Automated semantic clustering</span>
        </div>

        <div className="glass-kpi p-5 sm:p-6 text-left space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Transparency</span>
          <div className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A]">100%</div>
          <span className="text-xs text-slate-500 block">Public status & repair proof</span>
        </div>
      </section>

      {/* 3. Photographic Interactive Role Portals */}
      <section className="space-y-8">
        
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold px-3 py-1 rounded-full badge-ice uppercase tracking-wider inline-block">
            Choose Your Experience
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            Select Your Campus Portal
          </h2>
          <p className="text-slate-500 text-sm">
            Instant institutional entry for students reporting issues and facility administrators orchestrating repairs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto w-full">
          
          {/* Student Portal Card with Real Student Life Imagery */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectRole('Student')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectRole('Student');
            }}
            className="glass-card overflow-hidden flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all text-left focus:outline-none focus:ring-2 focus:ring-[#1E2A78]/30 shadow-md hover:shadow-xl"
            aria-label="Enter Student Reporter Portal"
          >
            {/* Card Photographic Header */}
            <div className="h-44 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800&q=80"
                alt="College students collaborating on campus"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
              
              <div className="absolute top-3 left-3">
                <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-ice uppercase tracking-wider shadow-sm">
                  Student Portal
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 sm:p-6 space-y-4 -mt-5 relative z-10 bg-white/85 backdrop-blur-sm rounded-t-2xl flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&h=80&q=80"
                    alt="Student avatar"
                    className="w-8 h-8 rounded-full border border-blue-200 object-cover shadow-2xs"
                  />
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0F172A] group-hover:text-[#1E2A78] transition-colors">
                      Student Reporter
                    </h3>
                    <p className="text-[11px] text-slate-500">Praveen M. • IV Year CSE</p>
                  </div>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Log campus issues in 30s with photo evidence and auto-geolocation. Track live AI readback and verified fixes.
                </p>
              </div>

              {/* Feature Highlights */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-700">
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Photo upload & GPS geotagging</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Real-time recurrence check</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Public resolution tracking</span>
                </div>
              </div>

              {/* Button CTA */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1E2A78]">
                <span>Enter as Student</span>
                <div className="w-7 h-7 rounded-full bg-blue-50 group-hover:bg-[#1E2A78] group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </div>

          {/* Staff & Facility Operations Card with Real Engineering Imagery */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectRole('Staff')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectRole('Staff');
            }}
            className="glass-card overflow-hidden flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all text-left focus:outline-none focus:ring-2 focus:ring-[#1E2A78]/30 shadow-md hover:shadow-xl"
            aria-label="Enter Staff and Facility Operations Portal"
          >
            {/* Card Photographic Header */}
            <div className="h-44 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80"
                alt="Campus facility and hardware operations"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
              
              <div className="absolute top-3 left-3">
                <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-emerald uppercase tracking-wider shadow-sm">
                  Facility Ops
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 sm:p-6 space-y-4 -mt-5 relative z-10 bg-white/85 backdrop-blur-sm rounded-t-2xl flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&h=80&q=80"
                    alt="Staff technician avatar"
                    className="w-8 h-8 rounded-full border border-emerald-200 object-cover shadow-2xs"
                  />
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0F172A] group-hover:text-[#1E2A78] transition-colors">
                      Staff & Field Ops
                    </h3>
                    <p className="text-[11px] text-slate-500">Murugesan K. • Maintenance Lead</p>
                  </div>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  Dedicated console for electricians, plumbers, and IT crews. Accept tickets, update lifecycle states, and upload fix proof.
                </p>
              </div>

              {/* Feature Highlights */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-700">
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Department ticket queue</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>One-click lifecycle transitions</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Technician SLA benchmark</span>
                </div>
              </div>

              {/* Button CTA */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1E2A78]">
                <span>Enter as Staff</span>
                <div className="w-7 h-7 rounded-full bg-blue-50 group-hover:bg-[#1E2A78] group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </div>

          {/* Admin Command Center Card with Real Campus Leadership Imagery */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => handleSelectRole('Admin')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleSelectRole('Admin');
            }}
            className="glass-card overflow-hidden flex flex-col justify-between cursor-pointer group hover:-translate-y-1.5 transition-all text-left focus:outline-none focus:ring-2 focus:ring-[#1E2A78]/30 shadow-md hover:shadow-xl"
            aria-label="Enter Infrastructure Command Center"
          >
            {/* Card Photographic Header */}
            <div className="h-44 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80"
                alt="Campus architecture and administration"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent" />
              
              <div className="absolute top-3 left-3">
                <span className="text-[11px] font-bold px-3 py-1 rounded-full badge-lavender uppercase tracking-wider shadow-sm">
                  Lead Admin
                </span>
              </div>
            </div>

            {/* Card Content */}
            <div className="p-5 sm:p-6 space-y-4 -mt-5 relative z-10 bg-white/85 backdrop-blur-sm rounded-t-2xl flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2.5">
                  <img
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&h=80&q=80"
                    alt="Admin director avatar"
                    className="w-8 h-8 rounded-full border border-indigo-200 object-cover shadow-2xs"
                  />
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0F172A] group-hover:text-[#1E2A78] transition-colors">
                      Command Center
                    </h3>
                    <p className="text-[11px] text-slate-500">Dr. K. Praveen • Operations Lead</p>
                  </div>
                </div>
                <p className="text-slate-600 text-xs leading-relaxed">
                  High-level institutional surveillance. Monitor GIS hotspot maps, automated deduplication clusters, and department response SLAs.
                </p>
              </div>

              {/* Feature Highlights */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100 text-[11px] text-slate-700">
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-[#1E2A78] shrink-0" />
                  <span>pgvector semantic clustering</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-[#1E2A78] shrink-0" />
                  <span>Deterministic priority scoring</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Check className="w-3.5 h-3.5 text-[#1E2A78] shrink-0" />
                  <span>GIS interactive heatmaps</span>
                </div>
              </div>

              {/* Button CTA */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#1E2A78]">
                <span>Enter as Lead Admin</span>
                <div className="w-7 h-7 rounded-full bg-blue-50 group-hover:bg-[#1E2A78] group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 4. "How WorkFolio Works" (4-Step Problem-to-Resolution Journey) */}
      <section className="space-y-10">
        
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-bold px-3 py-1 rounded-full badge-ice uppercase tracking-wider inline-block">
            Simple & Transparent
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#0F172A] tracking-tight">
            How It Works: From Report to Resolution
          </h2>
          <p className="text-slate-500 text-sm">
            Eliminating bureaucratic black holes with transparent campus problem tracking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Step 1 */}
          <div className="glass-card p-6 space-y-3 text-left relative group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1E2A78] border border-blue-100 flex items-center justify-center font-bold text-sm shadow-2xs">
              <MapPin className="w-5 h-5 text-[#1E2A78]" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Step 01</span>
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">
              1. Snap & Geotag
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Take a photo, select your campus block (or auto-detect with GPS), and submit the issue in under 30 seconds.
            </p>
          </div>

          {/* Step 2 */}
          <div className="glass-card p-6 space-y-3 text-left relative group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1E2A78] border border-blue-100 flex items-center justify-center font-bold text-sm shadow-2xs">
              <Cpu className="w-5 h-5 text-[#1E2A78]" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Step 02</span>
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">
              2. AI Deduplication
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Semantic embeddings recognize similar complaints and bundle them into unified tickets so staff aren't spammed.
            </p>
          </div>

          {/* Step 3 */}
          <div className="glass-card p-6 space-y-3 text-left relative group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1E2A78] border border-blue-100 flex items-center justify-center font-bold text-sm shadow-2xs">
              <Layers className="w-5 h-5 text-[#1E2A78]" />
            </div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Step 03</span>
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">
              3. Priority Dispatch
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Deterministic priority formula ranks urgency based on severity and student votes, assigning it to the right department.
            </p>
          </div>

          {/* Step 4 */}
          <div className="glass-card p-6 space-y-3 text-left relative group">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center font-bold text-sm shadow-2xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Step 04</span>
            <h3 className="font-heading text-lg font-bold text-[#0F172A]">
              4. Verified Resolution
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Technicians post status notes and resolution confirmation. Students receive updates on their personal timeline.
            </p>
          </div>

        </div>

      </section>

      {/* 5. Campus Department Coverage Strip */}
      <section className="glass-card p-6 sm:p-8 text-center space-y-4">
        <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Integrated Campus Departments & Infrastructure Units
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2 shadow-2xs">
            <Wifi className="w-3.5 h-3.5 text-[#1E2A78]" />
            <span>IT & Wi-Fi Networks</span>
          </div>

          <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2 shadow-2xs">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Electrical & Power Panels</span>
          </div>

          <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2 shadow-2xs">
            <Wrench className="w-3.5 h-3.5 text-blue-500" />
            <span>Plumbing & Water Regulators</span>
          </div>

          <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2 shadow-2xs">
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Hostel Administration</span>
          </div>

          <div className="px-4 py-2 rounded-full bg-white/80 border border-slate-200 text-xs font-medium text-slate-800 flex items-center gap-2 shadow-2xs">
            <Activity className="w-3.5 h-3.5 text-rose-500" />
            <span>Academic Labs & Hardware</span>
          </div>
        </div>
      </section>

    </div>
  );
}
