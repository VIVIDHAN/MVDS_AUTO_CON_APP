import React from 'react';
import { PublicVehicle } from '../types/vehicle';
import { MessageCircle, Phone, ShieldCheck, Check, Calendar, Tag, ExternalLink } from 'lucide-react';

interface VehicleCardProps {
  vehicle: PublicVehicle;
  onOpenDetails: (v: PublicVehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onOpenDetails }) => {
  // Format price in Indian Rupee format
  const formatPrice = (price: string | number) => {
    const val = Number(price);
    if (!val || isNaN(val)) return 'Contact for Price';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const whatsappText = encodeURIComponent(
    `Hello Mani Auto Consulting, I am interested in the ${vehicle.vehicle_name} (${vehicle.model_year}) [Reg: ${vehicle.registration_number}] quoted at ${formatPrice(vehicle.selling_price)}. Is it available for inspection at your Paiyur showroom?`
  );

  return (
    <div className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      {/* Top Image Container */}
      <div 
        className="relative h-48 sm:h-52 bg-slate-900 overflow-hidden cursor-pointer"
        onClick={() => onOpenDetails(vehicle)}
      >
        {vehicle.image_base64 ? (
          <img
            src={vehicle.image_base64.startsWith('data:') ? vehicle.image_base64 : `data:image/jpeg;base64,${vehicle.image_base64}`}
            alt={vehicle.vehicle_name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-slate-900 to-slate-800 text-slate-500">
            <Tag className="w-10 h-10 text-amber-500/40 mb-2" />
            <span className="text-xs font-semibold text-slate-400">Showroom Stock &bull; Paiyur</span>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-slate-950/80 backdrop-blur-md text-amber-300 border border-amber-400/30">
            {vehicle.vehicle_type}
          </span>
          {vehicle.status === 'BOOKED' && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-slate-950">
              BOOKED
            </span>
          )}
        </div>

        {/* Year Pill */}
        <div className="absolute top-3 right-3">
          <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-black/60 backdrop-blur-md text-white flex items-center gap-1">
            <Calendar className="w-3 h-3 text-amber-400" />
            {vehicle.model_year}
          </span>
        </div>

        {/* Hover Inspect Overlay */}
        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-1.5">
          <span>Click to View Specs &amp; Gallery</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </div>
      </div>

      {/* Details Container */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Reg Number & Brand */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold text-amber-600">{vehicle.brand}</span>
            <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-[11px] font-bold text-slate-700">
              {vehicle.registration_number || 'RC PENDING'}
            </span>
          </div>

          {/* Vehicle Name */}
          <h3 
            onClick={() => onOpenDetails(vehicle)}
            className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1 cursor-pointer mb-2"
          >
            {vehicle.vehicle_name}
          </h3>

          {/* Verification Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              RC Verified
            </span>
            {vehicle.has_insurance ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                <Check className="w-3 h-3 text-blue-600" />
                Insurance Valid
              </span>
            ) : null}
            {vehicle.has_fc ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200">
                <Check className="w-3 h-3 text-amber-600" />
                FC Current
              </span>
            ) : null}
          </div>
        </div>

        {/* Pricing & CTA Section */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Asking Quote:</span>
            <span className="text-xl sm:text-2xl font-display font-black text-slate-950">
              {formatPrice(vehicle.selling_price)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/919442211279?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition transform active:scale-95"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href="tel:+919442211279"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold text-xs shadow-sm transition active:scale-95"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call Dealer</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
