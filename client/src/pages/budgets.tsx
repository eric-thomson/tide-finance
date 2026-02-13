import { useState } from "react";
import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plus, ChevronLeft, ChevronRight, Edit2, MoreHorizontal, Trash2 } from "lucide-react";
import { format, addMonths, subMonths, parseISO } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const budgetSchema = z.object({
  category: z.string().min(2, "Category must be at least 2 characters."),
  limit: z.coerce.number().positive("Limit must be positive."),
});

function BudgetEditor({ budget, onSuccess }: { budget?: any, onSuccess: () => void }) {
  const { addBudget, updateBudget } = useFinancial();
  const form = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      category: budget?.category || "",
      limit: budget?.limit || 0,
    }
  });

  const onSubmit = (values: any) => {
    if (budget) {
      updateBudget(budget.id, values);
    } else {
      addBudget({
        ...values,
        month: format(new Date(), 'yyyy-MM'),
        color: `var(--chart-${(Math.floor(Math.random() * 5) + 1)})`
      });
    }
    onSuccess();
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Dining Out" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="limit"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Monthly Limit</FormLabel>
              <FormControl>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input type="number" className="pl-7" {...field} />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          {budget ? "Update Budget" : "Create Budget"}
        </Button>
      </form>
    </Form>
  );
}

export default function Budgets() {
  const { budgets } = useFinancial();
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthKey = format(currentDate, 'yyyy-MM');
  
  const currentBudgets = budgets.filter(b => b.month === monthKey);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-2">Monthly Budget</h2>
          <p className="text-muted-foreground">Plan and track your spending limits.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-white/50 backdrop-blur rounded-full px-4 py-2 border border-white/20 shadow-sm">
            <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="h-8 w-8 rounded-full">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="min-w-[120px] text-center font-serif font-semibold text-primary">
              {format(currentDate, 'MMMM yyyy')}
            </span>
            <Button variant="ghost" size="icon" onClick={handleNextMonth} className="h-8 w-8 rounded-full">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) setEditingBudget(null);
          }}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white rounded-full">
                <Plus className="h-4 w-4 mr-2" /> New Budget
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-2xl font-serif text-primary">
                  {editingBudget ? 'Edit Budget' : 'Add Category Budget'}
                </DialogTitle>
              </DialogHeader>
              <BudgetEditor 
                budget={editingBudget} 
                onSuccess={() => setIsDialogOpen(false)} 
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {currentBudgets.length === 0 ? (
        <Card className="glass-card border-none p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-secondary/30 flex items-center justify-center">
              <Plus className="h-8 w-8 text-primary/50" />
            </div>
            <p className="text-muted-foreground">No budgets set for this month yet.</p>
            <Button variant="outline" onClick={() => setIsDialogOpen(true)} className="border-primary/20">
              Start Planning {format(currentDate, 'MMMM')}
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {currentBudgets.map((budget, index) => {
            const percentage = Math.min(100, (budget.spent / budget.limit) * 100);
            const isOverBudget = budget.spent > budget.limit;

            return (
              <motion.div
                key={budget.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="glass-card border-none group relative">
                  <div className="absolute top-2 right-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="glass-card">
                        <DropdownMenuItem onClick={() => {
                          setEditingBudget(budget);
                          setIsDialogOpen(true);
                        }}>
                          <Edit2 className="h-4 w-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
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
                      <p className="text-xs text-destructive mt-2 font-medium">Over budget by ${(budget.spent - budget.limit).toFixed(2)}</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
