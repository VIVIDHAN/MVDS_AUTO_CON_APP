import React from 'react';
import { Phone, MapPin } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-800 text-xs py-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-zinc-800">
          <div>
            <div className="font-display font-bold text-base text-white tracking-wider mb-2">
              MANI AUTO <span className="text-amber-400">CONSULTING</span>
            </div>
            <p className="text-zinc-400 text-xs leading-relaxed max-w-sm">
              Paiyur's dedicated showroom for verified pre-owned cars, utility pickups, and farm machinery. Operated by M.V. Deena on the Dharmapuri–Krishnagiri NH 44.
            </p>
          </div>

          <div>
            <h4 className="font-mono text-zinc-300 uppercase tracking-wider text-xs mb-3 font-semibold">Direct Desk</h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-400" />
                <a href="tel:+917868882003" className="hover:text-white transition font-mono">+91 78688 82003 (M.V. Deena)</a>
              </div>
              <div className="flex items-start gap-2 text-zinc-400">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                <span>Paiyur, Dharmapuri – Krishnagiri NH 44, Tamil Nadu</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-mono text-zinc-300 uppercase tracking-wider text-xs mb-3 font-semibold">Cloud Architecture</h4>
            <p className="text-zinc-400 text-xs leading-relaxed">
              Real-time catalog platform engineered on AWS ap-south-1 by <a href="https://lytic.co.in" target="_blank" rel="noopener noreferrer" className="text-zinc-200 hover:text-amber-400 font-semibold underline">LYTIC Technologies</a>.
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500 font-mono">
          <div>
            &copy; {new Date().getFullYear()} Mani Auto Consulting (MVDS). All rights reserved.
          </div>
          <div>
            Subdomain: <strong>mvds.lytic.co.in</strong> &bull; Hosted on Lytic_Server_01
          </div>
        </div>
      </div>
    </footer>
  );
};
