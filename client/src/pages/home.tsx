import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { api } from "@shared/routes";
import { MapPin, Camera, MessageSquare, LogOut, User, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery<any>({
    queryKey: [api.profiles.get.path],
  });

  const toggleOnlineMutation = useMutation({
    mutationFn: async (isAvailable: boolean) => {
      const res = await apiRequest("PATCH", "/api/profile", { isAvailable });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.profiles.get.path] });
    },
  });

  const isPhotographer = profile?.role === 'photographer';
  const isOnline = profile?.isAvailable;

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-background">
        <div className="max-w-md w-full space-y-8 text-center">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Camera className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight">SnapSpot</h1>
          <p className="text-muted-foreground text-lg">
            Find a professional photographer nearby for candid shots, instantly.
          </p>
          <Button asChild size="lg" className="w-full">
            <a href="/api/login">Login to Get Started</a>
          </Button>
          <div className="pt-2">
            <a 
              href="/api/login?role=photographer" 
              className="text-xs text-muted-foreground hover:text-primary transition-colors underline underline-offset-4"
              data-testid="link-photographer-login"
            >
              Are you a photographer? Login here
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (isPhotographer) {
    return (
      <div className="min-h-screen bg-background pb-20 md:pb-0">
        <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-50">
          <div className="flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" />
            <span className="font-bold text-xl">SnapSpot Pro</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground hidden sm:inline">
              {user.firstName || user.email}
            </span>
            <Button variant="ghost" size="icon" onClick={() => logout()}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <main className="max-w-4xl mx-auto p-4 space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="hover-elevate cursor-pointer border-primary/20 bg-primary/5" onClick={() => setLocation("/photographer-map")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  See Requests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  View and manage incoming photography requests from nearby clients.
                </p>
                <Button className="w-full">View Requests</Button>
              </CardContent>
            </Card>

            <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/profile")}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-primary" />
                  My Profile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Manage your portfolio, bio, and view client reviews.
                </p>
                <Button variant="outline" className="w-full">Edit Profile</Button>
              </CardContent>
            </Card>
          </section>

          <section className="bg-muted/30 rounded-lg p-8 text-center space-y-4">
            <h3 className="font-semibold">Quick Status</h3>
            <div className="flex justify-center gap-4">
              <Button 
                variant={isOnline ? "default" : "destructive"}
                className={isOnline ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
                onClick={() => toggleOnlineMutation.mutate(!isOnline)}
                disabled={toggleOnlineMutation.isPending}
              >
                {toggleOnlineMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                {isOnline ? "Go Offline" : "Go Online"}
              </Button>
              <Button variant="outline">Settings</Button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Camera className="w-6 h-6 text-primary" />
          <span className="font-bold text-xl">SnapSpot</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground hidden sm:inline">
            {user.firstName || user.email}
          </span>
          <Button variant="ghost" size="icon" onClick={() => logout()}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/map")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Find Photographer
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Share your location and see available photographers within 5 miles.
              </p>
              <Button asChild className="w-full">
                <span>Open Map</span>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/requests")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Active Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                View your current requests and chat with photographers.
              </p>
              <Button variant="outline" className="w-full">View Activity</Button>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer md:col-span-2" onClick={() => setLocation("/profile")}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                My Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Update your portfolio, view reviews, and manage your account settings.
              </p>
              <Button variant="outline" className="w-full">Go to Profile</Button>
            </CardContent>
          </Card>
        </section>

        <div className="text-center pt-8 pb-12">
          <p className="text-2xl font-bold tracking-tighter uppercase text-foreground">
            Professional Photos
          </p>
          <p className="text-lg font-medium italic text-muted-foreground font-serif mt-1">
            Wherever You Are
          </p>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-4 flex justify-between items-center bg-background/80 backdrop-blur-sm pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Camera className="w-5 h-5 text-primary" />
          <span className="font-bold text-sm">SnapSpot</span>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="pointer-events-auto shadow-sm"
          onClick={() => window.location.href = "mailto:support@snapspot.com"}
        >
          Contact Support
        </Button>
      </footer>
    </div>
  );
}
