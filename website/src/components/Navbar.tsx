import React, { useState } from 'react';
import { Phone, MessageCircle, MapPin, Menu, X, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  onScrollToVehicles: () => void;
  onScrollToLocation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onScrollToVehicles, onScrollToLocation }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-amber-600 via-brand-600 to-amber-700 text-white text-xs py-1.5 px-4 text-center font-medium flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-amber-200" />
        <span>Direct Dealership Showroom &bull; 100% Clear Documents &bull; Paiyur, Dharmapuri NH</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 p-0.5 shadow-lg shadow-amber-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center text-amber-400 font-display font-black text-xl sm:text-2xl tracking-tighter">
                M
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-lg sm:text-2xl tracking-wider text-white">
                  MANI <span className="text-amber-400">AUTO</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-400/10 text-amber-300 border border-amber-400/30 rounded">
                  MVDS
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                Paiyur, Dharmapuri – Krishnagiri NH
              </p>
            </div>
          </div>

          {/* Desktop Nav Actions */}
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={onScrollToVehicles}
              className="text-sm font-semibold text-slate-300 hover:text-amber-400 transition-colors"
            >
              Browse Stock
            </button>
            <button 
              onClick={onScrollToLocation}
              className="text-sm font-semibold text-slate-300 hover:text-amber-400 transition-colors"
            >
              Visit Showroom
            </button>
            
            <a 
              href="tel:+919442211279"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>+91 94422 11279</span>
            </a>

            <a 
              href="https://wa.me/919442211279?text=Hello%20Mani%20Auto%20Consulting,%20I%20am%20inquiring%20about%20vehicles%20available%20at%20your%20Paiyur%20showroom."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Chat</span>
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <a 
              href="tel:+919442211279"
              className="p-2 rounded-lg bg-slate-800 text-amber-400"
              aria-label="Call Dealer"
            >
              <Phone className="w-5 h-5" />
            </a>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-fade-in">
          <button 
            onClick={() => { onScrollToVehicles(); setMobileMenuOpen(false); }}
            className="w-full text-left py-2.5 px-3 rounded-lg text-slate-200 font-semibold hover:bg-slate-900"
          >
            🚗 Browse Available Vehicles
          </button>
          <button 
            onClick={() => { onScrollToLocation(); setMobileMenuOpen(false); }}
            className="w-full text-left py-2.5 px-3 rounded-lg text-slate-200 font-semibold hover:bg-slate-900"
          >
            📍 Showroom Location & Map
          </button>
          <div className="pt-2 border-t border-slate-800 flex flex-col gap-2">
            <a 
              href="https://wa.me/919442211279"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 bg-emerald-600 rounded-lg text-white font-bold text-sm shadow-md"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Connect on WhatsApp</span>
            </a>
            <a 
              href="tel:+919442211279"
              className="flex items-center justify-center gap-2 py-3 bg-slate-800 rounded-lg text-slate-200 font-semibold text-sm border border-slate-700"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Call +91 94422 11279 (M.V. Deena)</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
