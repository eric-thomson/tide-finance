import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Users, Heart, Shield, Bell, Settings as SettingsIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function Profile() {
  const { profile, updateProfile } = useFinancial();
  const [linkEmail, setLinkEmail] = useState("");
  const [isLinking, setIsLinking] = useState(false);

  const handleUpdateName = (name: string) => {
    updateProfile({ name });
    toast({ title: "Profile Updated", description: "Your name has been updated." });
  };

  const handleLinkUser = () => {
    if (!linkEmail.includes("@")) return;
    setIsLinking(true);
    // Simulate invitation
    setTimeout(() => {
      updateProfile({
        linkedUser: {
          name: linkEmail.split("@")[0],
          email: linkEmail,
          status: 'pending'
        }
      });
      setIsLinking(false);
      setLinkEmail("");
      toast({
        title: "Invitation Sent",
        description: `We've sent an invite to ${linkEmail} to join your budget.`
      });
    }, 1500);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div>
        <h2 className="text-3xl font-serif font-bold text-primary mb-2">Profile & Settings</h2>
        <p className="text-muted-foreground">Manage your account and shared access.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card className="glass-card border-none md:col-span-1">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="flex justify-center">
              <Avatar className="h-24 w-24 border-4 border-white shadow-lg">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="bg-primary/10 text-primary text-2xl font-serif">
                  {profile.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            </div>
            <div>
              <h3 className="font-serif font-bold text-xl">{profile.name}</h3>
              <p className="text-sm text-muted-foreground">{profile.email}</p>
            </div>
            <Button variant="outline" size="sm" className="w-full border-primary/20">Change Photo</Button>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-8">
          <Card className="glass-card border-none">
            <CardHeader>
              <CardTitle className="font-serif">General Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Display Name</Label>
                <div className="flex gap-2">
                  <Input 
                    id="name" 
                    defaultValue={profile.name} 
                    onBlur={(e) => handleUpdateName(e.target.value)}
                    className="glass-card border-white/20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input 
                  id="email" 
                  value={profile.email} 
                  disabled 
                  className="glass-card border-white/20 opacity-60"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card border-none bg-gradient-to-br from-primary/5 to-secondary/5">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle className="font-serif">Linked Accounts (Shared Budget)</CardTitle>
              </div>
              <CardDescription>Collaborate with your partner on the same budget.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {profile.linkedUser ? (
                <div className="flex items-center justify-between p-4 bg-white/40 rounded-xl border border-white/20 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-secondary/30 flex items-center justify-center text-primary">
                      <Heart className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{profile.linkedUser.name}</p>
                      <p className="text-xs text-muted-foreground">{profile.linkedUser.email}</p>
                    </div>
                  </div>
                  <Badge variant={profile.linkedUser.status === 'active' ? 'default' : 'secondary'} className="rounded-full">
                    {profile.linkedUser.status === 'active' ? 'Linked' : 'Invite Sent'}
                  </Badge>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="link-email">Partner's Email</Label>
                    <div className="flex gap-2">
                      <Input 
                        id="link-email" 
                        placeholder="partner@example.com" 
                        value={linkEmail}
                        onChange={(e) => setLinkEmail(e.target.value)}
                        className="glass-card border-white/20"
                      />
                      <Button 
                        onClick={handleLinkUser} 
                        disabled={isLinking || !linkEmail}
                        className="bg-primary hover:bg-primary/90 text-white shrink-0"
                      >
                        {isLinking ? "Sending..." : "Invite Partner"}
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground italic">
                    Once linked, you will both have shared access to accounts, budgets, and transactions.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
