import React from 'react';
import { MapPin, Clock, Phone, MessageCircle, ExternalLink, ShieldCheck } from 'lucide-react';

export const ShowroomLocation: React.FC = () => {
  return (
    <section id="location-section" className="py-14 sm:py-20 bg-zinc-950 text-zinc-100 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <div className="text-xs font-mono text-amber-400 uppercase tracking-wider mb-2">
            Showroom Location &bull; Paiyur
          </div>
          <h2 className="text-2xl sm:text-3xl font-sans font-bold text-white tracking-tight">
            Visit Mani Auto Consulting in Person
          </h2>
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            Located right on the Dharmapuri – Krishnagiri National Highway (NH 44). Easy highway access with dedicated parking and open yard for test drives and vehicle inspection.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Showroom Details */}
          <div className="lg:col-span-7 bg-zinc-900 rounded-2xl border border-zinc-800 p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  <span>Showroom Address</span>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  <strong>Mani Auto Consulting (MVDS)</strong><br />
                  Dharmapuri – Krishnagiri NH 44<br />
                  Paiyur, Krishnagiri District<br />
                  Tamil Nadu &bull; 635112
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Business Hours</span>
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">
                  Monday to Sunday: <strong>8:00 AM – 9:00 PM</strong><br />
                  Open all 7 days for test drives &amp; document verifications.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-white border border-zinc-700 overflow-hidden shrink-0 shadow-sm flex items-center justify-center">
                  <img
                    src="./deena_white_bg.png"
                    alt="M.V. Deena"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <div className="text-[11px] font-mono text-zinc-400 uppercase">Direct Contact (Proprietor)</div>
                  <div className="text-sm font-bold text-white mt-0.5">M.V. Deena: +91 78688 82003</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Paiyur+Dharmapuri+Krishnagiri+Highway+Tamil+Nadu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold border border-zinc-700 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>Google Maps</span>
                </a>

                <a
                  href="https://wa.me/917868882003?text=Hello%20M.V.%20Deena,%20please%20share%20the%20exact%20showroom%20location%20pin%20for%20Mani%20Auto%20Consulting%20in%20Paiyur."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Get Location on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Dealership Assurance */}
          <div className="lg:col-span-5 bg-zinc-900 rounded-2xl border border-zinc-800 p-6 space-y-4">
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Dealership Purchase Guarantees</span>
            </h3>

            <ul className="space-y-3 text-xs text-zinc-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span><strong>Physical Verification:</strong> Inspect original RC book, tax tokens, and fitness certificates before payment.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span><strong>Mechanical Inspection:</strong> Full permission to run engine diagnostics, compression checks, or bring your trusted local mechanic.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">&bull;</span>
                <span><strong>RTO Transfer Support:</strong> RTO Form 29/30 name transfer documentation completed directly.</span>
              </li>
            </ul>

            <div className="pt-2 text-[11px] text-zinc-400 font-mono">
              For staging a specific car or tractor before your visit, call <strong>+91 78688 82003</strong>.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
