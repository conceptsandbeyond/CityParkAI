import { useState, useEffect } from "react";
import { ParkingSpotWithPricing } from "../types";

interface MapViewProps {
  spots: ParkingSpotWithPricing[];
  onSpotSelect: (spot: ParkingSpotWithPricing) => void;
  selectedSpot?: ParkingSpotWithPricing;
}

export function MapView({ spots, onSpotSelect, selectedSpot }: MapViewProps) {
  const [spotPrices, setSpotPrices] = useState<Record<string, number>>({});

  // Initialize spot prices
  useEffect(() => {
    const prices: Record<string, number> = {};
    spots.forEach(spot => {
      prices[spot.id] = spot.currentPrice;
    });
    setSpotPrices(prices);
  }, [spots]);

  // Simulate AI dynamic pricing updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSpotPrices(prev => {
        const newPrices = { ...prev };
        spots.forEach(spot => {
          if (Math.random() > 0.8) { // 20% chance to update price
            const currentPrice = newPrices[spot.id] || spot.currentPrice;
            const change = Math.random() > 0.5 ? 2 : -2;
            const newPrice = Math.max(15, currentPrice + change);
            newPrices[spot.id] = newPrice;
          }
        });
        return newPrices;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [spots]);

  return (
    <div 
      className="flex-1 relative map-container overflow-hidden"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1518391846015-55a9cc003b25?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
      data-testid="map-container"
    >
      <div className="absolute inset-0 bg-muted/20"></div>
      
      {/* Price bubbles for available spots */}
      {spots.map((spot, index) => {
        const positions = [
          { top: '20%', left: '12%' },
          { top: '32%', right: '16%' },
          { top: '48%', left: '20%' },
          { top: '56%', right: '12%' },
          { bottom: '32%', left: '16%' },
          { bottom: '40%', right: '20%' },
        ];
        
        const position = positions[index] || { top: '50%', left: '50%' };
        const price = spotPrices[spot.id] || spot.currentPrice;
        
        return (
          <button
            key={spot.id}
            className="absolute price-bubble text-white px-3 py-2 rounded-full text-sm font-bold hover:scale-110 transition-transform"
            style={position}
            onClick={() => onSpotSelect(spot)}
            data-testid={`button-spot-marker-${spot.id}`}
          >
            ${price}
          </button>
        );
      })}
      
      {/* Selected spot marker */}
      {selectedSpot && (
        <div className="absolute bottom-40 left-1/2 transform -translate-x-1/2" data-testid="selected-spot-marker">
          <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg"></div>
        </div>
      )}
      
      {/* Filter controls */}
      <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 flex space-x-2">
        <button className="bg-foreground text-background px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2" data-testid="button-filters">
          <span>Filters</span>
        </button>
        <button className="bg-white border border-border px-4 py-2 rounded-full text-sm font-medium flex items-center space-x-2" data-testid="button-street-parking">
          <span>Street Parking</span>
        </button>
      </div>
      
      {/* Location button */}
      <button className="absolute bottom-16 right-4 bg-white p-3 rounded-full shadow-lg" data-testid="button-current-location">
        <div className="w-5 h-5 bg-primary rounded-full"></div>
      </button>
    </div>
  );
}
