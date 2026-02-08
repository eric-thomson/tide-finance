import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function Transactions() {
  const { transactions, deleteTransaction } = useFinancial();

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif font-bold text-primary mb-2">Transactions</h2>
        <p className="text-muted-foreground">Manage your income and expenses.</p>
      </div>

      <Card className="glass-card border-none">
        <CardHeader>
          <CardTitle className="font-serif">History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-b border-white/20">
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t.id} className="hover:bg-white/40 border-b border-white/10 transition-colors">
                  <TableCell className="font-medium">{format(t.date, 'MMM dd, yyyy')}</TableCell>
                  <TableCell>{t.description}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-white/50 border-white/40 font-normal">
                      {t.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className={t.type === 'income' ? 'text-emerald-600 font-medium' : 'text-rose-500 font-medium'}>
                      {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell className={`text-right font-semibold ${t.type === 'income' ? 'text-emerald-600' : ''}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => deleteTransaction(t.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
