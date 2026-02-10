import React, { createContext, useContext, useState, useEffect } from 'react';
import { startOfMonth, subMonths, format, addMonths } from 'date-fns';

// Types
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: Date;
  amount: number;
  description: string;
  category: string;
  type: TransactionType;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number; // Calculated from transactions
  color: string;
  month: string; // ISO format: yyyy-MM
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  icon: string;
}

interface FinancialContextType {
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoalAmount: (id: string, amount: number) => void;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

// Mock Data
const currentMonth = format(new Date(), 'yyyy-MM');
const prevMonth = format(subMonths(new Date(), 1), 'yyyy-MM');

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', date: new Date(), amount: 2500, description: 'Paycheck', category: 'Salary', type: 'income' },
  { id: '2', date: new Date(), amount: 1200, description: 'Rent', category: 'Housing', type: 'expense' },
  { id: '3', date: subMonths(new Date(), 0), amount: 150, description: 'Grocery Run', category: 'Food', type: 'expense' },
  { id: '4', date: subMonths(new Date(), 0), amount: 45, description: 'Coffee Shop', category: 'Dining', type: 'expense' },
  { id: '5', date: subMonths(new Date(), 0), amount: 60, description: 'Gas', category: 'Transportation', type: 'expense' },
  { id: '6', date: subMonths(new Date(), 0), amount: 120, description: 'Electric Bill', category: 'Utilities', type: 'expense' },
  { id: '7', date: subMonths(new Date(), 1), amount: 2500, description: 'Paycheck', category: 'Salary', type: 'income' },
];

const MOCK_BUDGETS: Budget[] = [
  { id: '1', category: 'Housing', limit: 1200, spent: 1200, color: 'var(--chart-1)', month: currentMonth },
  { id: '2', category: 'Food', limit: 400, spent: 150, color: 'var(--chart-2)', month: currentMonth },
  { id: '3', category: 'Transportation', limit: 200, spent: 60, color: 'var(--chart-3)', month: currentMonth },
  { id: '4', category: 'Entertainment', limit: 150, spent: 0, color: 'var(--chart-4)', month: currentMonth },
  { id: '5', category: 'Food', limit: 350, spent: 300, color: 'var(--chart-2)', month: prevMonth },
];

const MOCK_GOALS: Goal[] = [
  { id: '1', name: 'Bali Vacation', targetAmount: 3000, currentAmount: 1250, deadline: new Date(2026, 11, 25), icon: '🌴' },
  { id: '2', name: 'New Laptop', targetAmount: 2000, currentAmount: 800, deadline: new Date(2026, 5, 15), icon: '💻' },
  { id: '3', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 4500, deadline: new Date(2027, 0, 1), icon: '🛡️' },
];

export function FinancialProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [budgets, setBudgets] = useState<Budget[]>(MOCK_BUDGETS);
  const [goals, setGoals] = useState<Goal[]>(MOCK_GOALS);

  // Calculate derived state
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpenses;

  // Recalculate budget spent when transactions change
  useEffect(() => {
    const newBudgets = budgets.map(budget => {
      const spent = transactions
        .filter(t => {
          const tMonth = format(t.date, 'yyyy-MM');
          return t.type === 'expense' && t.category === budget.category && tMonth === budget.month;
        })
        .reduce((sum, t) => sum + t.amount, 0);
      return { ...budget, spent };
    });
    // Only update if values actually changed to avoid infinite loop (simplified check)
    if (JSON.stringify(newBudgets) !== JSON.stringify(budgets)) {
      setBudgets(newBudgets);
    }
  }, [transactions, budgets]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: Math.random().toString(36).substr(2, 9) };
    setTransactions([newTransaction, ...transactions]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addBudget = (budget: Omit<Budget, 'id' | 'spent'>) => {
    const newBudget = { ...budget, id: Math.random().toString(36).substr(2, 9), spent: 0 };
    setBudgets([...budgets, newBudget]);
  };

  const updateBudget = (id: string, updates: Partial<Budget>) => {
    setBudgets(budgets.map(b => b.id === id ? { ...b, ...updates } : b));
  };

  const addGoal = (goal: Omit<Goal, 'id'>) => {
    const newGoal = { ...goal, id: Math.random().toString(36).substr(2, 9) };
    setGoals([...goals, newGoal]);
  };

  const updateGoalAmount = (id: string, amount: number) => {
    setGoals(goals.map(g => g.id === id ? { ...g, currentAmount: amount } : g));
  };

  return (
    <FinancialContext.Provider value={{
      transactions,
      budgets,
      goals,
      addTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      addGoal,
      updateGoalAmount,
      totalIncome,
      totalExpenses,
      netSavings
    }}>
      {children}
    </FinancialContext.Provider>
  );
}

export function useFinancial() {
  const context = useContext(FinancialContext);
  if (context === undefined) {
    throw new Error('useFinancial must be used within a FinancialProvider');
  }
  return context;
}
