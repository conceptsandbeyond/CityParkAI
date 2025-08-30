import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "@/components/status-bar";
import { BottomNavigation } from "@/components/bottom-navigation";
import { SpotCard } from "@/components/spot-card";
import { MapView } from "@/components/map-view";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sliders } from "lucide-react";
import { ParkingSpotWithPricing } from "../types";

export default function Map() {
  const [, setLocation] = useLocation();
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpotWithPricing | null>(null);

  const { data: spots = [], isLoading } = useQuery<ParkingSpotWithPricing[]>({
    queryKey: ["/api/spots"],
  });

  // Select first spot by default
  useEffect(() => {
    if (spots.length > 0 && !selectedSpot) {
      setSelectedSpot(spots[0]);
    }
  }, [spots, selectedSpot]);

  const handleSpotSelect = (spot: ParkingSpotWithPricing) => {
    setSelectedSpot(spot);
  };

  const handleBookNow = (spot: ParkingSpotWithPricing) => {
    setLocation(`/spot/${spot.id}`);
  };

  const handleViewDetails = (spot: ParkingSpotWithPricing) => {
    setLocation(`/spot/${spot.id}`);
  };

  if (isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
        <StatusBar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading parking spots...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <StatusBar />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center justify-between" data-testid="map-header">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="p-2 hover:bg-muted rounded-lg"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </Button>
        <div className="text-center">
          <div className="font-semibold text-foreground" data-testid="text-destination">
            114 West 26th Street
          </div>
          <div className="text-sm text-muted-foreground" data-testid="text-time-range">
            12:30PM - 3:30PM Today
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 hover:bg-muted rounded-lg"
          data-testid="button-filters"
        >
          <Sliders className="w-5 h-5 text-foreground" />
        </Button>
      </div>
      
      {/* Map container */}
      <MapView 
        spots={spots}
        onSpotSelect={handleSpotSelect}
        selectedSpot={selectedSpot || undefined}
      />
      
      {/* Selected spot preview card */}
      {selectedSpot && (
        <div className="bg-white border-t border-border" data-testid="spot-preview">
          <SpotCard
            spot={selectedSpot}
            onBookNow={handleBookNow}
            onViewDetails={handleViewDetails}
          />
        </div>
      )}
      
      <div className="pb-16">
        <BottomNavigation />
      </div>
    </div>
  );
}
