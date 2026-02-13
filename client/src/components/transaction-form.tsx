import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFinancial } from "@/lib/financial-data";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Split } from "lucide-react";
import { useState, useEffect } from "react";

const formSchema = z.object({
  description: z.string().min(2, "Description must be at least 2 characters."),
  totalAmount: z.coerce.number().positive("Amount must be positive."),
  type: z.enum(["income", "expense"]),
  accountId: z.string({ required_error: "Please select an account." }),
  isSplit: z.boolean().default(false),
  splits: z.array(z.object({
    category: z.string({ required_error: "Required" }),
    amount: z.coerce.number().min(0, "Must be at least 0")
  })).optional()
});

export function TransactionForm({ initialData, onSuccess }: { initialData?: any, onSuccess?: () => void }) {
  const { addTransaction, budgets, accounts } = useFinancial();
  const [showSplits, setShowSplits] = useState(false);
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData ? {
      description: initialData.description,
      totalAmount: initialData.amount,
      type: initialData.type,
      accountId: initialData.accountId,
      isSplit: false,
      splits: [{ category: initialData.category, amount: initialData.amount }]
    } : {
      description: "",
      totalAmount: 0,
      type: "expense",
      accountId: accounts[0]?.id || "",
      isSplit: false,
      splits: [{ category: "Food", amount: 0 }]
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "splits"
  });

  // Keep track of errors for debugging
  const errors = form.formState.errors;
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Form Validation Errors:", errors);
    }
  }, [errors]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log("Submitting values:", values);
    if (values.isSplit) {
      const splitTotal = values.splits?.reduce((sum, s) => sum + s.amount, 0) || 0;
      if (Math.abs(splitTotal - values.totalAmount) > 0.01) {
        toast({
          variant: "destructive",
          title: "Split error",
          description: `Splits ($${splitTotal.toFixed(2)}) must equal total amount ($${values.totalAmount.toFixed(2)})`
        });
        return;
      }

      values.splits?.forEach(split => {
        if (split.amount > 0) {
          addTransaction({
            description: `${values.description} (${split.category})`,
            amount: split.amount,
            category: split.category,
            type: values.type,
            accountId: values.accountId,
            date: new Date()
          });
        }
      });
    } else {
      const category = values.splits?.[0]?.category || "Other";
      addTransaction({
        description: values.description,
        amount: values.totalAmount,
        category: category,
        type: values.type,
        accountId: values.accountId,
        date: new Date()
      });
    }
    
    toast({
      title: "Transaction added",
      description: `Recorded successfully.`
    });
    
    form.reset();
    onSuccess?.();
  }

  const categories = Array.from(new Set(budgets.map(b => b.category).concat(['Salary', 'Other', 'Savings'])));

  return (
    <Form {...form}>
      <form onSubmit={(e) => {
        e.preventDefault();
        console.log("Form submit triggered");
        form.handleSubmit(onSubmit, (err) => {
          console.error("Submit Errors:", err);
          toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Please check the form for missing or invalid fields."
          });
        })(e);
      }} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || "expense"}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="accountId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Account</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {accounts.map(acc => (
                      <SelectItem key={acc.id} value={acc.id}>{acc.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input placeholder="Grocery shopping, Paycheck, etc." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-between">
          <FormField
            control={form.control}
            name="totalAmount"
            render={({ field }) => (
              <FormItem className="flex-1 mr-4">
                <FormLabel>Total Amount</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <Input type="number" step="0.01" className="pl-7" placeholder="0.00" {...field} />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex flex-col gap-2 pt-6">
            <Button 
              type="button" 
              variant={showSplits ? "default" : "outline"} 
              size="sm"
              onClick={() => {
                setShowSplits(!showSplits);
                form.setValue("isSplit", !showSplits);
              }}
            >
              <Split className="h-4 w-4 mr-2" /> {showSplits ? "Remove Split" : "Split Category"}
            </Button>
          </div>
        </div>

        {showSplits ? (
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Split Details</h4>
              <Button type="button" variant="ghost" size="sm" onClick={() => append({ category: "Other", amount: 0 })}>
                <Plus className="h-3 w-3 mr-1" /> Add Split
              </Button>
            </div>
            {fields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-end">
                <FormField
                  control={form.control}
                  name={`splits.${index}.category`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`splits.${index}.amount`}
                  render={({ field }) => (
                    <FormItem className="w-24">
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground">$</span>
                          <Input type="number" step="0.01" className="pl-5 text-sm" placeholder="0" {...field} />
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
                {fields.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" className="h-10 w-10 text-destructive" onClick={() => remove(index)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <FormField
            control={form.control}
            name="splits.0.category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <Button type="submit" className="w-full">Save Transaction</Button>
      </form>
    </Form>
  );
}
