import React from 'react';
import AuthBranding from './AuthBranding';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 lg:p-8 animate-fadeIn">
      <div className="w-full max-w-6xl bg-surface border border-border rounded-panel shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        
        {/* Left Branding Column (Hidden or compact on small screens, 5 cols on lg, 6 cols on xl) */}
        <div className="hidden lg:block lg:col-span-5 xl:col-span-6">
          <AuthBranding />
        </div>

        {/* Right Form Card Column (Full width on mobile, 7 cols on lg, 6 cols on xl) */}
        <div className="lg:col-span-7 xl:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-14 py-10 sm:py-12">
          
          {/* Mobile Header Banner (Visible only on mobile/tablet) */}
          <div className="lg:hidden mb-6 text-center space-y-2">
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-input bg-surface border border-border text-[11px] font-mono text-accent">
              <span className="w-1.5 h-1.5 rounded-full bg-signal-low"></span>
              <span>Campus Problem Intelligence</span>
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
