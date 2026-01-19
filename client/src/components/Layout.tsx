import { BottomNav } from "./BottomNav";
import { Link, useLocation } from "wouter";
import { Map, List, User, Camera, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const sidebarItems = [
    { href: "/dashboard", icon: Map, label: "Map" },
    { href: "/requests", icon: List, label: "Requests" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0 p-6">
        <Link href="/">
          <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer group">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/25 transition-transform group-hover:scale-105">
              <Camera className="text-primary-foreground h-6 w-6" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">Candid</span>
          </div>
        </Link>

        <nav className="flex-1 space-y-2">
          {sidebarItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                  <item.icon className={cn("h-5 w-5", isActive && "fill-current")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>

        <Button 
          variant="ghost" 
          className="justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => logout()}
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </Button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-0 overflow-x-hidden">
        <div className="max-w-7xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Nav */}
      <BottomNav />
    </div>
  );
}
