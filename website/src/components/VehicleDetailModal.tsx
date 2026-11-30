import React from 'react';
import { PublicVehicle } from '../types/vehicle';
import { X, MessageCircle, Phone, ShieldCheck, Check, Calendar, Tag, MapPin, Fuel } from 'lucide-react';

interface VehicleDetailModalProps {
  vehicle: PublicVehicle | null;
  onClose: () => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose }) => {
  if (!vehicle) return null;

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
    `Hello Mani Auto Consulting, I am inquiring about the ${vehicle.vehicle_name} (${vehicle.model_year}) [Reg: ${vehicle.registration_number}] listed at ${formatPrice(vehicle.selling_price)}. Can you share inspection availability and final best quote?`
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div 
        className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white transition"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Big Media Showcase */}
        <div className="relative h-64 sm:h-80 bg-slate-950 overflow-hidden">
          {vehicle.image_base64 ? (
            <img
              src={vehicle.image_base64.startsWith('data:') ? vehicle.image_base64 : `data:image/jpeg;base64,${vehicle.image_base64}`}
              alt={vehicle.vehicle_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 to-slate-800 text-slate-500">
              <Tag className="w-16 h-16 text-amber-500/40 mb-3" />
              <span className="text-sm font-semibold text-slate-400">Paiyur Showroom Inventory</span>
            </div>
          )}

          {/* Top Overlays */}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
            <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-black/70 backdrop-blur-md text-amber-400 border border-amber-400/30">
              REG: {vehicle.registration_number || 'DOCS CLEAR'}
            </span>
            <span className="px-3 py-1 rounded-lg text-xs font-bold bg-amber-500 text-slate-950">
              {vehicle.vehicle_type}
            </span>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-6 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">{vehicle.brand}</span>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900 mt-1">
                {vehicle.vehicle_name}
              </h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 font-medium">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  Model Year: {vehicle.model_year}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1">
                  <Fuel className="w-3.5 h-3.5 text-amber-500" />
                  Fuel / Segment: {vehicle.vehicle_type}
                </span>
              </div>
            </div>

            <div className="text-left sm:text-right bg-slate-50 sm:bg-transparent p-3 sm:p-0 rounded-xl">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Asking Quote</span>
              <span className="text-2xl sm:text-3xl font-display font-black text-slate-950 text-amber-600">
                {formatPrice(vehicle.selling_price)}
              </span>
            </div>
          </div>

          {/* Verification & Compliance Checklist */}
          <div className="mb-6">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
              Documentation &amp; Condition Verification:
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Original RC Book</span>
              </div>
              <div className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                vehicle.has_insurance ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}>
                <Check className="w-4 h-4 shrink-0" />
                <span>{vehicle.has_insurance ? 'Valid Insurance' : 'Insurance Expired'}</span>
              </div>
              <div className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                vehicle.has_fc ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}>
                <Check className="w-4 h-4 shrink-0" />
                <span>{vehicle.has_fc ? 'FC Up-to-date' : 'FC Required'}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Battery &amp; Running</span>
              </div>
            </div>
          </div>

          {/* Dealership Promise Box */}
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 mb-6 text-xs text-amber-900 leading-relaxed flex items-start gap-3">
            <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Showroom Ready in Paiyur:</strong> Available for direct inspection, mechanical check, and immediate test drive at Mani Auto Consulting on Dharmapuri-Krishnagiri NH. Ownership transfer support provided on the spot.
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={`https://wa.me/919442211279?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition transform hover:-translate-y-0.5"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Inquire on WhatsApp</span>
            </a>

            <a
              href="tel:+919442211279"
              className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-900 text-amber-400 font-bold text-sm shadow-md transition transform hover:-translate-y-0.5"
            >
              <Phone className="w-5 h-5" />
              <span>Call M.V. Deena (+91 94422 11279)</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
