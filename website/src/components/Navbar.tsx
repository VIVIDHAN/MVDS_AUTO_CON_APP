import React, { useState } from 'react';
import { Phone, MessageCircle, MapPin, Menu, X } from 'lucide-react';

interface NavbarProps {
  onScrollToVehicles: () => void;
  onScrollToLocation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onScrollToVehicles, onScrollToLocation }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800/80 text-zinc-100">
      {/* Sub-header status bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 text-[11px] text-zinc-400 py-1.5 px-4 font-mono">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0" />
            <span className="truncate">Paiyur Showroom &bull; NH 44 &bull; Open 8:00 AM – 9:00 PM</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-zinc-400 shrink-0">
            <span>Direct Dealer Desk: <strong>M.V. Deena</strong></span>
            <span>&bull;</span>
            <a href="tel:+917868882003" className="text-zinc-200 hover:text-amber-400 font-bold transition">
              +91 78688 82003
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18">
          {/* Brand Logo & Name */}
          <div 
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-zinc-900 border border-zinc-700/80 flex items-center justify-center font-display font-black text-amber-400 text-base sm:text-lg shadow-sm shrink-0">
              M
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm sm:text-lg tracking-wide text-zinc-100">
                  MANI AUTO <span className="text-amber-400 font-semibold">CONSULTING</span>
                </span>
                <span className="text-[9px] font-mono px-1 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                  MVDS
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-zinc-400 font-sans flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-500/80 shrink-0" />
                Paiyur Showroom &bull; Pre-Owned Stock
              </p>
            </div>
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-5">
            <button 
              onClick={onScrollToVehicles}
              className="text-xs font-semibold text-zinc-300 hover:text-zinc-100 transition-colors"
            >
              Showroom Inventory
            </button>
            <button 
              onClick={onScrollToLocation}
              className="text-xs font-semibold text-zinc-300 hover:text-zinc-100 transition-colors"
            >
              Directions &amp; Location
            </button>
            
            <div className="h-4 w-px bg-zinc-800" />

            <a 
              href="tel:+917868882003"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 text-xs font-mono font-medium border border-zinc-800 transition"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>+91 78688 82003</span>
            </a>

            <a 
              href="https://wa.me/917868882003?text=Hello%20Mani%20Auto%20Consulting,%20I%20am%20inquiring%20about%20vehicles%20available%20at%20your%20Paiyur%20showroom."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition active:scale-95"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Chat</span>
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <a 
              href="tel:+917868882003"
              className="p-2 rounded-lg bg-zinc-900 text-amber-400 border border-zinc-800"
              aria-label="Call Dealer"
            >
              <Phone className="w-4 h-4" />
            </a>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-zinc-900 text-zinc-300 border border-zinc-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-b border-zinc-800 px-4 py-4 space-y-3">
          <button 
            onClick={() => { onScrollToVehicles(); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-lg text-zinc-200 text-sm font-medium hover:bg-zinc-900"
          >
            Showroom Inventory
          </button>
          <button 
            onClick={() => { onScrollToLocation(); setMobileMenuOpen(false); }}
            className="w-full text-left py-2 px-3 rounded-lg text-zinc-200 text-sm font-medium hover:bg-zinc-900"
          >
            Location &amp; Showroom Directions
          </button>
          <div className="pt-2 border-t border-zinc-800 grid grid-cols-2 gap-2">
            <a 
              href="https://wa.me/917868882003"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 bg-emerald-600 rounded-lg text-white font-semibold text-xs"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
            <a 
              href="tel:+917868882003"
              className="flex items-center justify-center gap-2 py-2.5 bg-zinc-900 rounded-lg text-amber-400 font-semibold text-xs border border-zinc-800"
            >
              <Phone className="w-4 h-4" />
              <span>Call Dealer</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
