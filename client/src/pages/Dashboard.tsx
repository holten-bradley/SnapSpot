import { useAuth } from "@/hooks/use-auth";
import { useProfile, useNearbyPhotographers } from "@/hooks/use-profiles";
import { useCreateRequest, useRequests, useUpdateRequestStatus } from "@/hooks/use-requests";
import { useLocation } from "@/hooks/use-location";
import { Layout } from "@/components/Layout";
import { Map } from "@/components/Map";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Camera, Navigation } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: profile, isLoading: isProfileLoading } = useProfile();
  const { coords, error: locationError } = useLocation();
  const { data: nearbyPhotographers } = useNearbyPhotographers(coords?.lat, coords?.lng);
  const { data: requests, isLoading: isRequestsLoading } = useRequests();
  
  const createRequest = useCreateRequest();
  const updateStatus = useUpdateRequestStatus();
  const { toast } = useToast();

  if (isProfileLoading || !profile) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Redirect to setup if role not set properly (default is client but checking ensures they visited setup)
  if (!profile.role) {
    window.location.href = "/setup";
    return null;
  }

  const handleRequestPhotographer = async () => {
    if (!coords) return;
    try {
      await createRequest.mutateAsync({ lat: coords.lat, lng: coords.lng });
      toast({
        title: "Request Sent!",
        description: "Notifying nearby photographers. Hang tight!",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: "Could not create request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAcceptRequest = async (id: number) => {
    try {
      await updateStatus.mutateAsync({ id, status: "accepted" });
      toast({
        title: "Request Accepted",
        description: "You can now message the client.",
      });
    } catch (err) {
      toast({
        title: "Error",
        variant: "destructive",
      });
    }
  };

  const isClient = profile.role === "client";
  const activeRequests = requests?.filter(r => r.status !== "completed" && r.status !== "cancelled") || [];
  const myPendingRequest = isClient ? activeRequests.find(r => r.clientId === user?.id) : null;

  // Center logic
  const mapCenter: [number, number] = coords 
    ? [coords.lat, coords.lng] 
    : [40.7128, -74.0060]; // Default NYC

  return (
    <Layout>
      <div className="space-y-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold">Dashboard</h1>
            <p className="text-muted-foreground">
              {isClient 
                ? "Find a photographer near you." 
                : "Find clients looking for photos."}
            </p>
          </div>
          
          {isClient && (
            <div className="flex items-center gap-2">
              <Button
                onClick={handleRequestPhotographer}
                disabled={!coords || !!myPendingRequest || createRequest.isPending}
                className="rounded-full shadow-lg shadow-primary/25 px-6"
                size="lg"
              >
                {createRequest.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="mr-2 h-4 w-4" />
                )}
                {myPendingRequest ? "Request Active" : "Request Now"}
              </Button>
            </div>
          )}
        </header>

        {/* Status Cards for Active Requests */}
        {activeRequests.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeRequests.map(req => {
              // Logic to filter what to show based on role
              if (isClient && req.clientId !== user?.id) return null;
              if (!isClient && req.status === 'pending' && req.clientId === user?.id) return null; // Don't show own requests if photographer also wants photos?

              return (
                <Card key={req.id} className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wide ${
                          req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          req.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {req.status}
                        </span>
                        <p className="text-sm text-muted-foreground mt-2">
                          Created {formatDistanceToNow(new Date(req.createdAt || new Date()), { addSuffix: true })}
                        </p>
                      </div>
                      
                      {/* Actions */}
                      <div className="flex flex-col gap-2">
                         <Link href={`/requests/${req.id}`}>
                           <Button size="sm" variant="outline" className="w-full">Details</Button>
                         </Link>
                         
                         {!isClient && req.status === 'pending' && (
                           <Button 
                             size="sm" 
                             onClick={() => handleAcceptRequest(req.id)}
                             disabled={updateStatus.isPending}
                           >
                             Accept
                           </Button>
                         )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Map Section */}
        <div className="h-[60vh] md:h-[70vh] w-full rounded-3xl overflow-hidden border shadow-inner relative group">
          {!coords && !locationError && (
             <div className="absolute inset-0 bg-background/50 z-10 flex items-center justify-center">
               <div className="flex flex-col items-center">
                 <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                 <p className="font-medium">Locating you...</p>
               </div>
             </div>
          )}

          {locationError && (
            <div className="absolute inset-0 bg-background/80 z-10 flex items-center justify-center">
              <div className="text-center p-6 max-w-sm">
                <Navigation className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-bold mb-2">Location Required</h3>
                <p className="text-muted-foreground mb-4">{locationError}</p>
                <p className="text-sm">Please enable location services to use the app.</p>
              </div>
            </div>
          )}

          <Map 
            center={mapCenter}
            myLocation={coords || undefined}
            photographers={isClient ? nearbyPhotographers : []}
            requests={!isClient ? activeRequests.filter(r => r.status === 'pending') : []} // Photogs see pending requests
            radius={isClient ? 5 : undefined}
          />
        </div>
      </div>
    </Layout>
  );
}
