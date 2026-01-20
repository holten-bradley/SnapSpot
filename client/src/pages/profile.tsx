import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { User, Camera, Star, Grid, ChevronLeft, Loader2, Settings } from "lucide-react";
import { useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: [api.profiles.get.path],
    enabled: isAuthenticated,
  });

  if (authLoading || profileLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    setLocation("/");
    return null;
  }

  const isPhotographer = profile?.role === 'photographer';

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="flex items-center justify-between p-4 border-b bg-card sticky top-0 z-50">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <h1 className="ml-2 font-bold text-xl">Profile</h1>
        </div>
        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5" />
        </Button>
      </header>

      <main className="max-w-2xl mx-auto p-4 space-y-6">
        <section className="flex flex-col items-center text-center space-y-4 py-4">
          <Avatar className="w-24 h-24 border-4 border-card shadow-lg">
            <AvatarImage src={user?.profileImageUrl || ""} />
            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
              {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <h2 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h2>
            <p className="text-muted-foreground">{user?.email}</p>
            <div className="flex justify-center gap-2 mt-2">
              <Badge variant="secondary">{profile?.role === 'photographer' ? 'Photographer' : 'Client'}</Badge>
              {isPhotographer && (
                <Badge variant="outline" className="flex gap-1 items-center">
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  4.9 (12 reviews)
                </Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-md">
            {profile?.bio || "No bio added yet. Tell people about your photography style or what you're looking for!"}
          </p>
        </section>

        {isPhotographer ? (
          <div className="space-y-6">
            <section className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Grid className="w-5 h-5 text-primary" />
                Portfolio
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="aspect-square bg-muted rounded-md flex items-center justify-center">
                    <Camera className="w-6 h-6 text-muted-foreground/50" />
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Star className="w-5 h-5 text-primary" />
                Reviews
              </h3>
              <div className="space-y-3">
                {[1, 2].map((i) => (
                  <Card key={i}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="font-semibold text-sm">Sarah J.</span>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">Amazing photos! Really captured the moment naturally.</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <Tabs defaultValue="photos" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="photos">Recent Photos</TabsTrigger>
              <TabsTrigger value="photographers">Photographers</TabsTrigger>
            </TabsList>
            <TabsContent value="photos" className="space-y-4 pt-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Camera className="w-5 h-5 text-primary" />
                Recent Photos
              </h3>
              <div className="bg-muted/30 rounded-lg p-12 text-center space-y-3 border-2 border-dashed">
                <Camera className="w-8 h-8 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground text-sm">Your photos from completed requests will appear here.</p>
              </div>
            </TabsContent>
            <TabsContent value="photographers" className="space-y-4 pt-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Photographer Profiles
              </h3>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Dialog key={i}>
                    <DialogTrigger asChild>
                      <Card className="hover-elevate cursor-pointer">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12">
                              <AvatarFallback>P{i}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <h4 className="font-bold">Photographer Name {i}</h4>
                                <div className="flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  <span className="text-xs font-medium">4.8</span>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground line-clamp-1 italic">"Excellent work, highly recommend for any candid shots!"</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback>P{i}</AvatarFallback>
                          </Avatar>
                          Photographer Name {i} - Reviews
                        </DialogTitle>
                        <DialogDescription>
                          Detailed reviews from past clients.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
                        {[1, 2, 3].map((r) => (
                          <div key={r} className="space-y-2 border-b pb-4 last:border-0">
                            <div className="flex justify-between items-center">
                              <span className="font-semibold text-sm">Client {r}</span>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star key={s} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              "The experience with this photographer was absolutely fantastic! They arrived on time, had great equipment, and really knew how to capture the perfect natural lighting. The results exceeded my expectations, especially the candid shots which felt so authentic and vibrant."
                            </p>
                            <span className="text-[10px] text-muted-foreground block text-right italic">January {10 + r}, 2026</span>
                          </div>
                        ))}
                      </div>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
