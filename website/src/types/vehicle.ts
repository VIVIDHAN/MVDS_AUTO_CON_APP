export interface PublicVehicle {
  id: number;
  vehicle_name: string;
  brand: string;
  model_year: number;
  registration_number: string;
  vehicle_type: string; // 'Car', 'Two Wheeler', 'Tractor', 'Commercial'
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
