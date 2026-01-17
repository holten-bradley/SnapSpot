import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Camera, MapPin, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (user) {
    window.location.href = "/dashboard";
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="py-6 px-4 md:px-8 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Camera className="text-primary-foreground h-5 w-5" />
          </div>
          <span className="font-display font-bold text-xl">Candid</span>
        </div>
        <Button variant="outline" className="rounded-full px-6" onClick={() => window.location.href = "/api/login"}>
          Sign In
        </Button>
      </header>

      <main className="flex-1 flex flex-col justify-center items-center px-4 py-12 md:py-24 text-center">
        <div className="max-w-4xl mx-auto space-y-8">
          <h1 className="font-display text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight">
            Professional photography, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-accent">
              wherever you are.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Broadcast your location and get matched with a local photographer in minutes. 
            No appointments, just spontaneous, beautiful moments captured instantly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button 
              size="lg" 
              className="rounded-full px-8 py-6 text-lg shadow-xl shadow-primary/20 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
              onClick={() => window.location.href = "/api/login"}
            >
              Find a Photographer
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="rounded-full px-8 py-6 text-lg border-2 hover:bg-secondary"
              onClick={() => window.location.href = "/api/login"}
            >
              I'm a Photographer
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-24 w-full">
          <div className="bg-card p-8 rounded-3xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center mb-6 mx-auto text-secondary-foreground">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Share Location</h3>
            <p className="text-muted-foreground">Simply open the app and broadcast your location to a 5-mile radius.</p>
          </div>
          <div className="bg-card p-8 rounded-3xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center mb-6 mx-auto text-secondary-foreground">
              <Clock className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Instant Match</h3>
            <p className="text-muted-foreground">Nearby photographers accept your request and share their ETA instantly.</p>
          </div>
          <div className="bg-card p-8 rounded-3xl border shadow-sm hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center mb-6 mx-auto text-secondary-foreground">
              <Camera className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Capture Moments</h3>
            <p className="text-muted-foreground">Meet up, get your candid shots taken, and pay seamlessly through the app.</p>
          </div>
        </div>

        {/* Unsplash Image with Overlay */}
        <div className="w-full max-w-6xl mx-auto mt-24 relative rounded-3xl overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
          {/* candid photoshoot friends city street laughing */}
          <img 
            src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=2069&auto=format&fit=crop" 
            alt="Friends laughing during a photoshoot" 
            className="w-full h-96 object-cover"
          />
          <div className="absolute bottom-8 left-8 z-20 text-white text-left">
            <p className="font-display text-2xl font-bold">"Best spontaneous decision we made on our trip."</p>
            <p className="opacity-80 mt-2">— Sarah & Tom, New York</p>
          </div>
        </div>
      </main>
      
      <footer className="py-8 text-center text-sm text-muted-foreground border-t">
        © 2024 Candid. All rights reserved.
      </footer>
    </div>
  );
}
