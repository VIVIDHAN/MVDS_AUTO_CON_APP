import React from 'react';
import { Search, Shield, Award, CheckCircle2, PhoneCall, Sparkles } from 'lucide-react';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalAvailable: number;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  totalAvailable,
}) => {
  return (
    <div className="relative bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden border-b border-slate-800">
      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          {/* Trust Badge Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700 text-amber-300 text-xs font-semibold mb-6 shadow-inner animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Paiyur’s Trusted Pre-Owned Dealership &bull; {totalAvailable} Vehicles In-Stock</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display font-black tracking-tight text-white mb-4 sm:mb-6 leading-tight">
            Find Your Next Vehicle With <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-200 to-amber-500">
              Complete Trust &amp; Verified RC
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base mb-8 max-w-2xl mx-auto font-normal leading-relaxed">
            Quality used cars, commercial pickups, tractors, and two-wheelers inspected and priced for genuine buyers. Direct from proprietor <strong>M.V. Deena</strong> with zero hidden broker surprises.
          </p>

          {/* Live Search Bar */}
          <div className="max-w-xl mx-auto relative mb-10">
            <div className="relative flex items-center shadow-2xl rounded-2xl overflow-hidden border-2 border-slate-700 focus-within:border-amber-400 transition-all bg-slate-950/80 backdrop-blur-md">
              <div className="pl-4 text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Swift, Bolero, Tractor, Duke, or Reg No (e.g. TN29)..."
                className="w-full py-4 pl-3 pr-4 bg-transparent text-white placeholder-slate-400 text-sm sm:text-base outline-none font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="pr-4 text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* 3 Pillar Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-800 text-left">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2.5 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">100% RC Verified</h4>
                <p className="text-[11px] text-slate-400">All original documents checked</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Direct Dealer Quote</h4>
                <p className="text-[11px] text-slate-400">No middlemen commission padding</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
              <div className="p-2.5 rounded-lg bg-brand-500/10 text-brand-400 shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">Ready for Test Drive</h4>
                <p className="text-[11px] text-slate-400">Visit our showroom on NH 44</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
