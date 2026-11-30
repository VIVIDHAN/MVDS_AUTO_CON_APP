import React, { useState } from 'react';
import { PublicVehicle, parseVehiclePhotos } from '../types/vehicle';
import { X, MessageCircle, Phone, ShieldCheck, Check, ChevronLeft, ChevronRight, MapPin, ImageOff } from 'lucide-react';

interface VehicleDetailModalProps {
  vehicle: PublicVehicle | null;
  onClose: () => void;
}

export const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose }) => {
  if (!vehicle) return null;

  const photos = parseVehiclePhotos(vehicle);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const formatPrice = (price: string | number) => {
    const val = Number(price);
    if (!val || isNaN(val)) return 'Price on Request';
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
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-30 p-2 rounded-full bg-zinc-950/70 hover:bg-zinc-950 text-white transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Big Media Viewer */}
        <div className="relative aspect-[16/10] bg-zinc-950 overflow-hidden">
          {photos.length > 0 ? (
            <img
              src={photos[activePhotoIndex]}
              alt={`${vehicle.vehicle_name} - View ${activePhotoIndex + 1}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500">
              <ImageOff className="w-12 h-12 text-zinc-600 mb-2" />
              <span className="text-xs font-mono">Showroom Inventory &bull; Paiyur</span>
            </div>
          )}

          {/* Navigation Arrows if Multiple Photos */}
          {photos.length > 1 && (
            <>
              <button
                onClick={() => setActivePhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-zinc-950/70 hover:bg-zinc-950 text-white flex items-center justify-center transition"
                aria-label="Previous Photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setActivePhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0))}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-zinc-950/70 hover:bg-zinc-950 text-white flex items-center justify-center transition"
                aria-label="Next Photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Bottom Bar on Photo */}
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs">
            <span className="px-2.5 py-1 rounded bg-zinc-950/80 backdrop-blur-sm font-mono text-[11px] border border-zinc-700">
              REG: {vehicle.registration_number || 'VERIFIED'}
            </span>
            {photos.length > 1 && (
              <span className="px-2.5 py-1 rounded bg-zinc-950/80 backdrop-blur-sm font-mono text-[11px] border border-zinc-700">
                Photo {activePhotoIndex + 1} of {photos.length}
              </span>
            )}
          </div>
        </div>

        {/* Thumbnail Gallery Strip for Multi-Photos (e.g. Duke 125) */}
        {photos.length > 1 && (
          <div className="bg-zinc-900 px-4 py-2.5 flex items-center gap-2 overflow-x-auto border-b border-zinc-800">
            {photos.map((photo, index) => (
              <button
                key={index}
                onClick={() => setActivePhotoIndex(index)}
                className={`relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                  index === activePhotoIndex
                    ? 'border-amber-400 scale-105'
                    : 'border-zinc-700 opacity-60 hover:opacity-100'
                }`}
              >
                <img
                  src={photo}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Details & Specs */}
        <div className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 pb-5 border-b border-zinc-100">
            <div>
              <div className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-wider">
                {vehicle.brand} &bull; {vehicle.vehicle_type}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight mt-0.5">
                {vehicle.vehicle_name}
              </h2>
              <div className="text-xs text-zinc-500 mt-1 font-mono">
                Model Year: <strong>{vehicle.model_year}</strong> &bull; Registration: <strong>{vehicle.registration_number}</strong>
              </div>
            </div>

            <div className="bg-zinc-50 sm:bg-transparent p-3 sm:p-0 rounded-xl text-left sm:text-right">
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">
                Asking Quote
              </span>
              <span className="text-2xl font-display font-black text-zinc-900">
                {formatPrice(vehicle.selling_price)}
              </span>
            </div>
          </div>

          {/* Verification Checklist */}
          <div className="mb-6">
            <h4 className="text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider mb-2.5">
              Documentation &amp; Condition
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Original RC Book</span>
              </div>
              <div className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${
                vehicle.has_insurance ? 'bg-zinc-50 border-zinc-200 text-zinc-800' : 'bg-zinc-50 border-zinc-200 text-zinc-400'
              }`}>
                <Check className={`w-3.5 h-3.5 shrink-0 ${vehicle.has_insurance ? 'text-zinc-700' : 'text-zinc-300'}`} />
                <span>{vehicle.has_insurance ? 'Valid Insurance' : 'Insurance Exp.'}</span>
              </div>
              <div className={`p-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 ${
                vehicle.has_fc ? 'bg-zinc-50 border-zinc-200 text-zinc-800' : 'bg-zinc-50 border-zinc-200 text-zinc-400'
              }`}>
                <Check className={`w-3.5 h-3.5 shrink-0 ${vehicle.has_fc ? 'text-zinc-700' : 'text-zinc-300'}`} />
                <span>{vehicle.has_fc ? 'Fitness Cert. OK' : 'FC Required'}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-800 text-xs font-medium flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-zinc-700 shrink-0" />
                <span>Battery &amp; Running</span>
              </div>
            </div>
          </div>

          {/* Location note */}
          <div className="p-3.5 rounded-xl bg-zinc-50 border border-zinc-200 mb-6 text-xs text-zinc-600 flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Staged at Paiyur Showroom:</strong> Ready for mechanical inspection and test drive on NH 44. Document transfer handled directly with proprietor M.V. Deena.
            </div>
          </div>

          {/* Action CTAs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/917868882003?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition active:scale-95"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Inquire on WhatsApp</span>
            </a>

            <a
              href="tel:+917868882003"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-bold text-xs transition active:scale-95"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>Call +91 78688 82003</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
