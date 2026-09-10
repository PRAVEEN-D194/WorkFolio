import React from 'react';
import { Link } from 'react-router-dom';
import AuthBranding from './AuthBranding';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-[calc(100vh-6rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-fadeIn">
      <div className="w-full max-w-6xl glass-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px] shadow-sm">
        
        {/* Left Branding Column */}
        <div className="hidden lg:block lg:col-span-5 xl:col-span-6 border-r border-border">
          <AuthBranding />
        </div>

        {/* Right Form Card Column */}
        <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-14 py-10 sm:py-12 bg-surface/60 backdrop-blur-sm">
          
          {/* Mobile Header Banner */}
          <div className="lg:hidden mb-6 flex flex-col items-center space-y-2">
            <Link to="/" className="flex items-center space-x-2 group">
              <img src="/logo.png" alt="WorkFolio" className="h-7 w-auto object-contain drop-shadow-xs group-hover:scale-105 transition-transform" />
              <span className="font-heading font-extrabold text-xl text-[#0F172A] tracking-tight">WorkFolio</span>
            </Link>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/70 dark:bg-white/5 border border-border text-xs font-sans text-accent">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-low"></span>
              <span>Campus Infrastructure Platform</span>
            </div>
          </div>

          <div className="w-full max-w-md mx-auto">
            {children}
          </div>
        </div>

      </div>
    </div>
  );
}
