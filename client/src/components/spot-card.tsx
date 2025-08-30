import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock } from "lucide-react";
import { ParkingSpotWithPricing } from "../types";

interface SpotCardProps {
  spot: ParkingSpotWithPricing;
  onBookNow: (spot: ParkingSpotWithPricing) => void;
  onViewDetails: (spot: ParkingSpotWithPricing) => void;
}

export function SpotCard({ spot, onBookNow, onViewDetails }: SpotCardProps) {
  return (
    <Card className="spot-card bg-white p-4" data-testid={`card-spot-${spot.id}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-foreground" data-testid={`text-spot-name-${spot.id}`}>
            {spot.name}
          </h3>
          <p className="text-sm text-muted-foreground flex items-center" data-testid={`text-spot-address-${spot.id}`}>
            <MapPin className="w-3 h-3 mr-1" />
            less than a min walk • {spot.address}
          </p>
          <div className="flex items-center space-x-2 mt-2">
            {spot.amenities?.map((amenity) => (
              <Badge 
                key={amenity} 
                variant="secondary" 
                className="text-xs"
                data-testid={`badge-amenity-${amenity}-${spot.id}`}
              >
                {amenity}
              </Badge>
            ))}
          </div>
        </div>
      </div>
      
      <div className="flex space-x-3">
        <Button
          variant="outline"
          className="flex-1 border-primary text-primary hover:bg-primary/5"
          onClick={() => onViewDetails(spot)}
          data-testid={`button-details-${spot.id}`}
        >
          <div className="text-center">
            <div className="text-xs">Save $12.00</div>
            <div className="font-semibold">Reserve and save</div>
          </div>
        </Button>
        <Button
          className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={() => onBookNow(spot)}
          data-testid={`button-book-${spot.id}`}
        >
          <div className="text-center">
            <div className="text-sm" data-testid={`text-price-${spot.id}`}>
              ${spot.currentPrice.toFixed(2)}
            </div>
            <div>Book Now</div>
          </div>
        </Button>
      </div>
    </Card>
  );
}
