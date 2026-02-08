import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Budgets() {
  const { budgets } = useFinancial();

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-2">Monthly Budget</h2>
          <p className="text-muted-foreground">Track your spending limits by category.</p>
        </div>
        <Button variant="outline" className="border-primary/20 hover:bg-primary/5 text-primary">
          <Plus className="h-4 w-4 mr-2" /> Adjust Budgets
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {budgets.map((budget, index) => {
          const percentage = Math.min(100, (budget.spent / budget.limit) * 100);
          const isOverBudget = budget.spent > budget.limit;

          return (
            <motion.div
              key={budget.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="glass-card border-none hover:shadow-lg transition-shadow duration-300">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-lg font-medium">{budget.category}</CardTitle>
                  <span className={`text-sm font-bold ${isOverBudget ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {percentage.toFixed(0)}%
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Spent: <span className="text-foreground font-medium">${budget.spent}</span></span>
                    <span className="text-muted-foreground">Limit: <span className="text-foreground font-medium">${budget.limit}</span></span>
                  </div>
                  
                  <div className="h-4 w-full bg-secondary/30 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, ease: "easeOut" }}
                      className={`h-full rounded-full ${isOverBudget ? 'bg-destructive' : ''}`}
                      style={{ backgroundColor: isOverBudget ? undefined : budget.color }} 
                    />
                  </div>
                  
                  {isOverBudget && (
                    <p className="text-xs text-destructive mt-2 font-medium">You've exceeded your budget by ${(budget.spent - budget.limit).toFixed(2)}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
