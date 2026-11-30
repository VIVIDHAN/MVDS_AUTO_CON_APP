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

          {/* Right Column: Proprietor Card with Deena Photo (Pure White Background) */}
          <div className="lg:col-span-5">
            <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-5 sm:p-6 shadow-xl space-y-4">
              <div className="flex items-center gap-4">
                {/* Deena's Photo on pure white background container */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-white border border-zinc-700 overflow-hidden shrink-0 shadow-md flex items-center justify-center">
                  <img
                    src="./deena_white_bg.png"
                    alt="M.V. Deena - Mani Auto Consulting"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-amber-400 uppercase tracking-wider font-semibold">
                    Proprietor &bull; Direct Dealer Desk
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    M.V. Deena
                  </h3>
                  <p className="text-zinc-400 text-xs">
                    Mani Auto Consulting &bull; Paiyur Showroom
                  </p>
                  <div className="pt-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    <span className="text-[11px] font-mono text-zinc-300">Available for Inspections</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-zinc-950/80 border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
                &ldquo;Every vehicle on this catalog is physically parked at our Paiyur facility on NH 44. Feel free to visit, inspect original RC documents, and test drive with your mechanic.&rdquo;
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <a
                  href="tel:+917868882003"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs font-semibold border border-zinc-700 transition"
                >
                  <span>Call M.V. Deena</span>
                </a>
                <a
                  href="https://wa.me/917868882003?text=Hello%20M.V.%20Deena,%20I%20am%20inquiring%20about%20vehicles%20available%20at%20Mani%20Auto%20Consulting."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition"
                >
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
