import React from 'react';
import { MapPin, Clock, Phone, MessageCircle, ExternalLink, ShieldCheck, Car, Tractor, Sparkles } from 'lucide-react';

export const ShowroomLocation: React.FC = () => {
  return (
    <section id="location-section" className="py-16 sm:py-24 bg-slate-900 text-white relative overflow-hidden">
      {/* Decorative Gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-amber-400 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Visit Our Physical Showroom</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
            Mani Auto Consulting &bull; Paiyur
          </h2>
          <p className="text-slate-400 text-sm sm:text-base mt-3">
            Located conveniently on the Dharmapuri - Krishnagiri National Highway. Come inspect vehicles in person with full mechanical test drives.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Showroom Details Card */}
          <div className="bg-slate-950/80 backdrop-blur-md p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">Showroom Address</h3>
                <p className="text-slate-300 text-sm mt-1 leading-relaxed">
                  Mani Auto Consulting (MVDS)<br />
                  Dharmapuri - Krishnagiri National Highway (NH 44)<br />
                  Paiyur, Krishnagiri District, Tamil Nadu &bull; 635112
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-400 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">Showroom Hours</h3>
                <p className="text-slate-300 text-sm mt-1">
                  Monday to Sunday: <strong className="text-white">8:00 AM – 9:00 PM</strong><br />
                  Open all 7 days for inspections &amp; test drives.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-wider">Proprietor Contact</h3>
                <p className="text-slate-300 text-sm mt-1">
                  <strong>M.V. Deena</strong> &bull; Direct Dealer Desk<br />
                  Call: <a href="tel:+919442211279" className="text-amber-400 hover:underline font-mono">+91 94422 11279</a>
                </p>
              </div>
            </div>

            {/* Quick Direction CTA Buttons */}
            <div className="pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Paiyur+Dharmapuri+Krishnagiri+Highway+Tamil+Nadu"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition"
              >
                <ExternalLink className="w-4 h-4 text-amber-400" />
                <span>Open in Google Maps</span>
              </a>

              <a
                href="https://wa.me/919442211279?text=Hello%20M.V.%20Deena,%20I%20am%20planning%20to%20visit%20Mani%20Auto%20Consulting%20Paiyur%20showroom.%20Please%20share%20directions."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send WhatsApp for Location</span>
              </a>
            </div>
          </div>

          {/* Interactive Map Visual Mockup */}
          <div className="bg-slate-950 rounded-3xl border border-slate-800 p-6 flex flex-col justify-between h-full space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <Tractor className="w-5 h-5 text-amber-400" />
                Specialist in Pre-Owned Vehicles &amp; Farm Machinery
              </h3>
              <p className="text-slate-400 text-xs leading-relaxed">
                Whether you need a reliable family car (Swift, i20, Santro), a rugged commercial pickup (Bolero Camper, Tipper), or an agricultural workhorse (Sonalika, Massey Ferguson, Balwan), we provide complete ownership documentation on the spot.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Immediate RTO document clearance &amp; name transfer guidance.</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Exchange valuation for your existing car or tractor.</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="w-2 h-2 rounded-full bg-brand-400" />
                <span>Transparent deal pricing with no middleman agent inflation.</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-500/20 text-xs text-amber-300">
              💡 <strong>Buyer Tip:</strong> Call <strong>+91 94422 11279</strong> prior to your arrival to ensure the vehicle is staged and ready for your test drive.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
