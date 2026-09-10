import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Building2, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="footer-glass mt-12 sm:mt-16 pt-8 pb-6 relative z-20 text-slate-600 transition-all text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Main Content Row */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
          
          {/* Brand & Institutional Identity */}
          <div className="space-y-3 max-w-sm">
            <div className="flex items-center space-x-3">
              <Link to="/" className="flex items-center space-x-2.5 group cursor-pointer" title="WorkFolio Home">
                <img
                  src="/logo.png"
                  alt="WorkFolio Logo"
                  className="h-6 w-auto object-contain transition-transform group-hover:scale-105"
                />
                <span className="font-heading font-extrabold text-lg text-slate-900 tracking-tight group-hover:text-[#1E2A78] transition-colors">
                  WorkFolio
                </span>
              </Link>
              <span className="text-slate-300">|</span>
              <span className="text-xs font-semibold text-slate-600">
                CIT Chennai
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Autonomous campus infrastructure intelligence and transparent problem resolution for Chennai Institute of Technology.
            </p>

            {/* Live Operational Status */}
            <div className="inline-flex items-center space-x-2 text-xs text-slate-600">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-[11px] text-slate-700">8 Campus Zones Active</span>
              <span className="text-slate-300">•</span>
              <span className="text-[11px] text-slate-500">AI Vector Clustering Active</span>
            </div>
          </div>

          {/* Clean Portal Navigation Links */}
          <div className="grid grid-cols-3 gap-6 sm:gap-10 text-xs">
            {/* Student Column */}
            <div className="space-y-2.5">
              <span className="font-heading font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                Student
              </span>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <Link to="/student" className="hover:text-[#1E2A78] transition-colors">
                    Report Issue
                  </Link>
                </li>
                <li>
                  <Link to="/student/my-reports" className="hover:text-[#1E2A78] transition-colors">
                    My Reports
                  </Link>
                </li>
                <li>
                  <Link to="/student/issues" className="hover:text-[#1E2A78] transition-colors">
                    Campus Hotspots
                  </Link>
                </li>
              </ul>
            </div>

            {/* Staff Column */}
            <div className="space-y-2.5">
              <span className="font-heading font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                Staff & Ops
              </span>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <Link to="/staff" className="hover:text-[#1E2A78] transition-colors">
                    Dispatch Console
                  </Link>
                </li>
                <li>
                  <Link to="/staff/issues" className="hover:text-[#1E2A78] transition-colors">
                    Assigned Tickets
                  </Link>
                </li>
                <li>
                  <Link to="/staff/reports" className="hover:text-[#1E2A78] transition-colors">
                    SLA Reports
                  </Link>
                </li>
              </ul>
            </div>

            {/* Admin Column */}
            <div className="space-y-2.5">
              <span className="font-heading font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
                Command
              </span>
              <ul className="space-y-2 text-slate-500">
                <li>
                  <Link to="/admin" className="hover:text-[#1E2A78] transition-colors">
                    Command Center
                  </Link>
                </li>
                <li>
                  <Link to="/admin/clusters" className="hover:text-[#1E2A78] transition-colors">
                    Clusters
                  </Link>
                </li>
                <li>
                  <Link to="/admin/map" className="hover:text-[#1E2A78] transition-colors">
                    Campus Map
                  </Link>
                </li>
                <li>
                  <Link to="/admin/analytics" className="hover:text-[#1E2A78] transition-colors">
                    Analytics
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Facilities Desk Contact */}
          <div className="space-y-2 text-xs text-slate-500 lg:text-right max-w-xs">
            <span className="font-heading font-bold text-slate-900 uppercase tracking-wider text-[11px] block">
              Facilities Desk
            </span>
            <p className="text-[11px] leading-relaxed">
              Sarathy Nagar, Kundrathur, Chennai - 600069
            </p>
            <p className="text-[11px]">
              Helpline: <strong className="text-slate-800">+91 (044) 7111 9111</strong>
            </p>
            <p className="text-[11px]">
              Email: <a href="mailto:facilities@citchennai.net" className="text-[#1E2A78] hover:underline">facilities@citchennai.net</a>
            </p>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Back-to-Top */}
        <div className="pt-4 border-t border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <p>
            © {new Date().getFullYear()} Chennai Institute of Technology. All rights reserved.
          </p>

          <div className="flex items-center space-x-4">
            <span className="text-slate-400">
              WorkFolio v2.4
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center space-x-1 text-slate-600 hover:text-[#1E2A78] font-semibold transition-colors cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
