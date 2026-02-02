import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { MapPin, Camera, ChevronLeft, Loader2, Check, X } from "lucide-react";
import { useLocation } from "wouter";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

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

export default function PhotographerMapPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [coords, setCoords] = useState<[number, number] | null>(null);

  const { data: requests, isLoading: requestsLoading } = useQuery({
    queryKey: [api.requests.list.path],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
      return;
    }
    // Static fallback for now
    setCoords([37.7749, -122.4194]);
  }, [authLoading, isAuthenticated, setLocation]);

  const acceptMutation = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await fetch(`/api/requests/${requestId}/accept`, {
        method: "POST",
      });
      if (!res.ok) throw new Error("Failed to accept request");
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Request Accepted!", description: "You can now chat with the client." });
      queryClient.invalidateQueries({ queryKey: [api.requests.list.path] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to accept request.", variant: "destructive" });
    },
  });

  if (authLoading || !coords || requestsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const pendingRequests = Array.isArray(requests) ? requests.filter((r: any) => r.status === 'pending') : [];

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center p-4 border-b bg-card z-[1000]">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h1 className="ml-2 font-bold text-xl">Available Requests</h1>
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
          <MapUpdater center={coords} />
          
          {pendingRequests.map((request: any) => (
            <Marker key={request.id} position={[request.lat || coords[0], request.lng || coords[1]]}>
              <Popup>
                <div className="p-2 space-y-2 min-w-[150px]">
                  <p className="font-bold border-b pb-1">Request #{request.id}</p>
                  <p className="text-xs text-muted-foreground italic">
                    {format(new Date(request.createdAt), "h:mm a")}
                  </p>
                  <Button 
                    size="sm" 
                    className="w-full mt-2"
                    onClick={() => acceptMutation.mutate(request.id)}
                    disabled={acceptMutation.isPending}
                  >
                    {acceptMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Accept Now"}
                  </Button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="absolute top-4 right-4 z-[1000]">
           <Badge variant="secondary" className="shadow-md py-1 px-3 text-sm flex gap-2 items-center bg-background/90 backdrop-blur">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             {pendingRequests.length} Near You
           </Badge>
        </div>
      </main>
    </div>
  );
}
