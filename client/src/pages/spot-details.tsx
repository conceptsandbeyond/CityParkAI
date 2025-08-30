import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBar } from "@/components/status-bar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { X, MapPin, Apple } from "lucide-react";
import { ParkingSpotWithPricing, PricingOption } from "../types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BottomNavigation } from "@/components/bottom-navigation";

interface SpotDetailsProps {
  spotId: string;
}

export default function SpotDetails({ params }: { params: { spotId: string } }) {
  const [, setLocation] = useLocation();
  const [selectedVehicleSize, setSelectedVehicleSize] = useState<'standard' | 'oversize'>('standard');
  const [selectedOption, setSelectedOption] = useState<PricingOption | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: spot, isLoading } = useQuery<ParkingSpotWithPricing>({
    queryKey: ["/api/spots", params.spotId],
  });

  const { data: pricingData, isLoading: isPricingLoading } = useQuery<{ options: PricingOption[] }>({
    queryKey: ["/api/spots", params.spotId, "pricing"],
    enabled: !!spot,
  });

  const reservationMutation = useMutation({
    mutationFn: async (reservationData: any) => {
      return apiRequest("POST", "/api/reservations", reservationData);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
      setLocation(`/confirmation/${data.id}`);
    },
    onError: (error) => {
      toast({
        title: "Booking Failed", 
        description: "Unable to complete your reservation. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Set default selected option
  useEffect(() => {
    if (pricingData?.options && !selectedOption) {
      setSelectedOption(pricingData.options[0]);
    }
  }, [pricingData, selectedOption]);

  const handleBooking = async () => {
    if (!spot || !selectedOption) return;

    const now = new Date();
    const startTime = new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes from now
    const endTime = new Date(startTime.getTime() + 3 * 60 * 60 * 1000); // 3 hours later

    const reservationData = {
      userId: "user-1", // In real app, get from auth context
      spotId: spot.id,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      vehicleSize: selectedVehicleSize,
      totalPrice: selectedOption.price,
      serviceFee: selectedOption.serviceFee,
      status: 'active',
      paymentStatus: 'paid',
    };

    reservationMutation.mutate(reservationData);
  };

  if (isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
        <StatusBar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading spot details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!spot) {
    return (
      <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
        <StatusBar />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Spot not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen booking-flow">
      <StatusBar />
      
      {/* Header */}
      <div className="bg-white shadow-sm p-4 flex items-center" data-testid="spot-details-header">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/map")}
          className="p-2 hover:bg-muted rounded-lg mr-3"
          data-testid="button-close"
        >
          <X className="w-5 h-5 text-foreground" />
        </Button>
        <div>
          <h2 className="font-semibold text-foreground" data-testid="text-spot-name">
            {spot.name}
          </h2>
          <p className="text-sm text-muted-foreground" data-testid="text-spot-address">
            {spot.address}
          </p>
        </div>
      </div>
      
      {/* Spot image */}
      <div 
        className="bg-gray-200 h-32"
        style={{
          backgroundImage: `url('${spot.photos?.[0] || 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800'}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
        data-testid="img-spot-photo"
      ></div>
      
      {/* Spot info */}
      <div className="bg-white p-4 border-b border-border">
        <div className="flex items-center space-x-2 mb-2">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground" data-testid="text-walk-time">
            less than a min walk
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-3" data-testid="text-facility-info">
          Facility allows time extension
        </p>
        <button className="text-accent font-medium text-sm" data-testid="button-facility-details">
          Show Facility Details
        </button>
      </div>
      
      {/* Available rates */}
      <div className="bg-white p-4 border-b border-border">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-foreground">Available Rates For</h3>
          <button className="text-accent font-medium text-sm" data-testid="button-edit-times">
            Edit Times
          </button>
        </div>
        <div className="text-sm text-muted-foreground mb-4" data-testid="text-time-range">
          12:30PM → 3:30PM
        </div>
        
        {/* Rate options */}
        {isPricingLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-border rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-muted rounded w-1/3 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : (
          <RadioGroup 
            value={selectedOption?.duration} 
            onValueChange={(value) => {
              const option = pricingData?.options.find(opt => opt.duration === value);
              if (option) setSelectedOption(option);
            }}
          >
            <div className="space-y-3">
              {pricingData?.options.map((option, index) => (
                <div key={index} className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedOption?.duration === option.duration 
                    ? 'border-accent bg-accent/5' 
                    : 'border-border hover:border-accent/50'
                }`}>
                  <Label htmlFor={`option-${index}`} className="cursor-pointer w-full block">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-3">
                        <RadioGroupItem 
                          value={option.duration} 
                          id={`option-${index}`}
                          data-testid={`radio-duration-${index}`}
                        />
                        <div>
                          <div className="font-semibold text-foreground" data-testid={`text-duration-${index}`}>
                            {option.duration}
                          </div>
                          <div className="text-sm text-muted-foreground" data-testid={`text-time-range-${index}`}>
                            {option.timeRange}
                          </div>
                        </div>
                      </div>
                      <div className="text-xl font-bold text-accent" data-testid={`text-price-${index}`}>
                        ${option.price}
                      </div>
                    </div>
                  </Label>
                </div>
              ))}
            </div>
          </RadioGroup>
        )}
      </div>
      
      {/* Vehicle size selection */}
      <div className="bg-white p-4 border-b border-border">
        <h3 className="font-semibold text-foreground mb-3">
          Vehicle Size <span className="text-red-500">(required)</span>
        </h3>
        <RadioGroup value={selectedVehicleSize} onValueChange={(value: 'standard' | 'oversize') => setSelectedVehicleSize(value)}>
          <div className="space-y-3">
            <Label htmlFor="standard" className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="standard" id="standard" data-testid="radio-vehicle-standard" />
                <div>
                  <div className="font-medium text-foreground">Standard</div>
                  <div className="text-sm text-muted-foreground">(Coupe, Sedan, Wagon, Hatchback)</div>
                </div>
              </div>
              <span className="text-foreground font-semibold">$0.00</span>
            </Label>
            
            <Label htmlFor="oversize" className="flex items-center justify-between cursor-pointer opacity-50">
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="oversize" id="oversize" disabled data-testid="radio-vehicle-oversize" />
                <div>
                  <div className="font-medium text-foreground">Oversize</div>
                  <div className="text-sm text-muted-foreground">(SUV, Crossover)</div>
                </div>
              </div>
              <span className="text-muted-foreground font-semibold">SOLD OUT</span>
            </Label>
          </div>
        </RadioGroup>
      </div>
      
      {/* Payment buttons */}
      <div className="bg-white p-4 space-y-3 pb-20">
        <Button
          onClick={handleBooking}
          disabled={!selectedOption || reservationMutation.isPending}
          className="w-full bg-foreground text-background font-semibold py-4 rounded-lg flex items-center justify-center space-x-2"
          data-testid="button-apple-pay"
        >
          <Apple className="w-5 h-5" />
          <span>{reservationMutation.isPending ? "Processing..." : "Buy with Apple Pay"}</span>
        </Button>
        
        <Button
          variant="outline"
          className="w-full bg-accent text-accent-foreground font-semibold py-4 rounded-lg"
          data-testid="button-add-payment"
        >
          <div className="text-center">
            <div className="text-sm">Add Payment Method</div>
            <div className="text-xs">Sign in or sign up first</div>
          </div>
        </Button>
        
        <p className="text-xs text-muted-foreground text-center" data-testid="text-terms">
          By purchasing, you accept the{" "}
          <span className="text-accent">SpotCheck Terms of Use & Privacy Policy</span>
        </p>
      </div>
      
      <BottomNavigation />
    </div>
  );
}
