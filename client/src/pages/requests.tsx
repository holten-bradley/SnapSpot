import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { MessageSquare, Camera, ChevronRight, Clock, MapPin, ChevronLeft } from "lucide-react";
import { useLocation } from "wouter";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function RequestsPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: requests, isLoading: requestsLoading } = useQuery({
    queryKey: [api.requests.list.path],
    enabled: isAuthenticated,
  });

  if (authLoading || requestsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="flex items-center p-4 border-b bg-card sticky top-0 z-50">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <h1 className="ml-2 font-bold text-xl">My Activity</h1>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-4">
        {!requests || requests.length === 0 ? (
          <div className="text-center py-12 space-y-4">
            <div className="bg-muted rounded-full w-16 h-16 flex items-center justify-center mx-auto">
              <Camera className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">No requests yet</h2>
            <p className="text-muted-foreground">When you request a photographer, they will appear here.</p>
            <Button onClick={() => setLocation("/map")}>Find a Photographer</Button>
          </div>
        ) : (
          requests.map((request: any) => (
            <Card 
              key={request.id} 
              className="hover-elevate cursor-pointer overflow-hidden"
              onClick={() => setLocation(`/chat/${request.id}`)}
            >
              <CardHeader className="p-4 pb-2">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-base flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      Request #{request.id}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {format(new Date(request.createdAt), "MMM d, h:mm a")}
                    </p>
                  </div>
                  <Badge variant={request.status === 'pending' ? 'outline' : 'default'}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {request.photographer ? (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Camera className="w-4 h-4 text-primary" />
                        </div>
                        <div className="text-sm">
                          <p className="font-medium">{request.photographer.firstName || "Photographer"}</p>
                          <p className="text-xs text-muted-foreground">Assigned</p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foregrounditalic">Waiting for photographer...</p>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </main>
    </div>
  );
}
