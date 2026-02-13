import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, Target, MoreHorizontal, Edit2, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Goals() {
  const { goals } = useFinancial();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-2">Savings Goals</h2>
          <p className="text-muted-foreground">Dream big and track your progress.</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90 text-white rounded-full">
          <Plus className="h-4 w-4 mr-2" /> New Goal
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal, index) => {
          const percentage = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
          
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-none relative overflow-hidden group h-full flex flex-col">
                {/* Decorative background wave */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-primary/10 to-transparent z-0" />
                
                <CardHeader className="relative z-10 flex flex-row justify-between items-start">
                  <div className="flex gap-2 items-start">
                    <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl">
                      {goal.icon}
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">Target</p>
                      <p className="font-bold text-lg">${goal.targetAmount.toLocaleString()}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="glass-card">
                        <DropdownMenuItem>
                          <Edit2 className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                
                <CardContent className="relative z-10 space-y-4 flex-grow">
                  <div>
                    <CardTitle className="font-serif text-xl mb-1">{goal.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">Target Date: {format(goal.deadline, 'MMM dd, yyyy')}</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-primary">${goal.currentAmount.toLocaleString()} saved</span>
                      <span className="text-muted-foreground">{percentage.toFixed(0)}%</span>
                    </div>
                    <div className="h-3 w-full bg-secondary/50 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-chart-1" 
                      />
                    </div>
                  </div>
                </CardContent>
                
                <CardFooter className="relative z-10 pt-0">
                  <Button variant="outline" className="w-full border-primary/20 hover:bg-primary/5 hover:border-primary/50">
                    Add Contribution
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          );
        })}
        
        {/* Add Goal Placeholder */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="h-full"
        >
          <button className="w-full h-full min-h-[250px] border-2 border-dashed border-primary/20 rounded-xl flex flex-col items-center justify-center text-primary/50 hover:text-primary hover:bg-primary/5 hover:border-primary/40 transition-all duration-300">
            <div className="h-16 w-16 rounded-full bg-secondary/30 flex items-center justify-center mb-4">
              <Plus className="h-8 w-8" />
            </div>
            <span className="font-serif font-medium text-lg">Create New Goal</span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
