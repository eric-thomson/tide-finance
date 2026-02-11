import React, { createContext, useContext, useState, useEffect } from 'react';
import { startOfMonth, subMonths, format, addMonths } from 'date-fns';

// Types
export type TransactionType = 'income' | 'expense';
export type AccountType = 'checking' | 'savings' | 'credit' | 'investment';

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
}

export interface Transaction {
  id: string;
  date: Date;
  amount: number;
  description: string;
  category: string;
  type: TransactionType;
  accountId: string;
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

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: Date;
  type: 'info' | 'warning' | 'alert';
  read: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  currency: string;
  linkedUser?: {
    name: string;
    email: string;
    status: 'pending' | 'active';
  };
}

interface FinancialContextType {
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  accounts: Account[];
  notifications: Notification[];
  profile: UserProfile;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (budget: Omit<Budget, 'id' | 'spent'>) => void;
  updateBudget: (id: string, updates: Partial<Budget>) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoalAmount: (id: string, amount: number) => void;
  addAccount: (account: Omit<Account, 'id'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  markNotificationAsRead: (id: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

// Mock Data
const currentMonth = format(new Date(), 'yyyy-MM');
const prevMonth = format(subMonths(new Date(), 1), 'yyyy-MM');

const MOCK_ACCOUNTS: Account[] = [
  { id: 'acc1', name: 'Main Checking', type: 'checking', balance: 5420.50, color: 'var(--chart-1)' },
  { id: 'acc2', name: 'Rainy Day Savings', type: 'savings', balance: 12800.00, color: 'var(--chart-2)' },
];

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', date: new Date(), amount: 2500, description: 'Paycheck', category: 'Salary', type: 'income', accountId: 'acc1' },
  { id: '2', date: new Date(), amount: 1200, description: 'Rent', category: 'Housing', type: 'expense', accountId: 'acc1' },
  { id: '3', date: subMonths(new Date(), 0), amount: 150, description: 'Grocery Run', category: 'Food', type: 'expense', accountId: 'acc1' },
  { id: '4', date: subMonths(new Date(), 0), amount: 45, description: 'Coffee Shop', category: 'Dining', type: 'expense', accountId: 'acc1' },
  { id: '5', date: subMonths(new Date(), 0), amount: 60, description: 'Gas', category: 'Transportation', type: 'expense', accountId: 'acc1' },
  { id: '6', date: subMonths(new Date(), 0), amount: 120, description: 'Electric Bill', category: 'Utilities', type: 'expense', accountId: 'acc1' },
  { id: '7', date: subMonths(new Date(), 1), amount: 2500, description: 'Paycheck', category: 'Salary', type: 'income', accountId: 'acc1' },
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

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: 'n1', title: 'Low Balance Alert', message: 'Your Main Checking account is below $500.', date: new Date(), type: 'warning', read: false },
  { id: 'n2', title: 'Bill Due Tomorrow', message: 'Electric Bill ($120) is due in 24 hours.', date: new Date(), type: 'alert', read: false },
  { id: 'n3', title: 'Budget Reached', message: 'You have reached 100% of your Housing budget.', date: subMonths(new Date(), 0), type: 'info', read: true },
  { id: 'n4', title: 'Unusual Spending', message: 'A transaction of $450 was detected at "Apple Store".', date: subMonths(new Date(), 0), type: 'warning', read: false },
];

const MOCK_PROFILE: UserProfile = {
  name: 'Alex Coastal',
  email: 'alex@tide.app',
  currency: 'USD',
};

export function FinancialProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [budgets, setBudgets] = useState<Budget[]>(MOCK_BUDGETS);
  const [goals, setGoals] = useState<Goal[]>(MOCK_GOALS);
  const [accounts, setAccounts] = useState<Account[]>(MOCK_ACCOUNTS);
  const [notifications, setNotifications] = useState<Notification[]>(MOCK_NOTIFICATIONS);
  const [profile, setProfile] = useState<UserProfile>(MOCK_PROFILE);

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
    // Only update if values actually changed to avoid infinite loop
    if (JSON.stringify(newBudgets) !== JSON.stringify(budgets)) {
      setBudgets(newBudgets);
    }
  }, [transactions, budgets]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: Math.random().toString(36).substr(2, 9) };
    setTransactions([newTransaction, ...transactions]);
    
    // Update account balance
    setAccounts(prev => prev.map(acc => {
      if (acc.id === transaction.accountId) {
        const adjustment = transaction.type === 'income' ? transaction.amount : -transaction.amount;
        return { ...acc, balance: acc.balance + adjustment };
      }
      return acc;
    }));
  };

  const deleteTransaction = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
      setAccounts(prev => prev.map(acc => {
        if (acc.id === transaction.accountId) {
          const adjustment = transaction.type === 'income' ? -transaction.amount : transaction.amount;
          return { ...acc, balance: acc.balance + adjustment };
        }
        return acc;
      }));
    }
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

  const addAccount = (account: Omit<Account, 'id'>) => {
    const newAccount = { ...account, id: Math.random().toString(36).substr(2, 9) };
    setAccounts([...accounts, newAccount]);
  };

  const updateAccount = (id: string, updates: Partial<Account>) => {
    setAccounts(accounts.map(acc => acc.id === id ? { ...acc, ...updates } : acc));
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  return (
    <FinancialContext.Provider value={{
      transactions,
      budgets,
      goals,
      accounts,
      notifications,
      profile,
      addTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      addGoal,
      updateGoalAmount,
      addAccount,
      updateAccount,
      markNotificationAsRead,
      updateProfile,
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
