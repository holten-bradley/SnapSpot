import { useRequests } from "@/hooks/use-requests";
import { Layout } from "@/components/Layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Loader2, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function RequestsList() {
  const { data: requests, isLoading } = useRequests();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center p-12">
          <Loader2 className="animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">Your Requests</h1>
        
        <div className="grid gap-4">
          {requests?.length === 0 ? (
            <div className="text-center py-12 bg-muted/20 rounded-2xl border-2 border-dashed">
              <p className="text-muted-foreground">No requests found.</p>
              <Link href="/dashboard">
                 <Button variant="link">Go to Dashboard to create one</Button>
              </Link>
            </div>
          ) : (
            requests?.map((req) => (
              <Card key={req.id} className="group hover:shadow-md transition-all duration-200">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <span className="font-bold text-lg">Request #{req.id}</span>
                       <span className={`text-xs px-2 py-0.5 rounded-full capitalize
                         ${req.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                           req.status === 'accepted' ? 'bg-green-100 text-green-800' : 
                           'bg-muted text-muted-foreground'}`}>
                         {req.status}
                       </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(req.createdAt || new Date()), "PPP p")}
                    </p>
                  </div>
                  
                  <Link href={`/requests/${req.id}`}>
                    <Button size="icon" variant="ghost" className="rounded-full">
                       <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
