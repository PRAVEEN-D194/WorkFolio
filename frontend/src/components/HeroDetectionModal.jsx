import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Network, CheckCircle2, ArrowRight, X, Sparkles, Layers } from 'lucide-react';

export default function HeroDetectionModal({ isOpen, onClose, heroData }) {
  const navigate = useNavigate();
  const { setCurrentRole } = useApp();
  
  // Animation state steps: 
  // 1: New card presented -> 2: Cluster match detected -> 3: Visual merge movement -> 4: Count increment & priority recalculation -> 5: Full glass reveal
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

    // Timeline of hero animation sequence:
    const timer1 = setTimeout(() => setAnimStep(2), 600); // Detect match
    const timer2 = setTimeout(() => setAnimStep(3), 1400); // Visual merge movement
    const timer3 = setTimeout(() => {
      setAnimStep(4);
      setDisplayCount(targetCount); // 5 -> 6
      setDisplayPriority(targetPriority); // 85 -> 91
    }, 2100);
    const timer4 = setTimeout(() => setAnimStep(5), 2600); // Full glass reveal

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
        <div className="hero-glass-reveal rounded-panel p-6 md:p-8 text-ink relative overflow-hidden transition-all duration-500">
          
          {/* Subtle Institutional Header Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-border">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-signal-high animate-pulse"></span>
              <span className="font-heading font-bold text-xs uppercase tracking-widest text-accent">
                Recurring Incident Intelligence Engine
              </span>
            </div>
            <button 
              onClick={onClose}
              className="text-ink-muted hover:text-ink p-1 rounded-input"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Animation Showcase Area */}
          <div className="py-6 space-y-6">
            
            {/* Step 1 & 2: Match Detection & Convergence Visualization */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center relative">
              
              {/* Left: Incoming Student Report */}
              <div 
                className={`p-4 rounded-panel border transition-all duration-700 bg-surface ${
                  animStep >= 3 ? 'opacity-40 scale-95 translate-x-4' : 'opacity-100 scale-100 border-accent'
                }`}
              >
                <div className="text-[11px] font-mono text-ink-muted uppercase mb-1">
                  Incoming Report
                </div>
                <div className="font-medium text-xs text-ink line-clamp-2">
                  "C Block WiFi isn't working again"
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10px] font-mono text-ink-muted">
                  <span className="bg-bg px-1.5 py-0.5 rounded border border-border">Wi-Fi</span>
                  <span>Block C</span>
                </div>
              </div>

              {/* Center Convergence Arrow Indicator */}
              <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 z-10 w-8 h-8 rounded-full bg-accent text-white items-center justify-center text-xs shadow-md transition-all duration-500">
                {animStep >= 4 ? '✓' : '→'}
              </div>

              {/* Right: Existing Recurring Issue Cluster */}
              <div 
                className={`p-4 rounded-panel border bg-surface transition-all duration-700 ${
                  animStep >= 4 
                    ? 'border-accent ring-2 ring-accent/30 shadow-md scale-105' 
                    : 'border-border'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted uppercase mb-1">
                  <span>Target Cluster</span>
                  <span className="text-signal-high font-bold">IT Dept</span>
                </div>
                <div className="font-heading font-bold text-sm text-ink">
                  {heroData.clusterTitle || 'Block C Wi-Fi Outage'}
                </div>
                
                <div className="mt-3 flex items-center justify-between pt-2 border-t border-border text-xs font-mono">
                  <span className="text-ink-muted">Related Reports:</span>
                  <span className="font-bold text-accent text-sm transition-all duration-300">
                    {displayCount} reports
                  </span>
                </div>
              </div>

            </div>

            {/* Step 4 & 5: Glass Reveal Content Panel */}
            <div className={`transition-all duration-700 ${animStep >= 4 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              
              <div className="bg-surface/90 border border-border rounded-panel p-5 space-y-4 shadow-sm">
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
                  <div>
                    <span className="text-xs font-bold text-signal-high uppercase tracking-wider block">
                      Recurring Issue Detected
                    </span>
                    <h2 className="text-xl font-heading font-bold text-ink mt-0.5">
                      {heroData.clusterTitle || 'Block C Wi-Fi Outage'}
                    </h2>
                  </div>

                  <div className="text-right">
                    <div className="text-xs text-ink-muted font-mono">Deterministic Priority</div>
                    <div className="text-2xl font-mono font-bold text-signal-high">
                      {displayPriority}<span className="text-xs text-ink-muted font-normal">/100</span>
                    </div>
                  </div>
                </div>

                {/* Factors Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-xs">
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Severity (35%)</span>
                    <span className="font-bold text-ink text-sm">95</span>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Frequency (25%)</span>
                    <span className="font-bold text-ink text-sm">90</span>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Impact/Votes (20%)</span>
                    <span className="font-bold text-ink text-sm">88</span>
                  </div>
                  <div className="bg-bg p-2.5 rounded-input border border-border">
                    <span className="text-ink-muted text-[10px] block">Age (20%)</span>
                    <span className="font-bold text-ink text-sm">92</span>
                  </div>
                </div>

                {/* Intelligence Metadata */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-ink-muted pt-2">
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
                <div className="text-[11px] text-ink-muted bg-bg/80 p-2.5 rounded-input border border-border/80">
                  ⚡ <strong>Unified Memory:</strong> Attached as Report #6 to existing incident. Priority elevated automatically from frequency surge. IT Department dispatch notified.
                </div>

              </div>
            </div>

          </div>

          {/* Action Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-border">
            <span className="text-xs text-ink-muted">
              Report registered in system memory
            </span>

            <div className="flex items-center space-x-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2 text-xs font-medium text-ink bg-surface border border-border rounded-input hover:bg-black/5 dark:hover:bg-white/5"
              >
                Dismiss
              </button>
              
              <button
                type="button"
                onClick={handleGoToAdmin}
                className="flex-1 sm:flex-none px-5 py-2 text-xs font-medium text-white bg-accent hover:opacity-90 rounded-input flex items-center justify-center space-x-1.5 shadow-sm"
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
