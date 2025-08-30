export interface ParkingSpotWithPricing {
  id: string;
  ownerId?: string | null;
  name: string;
  address: string;
  latitude: string;
  longitude: string;
  description?: string | null;
  spotType: 'street' | 'garage' | 'private';
  vehicleSize: 'standard' | 'oversize' | 'compact';
  basePrice: string;
  currentPrice: number;
  amenities?: string[] | null;
  photos?: string[] | null;
  isActive?: boolean | null;
  restrictions?: string | null;
  createdAt?: Date;
}

export interface PricingOption {
  duration: string;
  timeRange: string;
  price: string;
  parkingFee: string;
  serviceFee: string;
}

export interface SearchParams {
  address: string;
  startTime: Date;
  endTime: Date;
  vehicleSize: 'standard' | 'oversize';
}
