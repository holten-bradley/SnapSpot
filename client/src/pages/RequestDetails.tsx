import { useRoute } from "wouter";
import { useRequest, useUpdateRequestStatus } from "@/hooks/use-requests";
import { useMessages, useSendMessage } from "@/hooks/use-messages";
import { useAuth } from "@/hooks/use-auth";
import { useProfile } from "@/hooks/use-profiles";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, CheckCircle, XCircle, Send } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState } from "react";
import { format } from "date-fns";

export default function RequestDetails() {
  const [, params] = useRoute("/requests/:id");
  const requestId = parseInt(params?.id || "0");
  const { user } = useAuth();
  const { data: profile } = useProfile();
  
  const { data: request, isLoading: isRequestLoading } = useRequest(requestId);
  const { data: messages, isLoading: isMessagesLoading } = useMessages(requestId);
  const sendMessage = useSendMessage();
  const updateStatus = useUpdateRequestStatus();
  
  const [msgInput, setMsgInput] = useState("");

  if (isRequestLoading || !request) {
     return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  const isClient = profile?.role === "client";
  const isParticipant = request.clientId === user?.id || request.photographerId === user?.id;
  const isPhotographer = !isClient;

  const handleSend = () => {
    if (!msgInput.trim()) return;
    sendMessage.mutate({ requestId, content: msgInput });
    setMsgInput("");
  };

  const handleComplete = () => updateStatus.mutate({ id: requestId, status: "completed" });
  const handleCancel = () => updateStatus.mutate({ id: requestId, status: "cancelled" });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
        {/* Left Col: Details */}
        <div className="md:col-span-1 space-y-6">
          <Card className="h-full flex flex-col">
            <CardHeader className="pb-4">
              <h2 className="font-display text-xl font-bold">Request #{request.id}</h2>
              <span className={`inline-flex w-fit items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                ${request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                  request.status === 'accepted' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                {request.status}
              </span>
            </CardHeader>
            <CardContent className="space-y-6 flex-1">
               <div className="space-y-1">
                 <p className="text-sm font-medium text-muted-foreground">Location</p>
                 <p className="font-mono text-xs">{request.lat.toFixed(4)}, {request.lng.toFixed(4)}</p>
               </div>
               
               {/* Actions */}
               {isParticipant && request.status !== 'completed' && request.status !== 'cancelled' && (
                 <div className="space-y-3 pt-6">
                    {request.status === 'accepted' && (
                        <Button 
                          className="w-full bg-green-600 hover:bg-green-700" 
                          onClick={handleComplete}
                          disabled={updateStatus.isPending}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Mark Completed
                        </Button>
                    )}
                    <Button 
                      variant="destructive" 
                      className="w-full" 
                      onClick={handleCancel}
                      disabled={updateStatus.isPending}
                    >
                      <XCircle className="mr-2 h-4 w-4" />
                      Cancel Request
                    </Button>
                 </div>
               )}
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Chat */}
        <div className="md:col-span-2">
          <Card className="h-full flex flex-col overflow-hidden">
            <CardHeader className="border-b py-4 bg-muted/20">
              <h3 className="font-medium">Messages</h3>
            </CardHeader>
            
            <CardContent className="flex-1 p-0 flex flex-col h-full overflow-hidden">
              <ScrollArea className="flex-1 p-4">
                <div className="space-y-4">
                  {messages?.map((msg) => {
                    const isMe = msg.senderId === user?.id;
                    return (
                      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                          max-w-[80%] rounded-2xl px-4 py-3 text-sm
                          ${isMe ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted text-foreground rounded-tl-none'}
                        `}>
                          <p>{msg.content}</p>
                          <p className={`text-[10px] mt-1 opacity-70 ${isMe ? 'text-primary-foreground' : 'text-muted-foreground'}`}>
                            {format(new Date(msg.createdAt || new Date()), 'h:mm a')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {!messages?.length && (
                    <div className="text-center text-muted-foreground text-sm py-10">
                      No messages yet. Start the conversation!
                    </div>
                  )}
                </div>
              </ScrollArea>

              <div className="p-4 border-t bg-background mt-auto">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                  className="flex gap-2"
                >
                  <Input 
                    value={msgInput}
                    onChange={(e) => setMsgInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 rounded-full"
                    disabled={request.status === 'completed' || request.status === 'cancelled'}
                  />
                  <Button 
                    type="submit" 
                    size="icon" 
                    className="rounded-full h-10 w-10 shrink-0"
                    disabled={sendMessage.isPending || !msgInput.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
