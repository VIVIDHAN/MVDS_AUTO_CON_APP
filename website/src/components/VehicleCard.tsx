import React, { useState } from 'react';
import { PublicVehicle, parseVehiclePhotos } from '../types/vehicle';
import { MessageCircle, Phone, ShieldCheck, ChevronLeft, ChevronRight, Camera, ImageOff } from 'lucide-react';

interface VehicleCardProps {
  vehicle: PublicVehicle;
  onOpenDetails: (v: PublicVehicle) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onOpenDetails }) => {
  const photos = parseVehiclePhotos(vehicle);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  const formatPrice = (price: string | number) => {
    const val = Number(price);
    if (!val || isNaN(val)) return 'Price on Request';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentPhotoIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentPhotoIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const whatsappText = encodeURIComponent(
    `Hello Mani Auto Consulting, I am inquiring about the ${vehicle.vehicle_name} (${vehicle.model_year}) [Reg: ${vehicle.registration_number}] quoted at ${formatPrice(vehicle.selling_price)}. Is it available for inspection at your Paiyur showroom?`
  );

  return (
    <article className="group bg-white rounded-xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
      {/* Top Image Showcase */}
      <div 
        className="relative aspect-[16/10] bg-zinc-900 overflow-hidden cursor-pointer select-none"
        onClick={() => onOpenDetails(vehicle)}
      >
        {photos.length > 0 ? (
          <img
            src={photos[currentPhotoIndex]}
            alt={`${vehicle.vehicle_name} - Photo ${currentPhotoIndex + 1}`}
            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-zinc-500">
            <ImageOff className="w-8 h-8 text-zinc-600 mb-1" />
            <span className="text-[11px] font-mono">Showroom Inventory</span>
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-zinc-900/90 text-zinc-200 backdrop-blur-sm border border-zinc-700/80">
            {vehicle.vehicle_type}
          </span>
          {vehicle.status === 'BOOKED' && (
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500 text-zinc-950 font-mono">
              BOOKED
            </span>
          )}
        </div>

        {/* Multi-Photo Counter Badge */}
        {photos.length > 1 && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-zinc-950/80 backdrop-blur-sm text-zinc-200 text-[11px] font-mono flex items-center gap-1 border border-zinc-700">
            <Camera className="w-3 h-3 text-amber-400" />
            <span>{currentPhotoIndex + 1}/{photos.length}</span>
          </div>
        )}

        {/* Photo Navigation Arrows for Multi-Photos */}
        {photos.length > 1 && (
          <>
            <button
              onClick={handlePrevPhoto}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-zinc-900/80 hover:bg-zinc-950 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextPhoto}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-zinc-900/80 hover:bg-zinc-950 text-white flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity"
              aria-label="Next photo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Subtle photo dots */}
        {photos.length > 1 && (
          <div className="absolute bottom-2 left-0 right-0 flex items-center justify-center gap-1">
            {photos.map((_, idx) => (
              <span
                key={idx}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  idx === currentPhotoIndex ? 'bg-amber-400 w-3' : 'bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Header row: Brand & Reg Number */}
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-zinc-500 uppercase tracking-wider text-[11px]">
              {vehicle.brand || vehicle.vehicle_type}
            </span>
            <span className="font-mono text-zinc-800 bg-zinc-100 px-2 py-0.5 rounded text-[11px] font-bold border border-zinc-200">
              {vehicle.registration_number || 'DOCS CLEAR'}
            </span>
          </div>

          {/* Vehicle Name */}
          <h3 
            onClick={() => onOpenDetails(vehicle)}
            className="text-base font-bold text-zinc-900 hover:text-amber-700 transition-colors line-clamp-1 cursor-pointer mb-2"
          >
            {vehicle.vehicle_name}
          </h3>

          {/* Clean Specs Row */}
          <div className="flex items-center gap-2 text-xs text-zinc-600 mb-3">
            <span className="font-mono text-[11px]">{vehicle.model_year} Model</span>
            <span className="text-zinc-300">&bull;</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              RC Verified
            </span>
            {vehicle.has_insurance ? (
              <>
                <span className="text-zinc-300">&bull;</span>
                <span className="text-[11px] text-zinc-500">Insurance</span>
              </>
            ) : null}
            {vehicle.has_fc ? (
              <>
                <span className="text-zinc-300">&bull;</span>
                <span className="text-[11px] text-zinc-500">FC OK</span>
              </>
            ) : null}
          </div>
        </div>

        {/* Pricing & CTA */}
        <div className="pt-3 border-t border-zinc-100">
          <div className="flex items-baseline justify-between mb-3">
            <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
              Asking Quote
            </span>
            <span className="text-lg font-display font-black text-zinc-900">
              {formatPrice(vehicle.selling_price)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <a
              href={`https://wa.me/919442211279?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition active:scale-95"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>

            <a
              href="tel:+919442211279"
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-100 font-semibold text-xs transition active:scale-95"
            >
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span>Call Dealer</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
