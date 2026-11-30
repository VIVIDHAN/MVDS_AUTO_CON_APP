import React from 'react';
import { ShieldCheck, Phone, MapPin, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 pb-8 border-b border-slate-800">
          {/* Brand Col */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="font-display font-extrabold text-xl text-white tracking-wider">
                MANI <span className="text-amber-400">AUTO</span>
              </span>
              <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30 rounded">
                MVDS
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Mani Auto Consulting — Paiyur’s premier showroom for quality verified pre-owned cars, commercial utility vehicles, and agricultural tractors.
            </p>
          </div>

          {/* Quick Info */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">Direct Contact</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <a href="tel:+919442211279" className="hover:text-amber-400 transition-colors">+91 94422 11279 (M.V. Deena)</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Paiyur, Dharmapuri – Krishnagiri NH, Tamil Nadu &bull; 635112</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>100% Genuine Registration &amp; RTO Verification</span>
              </li>
            </ul>
          </div>

          {/* Technology Attribution */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">Cloud Infrastructure</h4>
            <p className="text-slate-400 text-xs leading-relaxed mb-2">
              Engineered &amp; powered by <strong>LYTIC Technologies</strong> on AWS Enterprise Cloud.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Real-Time Catalog Sync Active</span>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} Mani Auto Consulting (MVDS). All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Designed &amp; Maintained with</span>
            <Heart className="w-3 h-3 text-red-500 fill-red-500" />
            <span>by</span>
            <a 
              href="https://lytic.co.in" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-amber-400 hover:underline font-bold"
            >
              LYTIC Technologies
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
