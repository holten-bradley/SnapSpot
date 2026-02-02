import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import MapPage from "@/pages/map";
import RequestsPage from "@/pages/requests";
import ChatPage from "@/pages/chat";
import ProfilePage from "@/pages/profile";
import PhotographerMapPage from "@/pages/photographer-map";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home}/>
      <Route path="/map" component={MapPage}/>
      <Route path="/photographer-map" component={PhotographerMapPage}/>
      <Route path="/requests" component={RequestsPage}/>
      <Route path="/chat/:requestId" component={ChatPage}/>
      <Route path="/profile" component={ProfilePage}/>
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
