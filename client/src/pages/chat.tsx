import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Send, ChevronLeft, Loader2, User, Camera } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";

export default function ChatPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const params = useParams();
  const requestId = parseInt(params.requestId || "0");
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: request, isLoading: requestLoading } = useQuery({
    queryKey: [api.requests.get.path, requestId],
    queryFn: async () => {
      const res = await fetch(`/api/requests/${requestId}`);
      if (!res.ok) throw new Error("Failed to fetch request");
      return res.json();
    },
    enabled: !!requestId && isAuthenticated,
    refetchInterval: 3000, // Poll for new messages
  });

  const messageMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await fetch(`/api/requests/${requestId}/messages`, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      setMessage("");
      queryClient.invalidateQueries({ queryKey: [api.requests.get.path, requestId] });
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [request?.messages]);

  if (authLoading || requestLoading) {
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

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      messageMutation.mutate(message);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="flex items-center p-4 border-b bg-card sticky top-0 z-50">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/requests")}>
          <ChevronLeft className="w-6 h-6" />
        </Button>
        <div className="ml-2 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Camera className="w-4 h-4 text-primary" />
          </div>
          <h1 className="font-bold text-lg">Request #{requestId}</h1>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        <div className="bg-muted/50 rounded-lg p-4 text-center text-sm text-muted-foreground">
          Connected with photographer. You can now coordinate your photoshoot.
        </div>

        {request?.messages?.map((msg: any) => {
          const isMe = msg.senderId === user?.id;
          return (
            <div 
              key={msg.id} 
              className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] rounded-lg p-3 ${
                isMe ? 'bg-primary text-primary-foreground' : 'bg-card border'
              }`}>
                <p className="text-sm">{msg.content}</p>
                <p className={`text-[10px] mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                  {format(new Date(msg.createdAt), "h:mm a")}
                </p>
              </div>
            </div>
          );
        })}
      </main>

      <footer className="p-4 border-t bg-card">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message..."
            className="flex-1"
            disabled={messageMutation.isPending}
          />
          <Button type="submit" size="icon" disabled={messageMutation.isPending || !message.trim()}>
            {messageMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </form>
      </footer>
    </div>
  );
}
