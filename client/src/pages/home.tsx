import { useState } from "react";
import { useLocation } from "wouter";
import { StatusBar } from "@/components/status-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Navigation, ArrowRight } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [searchAddress, setSearchAddress] = useState("114 West 26th Street");
  const [startTime, setStartTime] = useState("12:30PM");
  const [endTime, setEndTime] = useState("3:30PM");

  const handleFindParking = () => {
    setLocation("/map");
  };

  return (
    <div className="max-w-sm mx-auto bg-white shadow-2xl min-h-screen relative overflow-hidden">
      <StatusBar />
      
      {/* Hero section with NYC street background */}
      <div className="relative h-screen">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(rgba(37, 99, 235, 0.7), rgba(6, 182, 212, 0.7)), url('https://images.unsplash.com/photo-1518391846015-55a9cc003b25?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800')`
          }}
        >
        </div>
        
        <div className="relative z-10 flex flex-col h-full">
          {/* App branding */}
          <div className="flex-1 flex flex-col justify-center items-center text-center px-6">
            <div className="mb-8">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4">
                <Navigation className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-white mb-2" data-testid="text-app-title">
                SpotCheck
              </h1>
              <p className="text-lg text-white/90 font-medium" data-testid="text-app-tagline">
                Shortcut to a Sure Spot
              </p>
            </div>
            
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold text-white mb-3" data-testid="text-hero-title">
                Best spaces.<br />
                Best prices.<br />
                <span className="text-accent">Best Parking.</span>
              </h2>
              <p className="text-white/80 text-base" data-testid="text-hero-subtitle">
                Find and reserve NYC parking spots with AI-powered dynamic pricing
              </p>
            </div>
          </div>
          
          {/* Search section */}
          <div className="p-6 space-y-4">
            <div className="bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg">
              <div className="flex items-center space-x-3 mb-4">
                <Search className="w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Enter Address or Place"
                  value={searchAddress}
                  onChange={(e) => setSearchAddress(e.target.value)}
                  className="flex-1 text-foreground font-medium bg-transparent border-none shadow-none text-base focus-visible:ring-0"
                  data-testid="input-search-address"
                />
                <Navigation className="w-5 h-5 text-accent" />
              </div>
              
              {/* Time selection */}
              <div className="flex items-center justify-between mb-4">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-1">START</div>
                  <div className="text-lg font-semibold text-foreground" data-testid="text-start-time">
                    {startTime}
                  </div>
                  <div className="text-sm text-muted-foreground">Today</div>
                </div>
                <div className="flex-1 flex justify-center items-center">
                  <div className="w-8 h-0.5 bg-border"></div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground mx-2" />
                  <div className="w-8 h-0.5 bg-border"></div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-1">END</div>
                  <div className="text-lg font-semibold text-foreground" data-testid="text-end-time">
                    {endTime}
                  </div>
                  <div className="text-sm text-muted-foreground">Today</div>
                </div>
              </div>
              
              {/* Search button */}
              <Button
                onClick={handleFindParking}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold py-4 rounded-xl transition-colors flex items-center justify-center space-x-2"
                data-testid="button-find-parking"
              >
                <span>FIND PARKING</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
