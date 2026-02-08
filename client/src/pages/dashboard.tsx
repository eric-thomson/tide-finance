import { useFinancial } from "@/lib/financial-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { format, subDays } from "date-fns";
import { TrendingUp, TrendingDown, DollarSign, Wallet } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { totalIncome, totalExpenses, netSavings, transactions, budgets } = useFinancial();

  // Prepare chart data (last 7 days)
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayTransactions = transactions.filter(t => 
      format(t.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
    );
    return {
      name: format(date, 'EEE'),
      income: dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
      expense: dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
    };
  });

  const StatCard = ({ title, value, icon: Icon, trend, trendLabel, colorClass }: any) => (
    <Card className="glass-card border-none overflow-hidden relative">
      <div className={`absolute top-0 right-0 p-4 opacity-10 ${colorClass}`}>
        <Icon className="w-24 h-24" />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-serif font-bold mb-1">{value}</div>
        <div className="flex items-center text-xs text-muted-foreground gap-1">
          {trend === 'up' ? <TrendingUp className="w-3 h-3 text-green-500" /> : <TrendingDown className="w-3 h-3 text-red-500" />}
          <span className={trend === 'up' ? "text-green-600" : "text-red-500"}>{trendLabel}</span>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-serif font-bold text-primary mb-2">Welcome Back</h2>
        <p className="text-muted-foreground">Here's your financial wellness overview for today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Income" 
          value={`$${totalIncome.toLocaleString()}`} 
          icon={DollarSign} 
          trend="up" 
          trendLabel="+12% from last month"
          colorClass="text-emerald-500"
        />
        <StatCard 
          title="Expenses" 
          value={`$${totalExpenses.toLocaleString()}`} 
          icon={TrendingDown} 
          trend="down" 
          trendLabel="+4% from last month"
          colorClass="text-rose-500"
        />
        <StatCard 
          title="Net Savings" 
          value={`$${netSavings.toLocaleString()}`} 
          icon={Wallet} 
          trend={netSavings > 0 ? "up" : "down"} 
          trendLabel="Saving rate: 18%"
          colorClass="text-blue-500"
        />
        <StatCard 
          title="Budget Status" 
          value="On Track" 
          icon={TrendingUp} 
          trend="up" 
          trendLabel="3 budgets remaining"
          colorClass="text-amber-500"
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid gap-4 md:grid-cols-7">
        <Card className="col-span-4 glass-card border-none">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-primary">Cash Flow</CardTitle>
            <CardDescription>Income vs Expenses over the last 7 days</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--destructive)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--destructive)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: '#333' }}
                />
                <Area type="monotone" dataKey="income" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="expense" stroke="var(--destructive)" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-3 glass-card border-none">
          <CardHeader>
            <CardTitle className="font-serif text-xl text-primary">Budget Usage</CardTitle>
            <CardDescription>Top spending categories</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {budgets.slice(0, 4).map((budget) => {
                const percentage = Math.min(100, (budget.spent / budget.limit) * 100);
                return (
                  <div key={budget.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{budget.category}</span>
                      <span className="text-muted-foreground">${budget.spent} / ${budget.limit}</span>
                    </div>
                    <div className="h-2 w-full bg-secondary/30 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full rounded-full" 
                        style={{ backgroundColor: budget.color }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="glass-card border-none">
        <CardHeader>
          <CardTitle className="font-serif text-xl text-primary">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${t.type === 'income' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                    {t.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{t.description}</p>
                    <p className="text-xs text-muted-foreground">{format(t.date, 'MMM dd, yyyy')} • {t.category}</p>
                  </div>
                </div>
                <div className={`font-semibold ${t.type === 'income' ? 'text-emerald-600' : 'text-foreground'}`}>
                  {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
