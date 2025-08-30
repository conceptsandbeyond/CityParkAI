import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "@/components/status-bar";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Navigation, Share, Download, MapPin } from "lucide-react";
import { Reservation } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Confirmation({ params }: { params: { reservationId: string } }) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: reservation, isLoading } = useQuery<Reservation>({
    queryKey: ["/api/reservations", params.reservationId],
  });

  const handleGetDirections = () => {
    if (reservation) {
      // In a real app, this would integrate with navigation apps
      toast({
        title: "Opening Navigation",
        description: "Launching your preferred navigation app...",
      });
    }
  };

  const handleBookAnother = () => {
    setLocation("/");
  };

  if (isLoading) {
    return (
      <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
        <StatusBar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading confirmation...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!reservation) {
    return (
      <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
        <StatusBar />
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Reservation not found</p>
        </div>
      </div>
    );
  }

  const startTime = new Date(reservation.startTime);
  const endTime = new Date(reservation.endTime);
  const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60));

  return (
    <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen">
      <StatusBar />
      
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check className="w-8 h-8 text-green-600" data-testid="icon-success" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-confirmation-title">
            Booking Confirmed!
          </h2>
          <p className="text-muted-foreground" data-testid="text-confirmation-subtitle">
            Your parking spot is reserved
          </p>
        </div>
      </div>
      
      {/* Booking details */}
      <div className="flex-1 p-4 space-y-6 pb-32">
        {/* Spot info */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2">Parking Location</h3>
            <p className="text-foreground" data-testid="text-parking-address">100 W. 26th St.</p>
            <p className="text-sm text-muted-foreground" data-testid="text-parking-name">
              MPG Parking - 16 LLC Garage
            </p>
            <div className="mt-3 flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground" data-testid="text-walk-distance">
                Less than a min walk to destination
              </span>
            </div>
          </CardContent>
        </Card>
        
        {/* Time and duration */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2">Reservation Details</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Duration:</span>
                <span className="text-foreground font-medium" data-testid="text-duration">
                  {duration} hours
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Start:</span>
                <span className="text-foreground font-medium" data-testid="text-start-time">
                  {startTime.toLocaleDateString()}, {startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">End:</span>
                <span className="text-foreground font-medium" data-testid="text-end-time">
                  {endTime.toLocaleDateString()}, {endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Vehicle:</span>
                <span className="text-foreground font-medium" data-testid="text-vehicle-size">
                  {reservation.vehicleSize}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Payment summary */}
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-2">Payment Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Parking fee:</span>
                <span className="text-foreground" data-testid="text-parking-fee">
                  ${(parseFloat(reservation.totalPrice) - parseFloat(reservation.serviceFee)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Service fee:</span>
                <span className="text-foreground" data-testid="text-service-fee">
                  ${reservation.serviceFee}
                </span>
              </div>
              <div className="border-t border-border pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-foreground">Total:</span>
                  <span className="text-xl font-bold text-accent" data-testid="text-total-price">
                    ${reservation.totalPrice}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Reservation ID */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Reservation ID</p>
          <p className="text-lg font-mono font-semibold text-foreground" data-testid="text-reservation-id">
            SC-2025-{reservation.id.slice(-6).toUpperCase()}
          </p>
        </div>
      </div>
      
      {/* Action buttons */}
      <div className="fixed bottom-16 left-0 right-0 bg-white p-4 space-y-3 border-t border-border">
        <div className="max-w-sm mx-auto space-y-3">
          <Button
            onClick={handleGetDirections}
            className="w-full bg-primary text-primary-foreground font-semibold py-4 rounded-lg flex items-center justify-center space-x-2"
            data-testid="button-get-directions"
          >
            <Navigation className="w-5 h-5" />
            <span>Get Directions</span>
          </Button>
          
          <div className="flex space-x-3">
            <Button
              variant="outline"
              className="flex-1 border border-border text-foreground font-medium py-3 rounded-lg"
              data-testid="button-share"
            >
              <Share className="w-4 h-4 mr-2" />
              Share
            </Button>
            <Button
              variant="outline"
              className="flex-1 border border-border text-foreground font-medium py-3 rounded-lg"
              data-testid="button-download"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
          
          <Button
            variant="ghost"
            onClick={handleBookAnother}
            className="w-full text-accent font-medium py-3"
            data-testid="button-book-another"
          >
            Book Another Spot
          </Button>
        </div>
      </div>
      
      <BottomNavigation />
    </div>
  );
}
