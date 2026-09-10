import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowRight, X } from 'lucide-react';

export default function HeroDetectionModal({ isOpen, onClose, heroData }) {
  const navigate = useNavigate();
  const { setCurrentRole } = useApp();
  
  const [animStep, setAnimStep] = useState(1);
  const [displayCount, setDisplayCount] = useState(5);
  const [displayPriority, setDisplayPriority] = useState(85);

  useEffect(() => {
    if (!isOpen || !heroData) {
      setAnimStep(1);
      return;
    }

    const prevCount = heroData.previousCount || 5;
    const targetCount = heroData.newCount || 6;
    const targetPriority = heroData.priorityScore || 91;

    setDisplayCount(prevCount);
    setDisplayPriority(85);
    setAnimStep(1);

    const timer1 = setTimeout(() => setAnimStep(2), 600);
    const timer2 = setTimeout(() => setAnimStep(3), 1400);
    const timer3 = setTimeout(() => {
      setAnimStep(4);
      setDisplayCount(targetCount);
      setDisplayPriority(targetPriority);
    }, 2100);
    const timer4 = setTimeout(() => setAnimStep(5), 2600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [isOpen, heroData]);

  if (!isOpen || !heroData) return null;

  const handleGoToAdmin = () => {
    setCurrentRole('Admin');
    onClose();
    navigate('/admin/clusters');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl">
        
        {/* Main Hero Glass Reveal Card */}
        <div className="hero-glass-reveal rounded-3xl p-6 md:p-8 text-ink relative overflow-hidden transition-all duration-500 shadow-2xl">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-border/80">
            <div className="flex items-center space-x-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-signal-high animate-pulse"></span>
              <span className="font-sans font-semibold text-xs uppercase tracking-widest text-[#232C97] dark:text-[#C4D9FF]">
                Recurring Incident Intelligence Engine
              </span>
            </div>
            <button 
              onClick={onClose}
              className="text-ink-muted hover:text-ink p-1 rounded-full cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Animation Showcase Area */}
          <div className="py-6 space-y-6">
            
            {/* Step 1 & 2: Match Detection & Convergence Visualization */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center relative font-sans">
              
              {/* Left: Incoming Student Report */}
              <div 
                className={`p-5 rounded-2xl border transition-all duration-700 bg-white/80 dark:bg-white/5 ${
                  animStep >= 3 ? 'opacity-40 scale-95 translate-x-4' : 'opacity-100 scale-100 border-[#232C97] dark:border-[#C4D9FF]'
                }`}
              >
                <div className="text-[11px] uppercase tracking-wider text-ink-muted mb-1 font-semibold">
                  Incoming Report
                </div>
                <div className="font-medium text-sm text-ink line-clamp-2">
                  "C Block WiFi isn't working again"
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
                  <span className="bg-[#E8F9FF] dark:bg-white/10 border border-[#C4D9FF] px-2 py-0.5 rounded-full text-[#232C97] dark:text-[#C4D9FF] font-semibold">Wi-Fi</span>
                  <span>Block C</span>
                </div>
              </div>

              {/* Center Convergence Arrow Indicator */}
              <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10 w-8 h-8 rounded-full bg-[#232C97] text-white items-center justify-center text-xs shadow-md transition-all duration-500">
                {animStep >= 4 ? '✓' : '→'}
              </div>

              {/* Right: Existing Recurring Issue Cluster */}
              <div 
                className={`p-5 rounded-2xl border bg-white/80 dark:bg-white/5 transition-all duration-700 ${
                  animStep >= 4 
                    ? 'border-[#232C97] dark:border-[#C4D9FF] ring-2 ring-[#232C97]/20 dark:ring-[#C4D9FF]/30 shadow-md scale-105' 
                    : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-ink-muted mb-1 font-semibold">
                  <span>Target Cluster</span>
                  <span className="text-signal-high">IT Dept</span>
                </div>
                <div className="font-serif font-bold text-xl text-ink leading-snug">
                  {heroData.clusterTitle || 'Block C Wi-Fi Outage'}
                </div>
                
                <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-border/70 text-xs font-sans">
                  <span className="text-ink-muted">Related Reports:</span>
                  <span className="font-bold text-[#232C97] dark:text-[#C4D9FF] text-sm transition-all duration-300">
                    {displayCount} reports
                  </span>
                </div>
              </div>

            </div>

            {/* Step 4 & 5: Glass Reveal Content Panel */}
            <div className={`transition-all duration-700 ${animStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              
              <div className="bg-white/70 dark:bg-white/5 border border-border/80 rounded-2xl p-6 space-y-4 shadow-sm">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-border/80">
                  <div>
                    <span className="text-xs font-bold text-signal-high font-sans uppercase tracking-wider block">
                      Recurring Issue Detected
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-0.5">
                      {heroData.clusterTitle || 'Block C Wi-Fi Outage'}
                    </h2>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-ink-muted font-sans">Deterministic Priority</div>
                    <div className="font-serif text-3xl font-bold text-signal-high">
                      {displayPriority}<span className="text-xs text-ink-muted font-normal font-sans">/100</span>
                    </div>
                  </div>
                </div>

                {/* Factors Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-sans text-xs">
                  <div className="bg-white/60 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-ink-muted text-[11px] block">Severity (35%)</span>
                    <span className="font-bold text-ink text-base font-serif">95</span>
                  </div>
                  <div className="bg-white/60 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-ink-muted text-[11px] block">Frequency (25%)</span>
                    <span className="font-bold text-ink text-base font-serif">90</span>
                  </div>
                  <div className="bg-white/60 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-ink-muted text-[11px] block">Impact/Votes (20%)</span>
                    <span className="font-bold text-ink text-base font-serif">88</span>
                  </div>
                  <div className="bg-white/60 dark:bg-white/5 p-3 rounded-xl border border-border">
                    <span className="text-ink-muted text-[11px] block">Age (20%)</span>
                    <span className="font-bold text-ink text-base font-serif">92</span>
                  </div>
                </div>

                {/* Intelligence Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-sans text-ink-muted pt-2">
                  <div className="flex items-center gap-3">
                    <span>Dept: <strong className="text-ink">IT & Infrastructure</strong></span>
                    <span>Building: <strong className="text-ink">{heroData.location || 'Block C'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-accent font-semibold">
                    <span>Confidence:</span>
                    <span>{Math.round((heroData.matchingConfidence || 0.96) * 100)}%</span>
                  </div>
                </div>

                {/* Signal explanation */}
                <div className="text-xs text-ink-muted bg-white/40 dark:bg-white/5 p-3 rounded-xl border border-border/80 font-sans leading-relaxed">
                  ⚡ <strong>Unified Memory:</strong> Attached as Report #6 to existing incident. Priority elevated automatically from frequency surge. IT Department dispatch notified.
                </div>

              </div>
            </div>

          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-5 border-t border-border/80">
            <span className="text-xs font-sans text-ink-muted">
              Report registered in system memory
            </span>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="typography-btn-secondary flex-1 sm:flex-none px-4 py-2 text-xs rounded-full cursor-pointer"
              >
                Dismiss
              </button>
              
              <button
                type="button"
                onClick={handleGoToAdmin}
                className="typography-btn-primary flex-1 sm:flex-none px-6 py-2 text-xs rounded-full flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer"
              >
                <span>Inspect in Command Center</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
