export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'Bank Transfer' | 'Credit Card' | 'Net Banking' | 'Wallet';

export type ExpenseCategory =
  | 'Food & Grocery'
  | 'Shopping'
  | 'Transport'
  | 'Entertainment'
  | 'Health & Medical'
  | 'Education'
  | 'Investment'
  | 'Bill & Subscription'
  | 'Travel'
  | 'Housing'
  | 'Personal Care'
  | 'Gifts & Donations'
  | 'Miscellaneous';

export type IncomeSource = 'Salary' | 'Freelance' | 'Business' | 'Investment Returns' | 'Rental' | 'Gift' | 'Bonus' | 'Other';

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  subcategory: string;
  date: string; // ISO string
  mode: PaymentMode;
  notes?: string;
  tags?: string[];
  accountId?: string;
}

export interface Income {
  id: string;
  amount: number;
  source: IncomeSource;
  description: string;
  date: string;
  notes?: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingCycle: 'monthly' | 'yearly' | 'weekly';
  category: string;
  renewalDate: string;
  logo?: string;
  color?: string;
  isActive: boolean;
  notes?: string;
}

export interface Investment {
  id: string;
  name: string;
  type: 'Stocks' | 'Mutual Funds' | 'Fixed Deposit' | 'PPF' | 'NPS' | 'Crypto' | 'Real Estate' | 'Gold' | 'Bonds' | 'Other';
  investedAmount: number;
  currentValue: number;
  startDate: string;
  notes?: string;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  color?: string;
  icon?: string;
  notes?: string;
}

export interface Card {
  id: string;
  name: string;
  bank: string;
  type: 'Credit' | 'Debit' | 'Prepaid';
  lastFour: string;
  balance?: number;
  creditLimit?: number;
  dueDate?: string;
  color?: string;
  network?: 'Visa' | 'Mastercard' | 'RuPay' | 'Amex';
}

export interface Budget {
  id: string;
  category: ExpenseCategory;
  amount: number;
  month: string; // YYYY-MM
  spent: number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  currency: string;
  theme: 'light' | 'dark' | 'system';
  accountBalance: number;
  savingsBalance: number;
  locale: string;
}

export interface Notification {
  id: string;
  type: 'bill' | 'budget' | 'goal' | 'insight' | 'subscription' | 'warning';
  title: string;
  message: string;
  date: string;
  isRead: boolean;
}

export interface FinanceStore {
  expenses: Expense[];
  incomes: Income[];
  subscriptions: Subscription[];
  investments: Investment[];
  goals: FinancialGoal[];
  cards: Card[];
  budgets: Budget[];
  notifications: Notification[];
  profile: UserProfile;
  aiChats: AIMessage[];
}

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface MonthlyStats {
  month: string;
  totalExpenses: number;
  totalIncome: number;
  savings: number;
}
