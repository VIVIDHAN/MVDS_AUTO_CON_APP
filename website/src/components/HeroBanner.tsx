import React from 'react';
import { Search, ShieldCheck, FileCheck, MapPin, ArrowRight } from 'lucide-react';

interface HeroBannerProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  totalAvailable: number;
  onScrollToVehicles: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  searchQuery,
  onSearchChange,
  totalAvailable,
  onScrollToVehicles,
}) => {
  return (
    <section className="bg-zinc-950 text-zinc-100 border-b border-zinc-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Editorial Headline & Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{totalAvailable} Vehicles In-Stock &bull; Paiyur Showroom</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-sans font-extrabold tracking-tight text-white leading-tight">
              Pre-owned cars, utility pickups, and agricultural tractors.
            </h1>

            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed max-w-xl">
              Inspected, verified, and sold directly by <strong>M.V. Deena</strong> at Mani Auto Consulting on the Dharmapuri–Krishnagiri NH. Clear RC documentation, transparent asking quotes, and zero middleman markups.
            </p>

            {/* Precision Search Input */}
            <div className="pt-2 max-w-lg">
              <div className="relative flex items-center bg-zinc-900 border border-zinc-700/80 rounded-xl overflow-hidden focus-within:border-amber-400 transition-colors shadow-sm">
                <div className="pl-3.5 text-zinc-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search by model, brand, or reg number (e.g. Swift, Duke, TN 73)..."
                  className="w-full py-3 pl-3 pr-4 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none font-medium"
                />
                {searchQuery && (
                  <button
                    onClick={() => onSearchChange('')}
                    className="pr-3 text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Grounded Factual Highlights */}
            <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-zinc-400 font-sans">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Original RC Verified</span>
              </div>
              <span className="text-zinc-700">&bull;</span>
              <div className="flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Immediate Name Transfer</span>
              </div>
              <span className="text-zinc-700">&bull;</span>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                <span>Paiyur, NH 44</span>
              </div>
            </div>
          </div>

          {/* Right Column: Featured Dealership Card */}
          <div className="lg:col-span-5">
            <div className="bg-zinc-900/90 rounded-2xl border border-zinc-800 p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
                <span className="font-mono text-amber-400 uppercase tracking-wider font-semibold">
                  Mani Auto Consulting
                </span>
                <span className="font-mono text-zinc-400">ESTD. PAIYUR</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  Direct Showroom Inspection
                </h3>
                <p className="text-zinc-400 text-xs leading-relaxed">
                  Every vehicle listed on this catalog is physically parked at our Paiyur facility. Buyers are encouraged to bring their trusted mechanic for engine and mechanical verification before finalizing.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">Proprietor</div>
                  <div className="text-xs font-bold text-zinc-200 mt-0.5">M.V. Deena</div>
                </div>
                <div className="p-3 rounded-xl bg-zinc-950/80 border border-zinc-800">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase">Location</div>
                  <div className="text-xs font-bold text-zinc-200 mt-0.5">Paiyur, NH 44</div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={onScrollToVehicles}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-900 font-bold text-xs transition active:scale-[0.98]"
                >
                  <span>Browse Current Inventory ({totalAvailable} Units)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
