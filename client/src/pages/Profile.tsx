import { useProfile, useUpdateProfile } from "@/hooks/use-profiles";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, User as UserIcon } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Profile() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState("");

  if (isLoading || !profile) {
    return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  }

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ bio });
      setIsEditing(false);
      toast({ title: "Profile updated" });
    } catch (e) {
      toast({ title: "Failed to update", variant: "destructive" });
    }
  };

  const startEditing = () => {
    setBio(profile.bio || "");
    setIsEditing(true);
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">My Profile</h1>
        
        <Card className="overflow-hidden">
          <div className="h-32 bg-gradient-to-r from-primary to-primary/80" />
          <CardHeader className="-mt-16 flex flex-row items-end gap-6 pb-2">
            <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
              <AvatarImage src={user?.profileImageUrl || undefined} />
              <AvatarFallback className="text-4xl bg-muted"><UserIcon className="h-12 w-12" /></AvatarFallback>
            </Avatar>
            <div className="mb-4 space-y-1">
              <h2 className="text-2xl font-bold">{user?.firstName} {user?.lastName}</h2>
              <p className="text-muted-foreground capitalize bg-secondary/50 px-2 py-0.5 rounded text-sm w-fit">
                {profile.role}
              </p>
            </div>
          </CardHeader>
          
          <CardContent className="pt-8 space-y-6">
             <div className="grid gap-2">
               <Label>Bio</Label>
               {isEditing ? (
                 <Textarea 
                   value={bio} 
                   onChange={(e) => setBio(e.target.value)} 
                   className="min-h-[100px]"
                 />
               ) : (
                 <p className="text-muted-foreground leading-relaxed">
                   {profile.bio || "No bio yet."}
                 </p>
               )}
             </div>

             <div className="flex justify-end gap-2">
               {isEditing ? (
                 <>
                   <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                   <Button onClick={handleSave} disabled={updateProfile.isPending}>
                     {updateProfile.isPending ? "Saving..." : "Save Changes"}
                   </Button>
                 </>
               ) : (
                 <Button variant="outline" onClick={startEditing}>Edit Profile</Button>
               )}
             </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
