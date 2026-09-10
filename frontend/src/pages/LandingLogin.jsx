import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ShieldCheck, User, ArrowRight, LogIn, UserPlus } from 'lucide-react';

export default function LandingLogin() {
  const { setCurrentRole } = useApp();
  const navigate = useNavigate();

  const handleSelectRole = (role) => {
    setCurrentRole(role);
    if (role === 'Student') {
      navigate('/student');
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fadeIn">
      
      {/* Hero Header */}
      <div className="max-w-3xl mx-auto text-center space-y-4 pt-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-input bg-surface border border-border text-xs font-mono text-accent">
          <span className="w-2 h-2 rounded-full bg-signal-high"></span>
          <span>Team Solution Sailors</span>
          <span>•</span>
          <span>Campus Problem Intelligence</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-heading font-bold text-ink tracking-tight leading-tight">
          Turning Fragmented Complaints Into <span className="text-accent underline decoration-accent/30 underline-offset-4">Unified Issue Intelligence</span>
        </h1>

        <p className="text-sm sm:text-base text-ink-muted leading-relaxed font-sans max-w-2xl mx-auto">
          Autonomous multi-signal recurrence detection with deterministic priority scoring, fixed infrastructure routing, and institutional memory.
        </p>

        {/* Dedicated Auth CTA Banner */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/login"
            className="px-4 py-2 rounded-input bg-accent text-white text-xs font-medium hover:bg-accent/90 transition-all flex items-center gap-1.5 shadow-xs"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In to Your Account</span>
          </Link>
          <Link
            to="/signup"
            className="px-4 py-2 rounded-input bg-surface border border-border text-ink hover:border-accent hover:text-accent text-xs font-medium transition-all flex items-center gap-1.5 shadow-xs"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Create New Account</span>
          </Link>
        </div>
      </div>

      {/* Role Selection Entry Portals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto w-full my-8">
        
        {/* Student Portal Card */}
        <div
          onClick={() => handleSelectRole('Student')}
          className="bg-surface border border-border rounded-panel p-8 space-y-5 cursor-pointer hover:border-accent transition-all shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-input bg-accent/10 text-accent flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-ink-muted">Student Access</span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-heading font-bold text-ink group-hover:text-accent transition-colors">
              Student Reporter Portal
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Report campus infrastructure issues, observe AI incident read-back interpretations, and track real-time resolution lifecycles.
            </p>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-medium text-accent">
            <span>Enter as Student (Praveen D)</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Admin Command Center Card */}
        <div
          onClick={() => handleSelectRole('Admin')}
          className="bg-surface border border-border rounded-panel p-8 space-y-5 cursor-pointer hover:border-accent transition-all shadow-xs hover:shadow-md group"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-input bg-accent/10 text-accent flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xs font-mono text-signal-high font-semibold">Admin Access</span>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-heading font-bold text-ink group-hover:text-accent transition-colors">
              Infrastructure Command Center
            </h2>
            <p className="text-xs text-ink-muted leading-relaxed">
              Live priority queues, pgvector similarity clusters, GIS campus heatmap, department workload SLAs, and manual AI overrides.
            </p>
          </div>

          <div className="pt-3 border-t border-border flex items-center justify-between text-xs font-medium text-accent">
            <span>Enter as Lead Admin</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* Team Footer Banner */}
      <div className="pt-8 border-t border-border text-center text-xs font-mono text-ink-muted space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <span><strong>Lead:</strong> Praveen D</span>
          <span>•</span>
          <span><strong>Members:</strong> V Sanjith, Litheshwaramoorthi S, Farhan Sohail J</span>
        </div>
        <div>
          Built with React, Tailwind CSS, Node.js, Express, PostgreSQL / Supabase, pgvector, Gemini Flash & OpenAI Embeddings.
        </div>
      </div>

    </div>
  );
}
