export interface PublicVehicle {
  id: number;
  vehicle_name: string;
  brand: string;
  model_year: number;
  registration_number: string;
  vehicle_type: string;
  selling_price: string | number;
  has_battery?: number;
  has_insurance?: number;
  has_fc?: number;
  has_rc?: number;
  status: 'AVAILABLE' | 'BOOKED' | 'SOLD';
  created_at: string;
  image_base64?: string | null;
  images_json?: string | null;
}

export interface DealershipInfo {
  name: string;
  proprietor: string;
  phone: string;
  whatsapp: string;
  address: string;
  operating_hours: string;
  services: string[];
}

export interface InventorySummary {
  total: number;
  categories: { vehicle_type: string; count: number }[];
}

export function parseVehiclePhotos(vehicle: PublicVehicle): string[] {
  const photos: string[] = [];
  
  if (vehicle.images_json) {
    try {
      const parsed = typeof vehicle.images_json === 'string' 
        ? JSON.parse(vehicle.images_json) 
        : vehicle.images_json;

      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === 'string' && item.length > 50) {
            photos.push(item.startsWith('data:') ? item : `data:image/jpeg;base64,${item}`);
          }
        }
      }
    } catch {
      // Ignore parse failure
    }
  }

  // Fallback to single primary image if images_json is empty
  if (photos.length === 0 && vehicle.image_base64 && vehicle.image_base64.length > 50) {
    const img = vehicle.image_base64;
    photos.push(img.startsWith('data:') ? img : `data:image/jpeg;base64,${img}`);
  }

  return photos;
}
