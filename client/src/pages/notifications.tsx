import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, BellRing, Info, AlertTriangle, AlertCircle, CheckCircle2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function Notifications() {
  const { notifications, markNotificationAsRead } = useFinancial();

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-500" />;
      case 'alert': return <AlertCircle className="h-5 w-5 text-destructive" />;
      case 'info': return <Info className="h-5 w-5 text-primary" />;
      default: return <Bell className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getBgColor = (type: string, read: boolean) => {
    if (read) return "bg-white/20";
    switch (type) {
      case 'warning': return "bg-amber-50/50 border-amber-200/50";
      case 'alert': return "bg-destructive/5 border-destructive/10";
      case 'info': return "bg-primary/5 border-primary/10";
      default: return "bg-white/50";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-2">Notifications</h2>
          <p className="text-muted-foreground">Alerts, reminders, and financial updates.</p>
        </div>
        <div className="flex gap-2">
           <Badge variant="outline" className="glass-card border-white/20 text-primary px-3 py-1">
            {notifications.filter(n => !n.read).length} Unread
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 max-w-3xl mx-auto">
        <AnimatePresence mode="popLayout">
          {notifications.map((n, index) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`glass-card border-none overflow-hidden group transition-all duration-300 ${n.read ? 'opacity-60' : 'shadow-md shadow-primary/5'} ${getBgColor(n.type, n.read)}`}>
                <CardContent className="p-4 flex gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${n.read ? 'bg-muted' : 'bg-white shadow-sm'}`}>
                    {getIcon(n.type)}
                  </div>
                  
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-medium ${n.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {n.title}
                      </h4>
                      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">
                        {format(n.date, 'MMM dd, p')}
                      </span>
                    </div>
                    <p className={`text-sm ${n.read ? 'text-muted-foreground/70' : 'text-muted-foreground'}`}>
                      {n.message}
                    </p>
                  </div>

                  <div className="flex flex-col justify-center">
                    {!n.read && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                        onClick={() => markNotificationAsRead(n.id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {notifications.length === 0 && (
          <div className="text-center py-20 bg-white/30 backdrop-blur-sm rounded-2xl border-2 border-dashed border-primary/10">
            <BellRing className="h-12 w-12 text-primary/20 mx-auto mb-4" />
            <p className="text-muted-foreground font-serif">You're all caught up!</p>
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto mt-12">
        <Card className="glass-card border-none bg-gradient-to-br from-primary/5 to-secondary/5">
          <CardHeader>
            <CardTitle className="text-lg font-serif">Notification Settings</CardTitle>
            <CardDescription>Control how Tide keeps you informed.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/40 transition-colors">
              <span className="text-sm">Low Balance Alerts (under $500)</span>
              <div className="h-5 w-9 rounded-full bg-primary relative cursor-pointer">
                <div className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white shadow-sm" />
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/40 transition-colors">
              <span className="text-sm">Bill Due Reminders</span>
              <div className="h-5 w-9 rounded-full bg-primary relative cursor-pointer">
                <div className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white shadow-sm" />
              </div>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg hover:bg-white/40 transition-colors">
              <span className="text-sm">Weekly Financial Summary</span>
              <div className="h-5 w-9 rounded-full bg-primary relative cursor-pointer">
                <div className="absolute right-1 top-1 h-3 w-3 rounded-full bg-white shadow-sm" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
