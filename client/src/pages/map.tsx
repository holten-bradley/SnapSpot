import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { MapPin, Camera, ChevronLeft, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { MapContainer, TileLayer, Marker, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useToast } from "@/hooks/use-toast";

// Fix leaflet default icon issue
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

export default function MapPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [coords, setCoords] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
      return;
    }

    const getLocation = () => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords([pos.coords.latitude, pos.coords.longitude]);
        },
        (err) => {
          console.error("Geolocation error:", err);
          // Default to a fallback location (e.g., SF) if user denies
          setCoords([37.7749, -122.4194]);
          toast({
            title: "Location Access Denied",
            description: "Using default location. Please enable GPS for better results.",
            variant: "destructive",
          });
        }
      );
    };

    // Delay slightly to ensure page transition completes smoothly
    const timeoutId = setTimeout(getLocation, 100);
    return () => clearTimeout(timeoutId);
  }, [authLoading, isAuthenticated, setLocation, toast]);

  const requestMutation = useMutation({
    mutationFn: async (data: { lat: number, lng: number }) => {
      const res = await fetch(api.requests.create.path, {
        method: api.requests.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create request");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Photographer requested! We'll notify you when someone accepts.",
      });
      queryClient.invalidateQueries({ queryKey: [api.requests.list.path] });
      setLocation("/");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleFindPhotographer = () => {
    if (coords) {
      requestMutation.mutate({ lat: coords[0], lng: coords[1] });
    }
  };

  if (authLoading || !coords) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center p-4 border-b bg-card z-[1000]">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h1 className="ml-2 font-bold text-xl">Request Photographer</h1>
      </header>

      <main className="flex-1 relative">
        <MapContainer
          center={coords}
          zoom={13}
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={coords}>
            <MapPin className="text-primary" />
          </Marker>
          <Circle
            center={coords}
            radius={8046.72} // 5 miles in meters
            pathOptions={{ color: 'hsl(var(--primary))', fillColor: 'hsl(var(--primary))', fillOpacity: 0.1 }}
          />
          <MapUpdater center={coords} />
        </MapContainer>

        <div className="absolute bottom-6 left-0 right-0 px-4 z-[1000]">
          <Card className="shadow-lg border-primary/20 bg-background/95 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-primary/10 rounded-full">
                  <Camera className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Searching in 5 mile radius</h3>
                  <p className="text-xs text-muted-foreground">Nearby photographers will be notified</p>
                </div>
              </div>
              <Button 
                onClick={handleFindPhotographer} 
                className="w-full h-12 text-lg font-semibold"
                disabled={requestMutation.isPending}
              >
                {requestMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  "Find Photographer Now"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
