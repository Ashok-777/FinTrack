import type { FinanceStore, UserProfile, Expense, Income, Subscription, Investment, FinancialGoal, Card, Budget, Notification, AIMessage } from '@/types/finance';

const STORE_KEY = 'fintrack_v1';

const DEFAULT_PROFILE: UserProfile = {
  name: 'User',
  email: 'user@example.com',
  currency: '₹',
  theme: 'light',
  accountBalance: 0,
  savingsBalance: 0,
  locale: 'en-IN',
};

const DEFAULT_STORE: FinanceStore = {
  expenses: [],
  incomes: [],
  subscriptions: [],
  investments: [],
  goals: [],
  cards: [],
  budgets: [],
  notifications: [],
  profile: DEFAULT_PROFILE,
  aiChats: [],
};

export function loadStore(): FinanceStore {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { ...DEFAULT_STORE, profile: { ...DEFAULT_PROFILE } };
    const parsed = JSON.parse(raw) as Partial<FinanceStore>;
    return {
      expenses: parsed.expenses ?? [],
      incomes: parsed.incomes ?? [],
      subscriptions: parsed.subscriptions ?? [],
      investments: parsed.investments ?? [],
      goals: parsed.goals ?? [],
      cards: parsed.cards ?? [],
      budgets: parsed.budgets ?? [],
      notifications: parsed.notifications ?? [],
      profile: { ...DEFAULT_PROFILE, ...(parsed.profile ?? {}) },
      aiChats: parsed.aiChats ?? [],
    };
  } catch {
    return { ...DEFAULT_STORE, profile: { ...DEFAULT_PROFILE } };
  }
}

export function saveStore(store: FinanceStore): void {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (e) {
    console.error('Failed to save store:', e);
  }
}

export function updateStore(updater: (store: FinanceStore) => FinanceStore): FinanceStore {
  const current = loadStore();
  const updated = updater(current);
  saveStore(updated);
  return updated;
}

export function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

// Expense operations
export const expenseOps = {
  add: (expense: Omit<Expense, 'id'>): Expense => {
    const newExpense: Expense = { ...expense, id: generateId() };
    updateStore(s => ({ ...s, expenses: [newExpense, ...s.expenses] }));
    return newExpense;
  },
  update: (id: string, updates: Partial<Expense>): void => {
    updateStore(s => ({
      ...s,
      expenses: s.expenses.map(e => e.id === id ? { ...e, ...updates } : e),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));
  },
};

// Income operations
export const incomeOps = {
  add: (income: Omit<Income, 'id'>): Income => {
    const newIncome: Income = { ...income, id: generateId() };
    updateStore(s => ({ ...s, incomes: [newIncome, ...s.incomes] }));
    return newIncome;
  },
  update: (id: string, updates: Partial<Income>): void => {
    updateStore(s => ({
      ...s,
      incomes: s.incomes.map(i => i.id === id ? { ...i, ...updates } : i),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, incomes: s.incomes.filter(i => i.id !== id) }));
  },
};

// Subscription operations
export const subscriptionOps = {
  add: (sub: Omit<Subscription, 'id'>): Subscription => {
    const newSub: Subscription = { ...sub, id: generateId() };
    updateStore(s => ({ ...s, subscriptions: [newSub, ...s.subscriptions] }));
    return newSub;
  },
  update: (id: string, updates: Partial<Subscription>): void => {
    updateStore(s => ({
      ...s,
      subscriptions: s.subscriptions.map(sub => sub.id === id ? { ...sub, ...updates } : sub),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, subscriptions: s.subscriptions.filter(sub => sub.id !== id) }));
  },
};

// Investment operations
export const investmentOps = {
  add: (inv: Omit<Investment, 'id'>): Investment => {
    const newInv: Investment = { ...inv, id: generateId() };
    updateStore(s => ({ ...s, investments: [newInv, ...s.investments] }));
    return newInv;
  },
  update: (id: string, updates: Partial<Investment>): void => {
    updateStore(s => ({
      ...s,
      investments: s.investments.map(i => i.id === id ? { ...i, ...updates } : i),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, investments: s.investments.filter(i => i.id !== id) }));
  },
};

// Goal operations
export const goalOps = {
  add: (goal: Omit<FinancialGoal, 'id'>): FinancialGoal => {
    const newGoal: FinancialGoal = { ...goal, id: generateId() };
    updateStore(s => ({ ...s, goals: [newGoal, ...s.goals] }));
    return newGoal;
  },
  update: (id: string, updates: Partial<FinancialGoal>): void => {
    updateStore(s => ({
      ...s,
      goals: s.goals.map(g => g.id === id ? { ...g, ...updates } : g),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) }));
  },
};

// Card operations
export const cardOps = {
  add: (card: Omit<Card, 'id'>): Card => {
    const newCard: Card = { ...card, id: generateId() };
    updateStore(s => ({ ...s, cards: [newCard, ...s.cards] }));
    return newCard;
  },
  update: (id: string, updates: Partial<Card>): void => {
    updateStore(s => ({
      ...s,
      cards: s.cards.map(c => c.id === id ? { ...c, ...updates } : c),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, cards: s.cards.filter(c => c.id !== id) }));
  },
};

// Budget operations
export const budgetOps = {
  upsert: (budget: Omit<Budget, 'id' | 'spent'>): void => {
    updateStore(s => {
      const existing = s.budgets.find(b => b.category === budget.category && b.month === budget.month);
      const expenses = s.expenses.filter(e => {
        const d = new Date(e.date);
        const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        return e.category === budget.category && monthStr === budget.month;
      });
      const spent = expenses.reduce((sum, e) => sum + e.amount, 0);
      if (existing) {
        return {
          ...s,
          budgets: s.budgets.map(b =>
            b.id === existing.id ? { ...b, amount: budget.amount, spent } : b
          ),
        };
      }
      return {
        ...s,
        budgets: [...s.budgets, { ...budget, id: generateId(), spent }],
      };
    });
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, budgets: s.budgets.filter(b => b.id !== id) }));
  },
};

// Profile operations
export const profileOps = {
  update: (updates: Partial<UserProfile>): void => {
    updateStore(s => ({ ...s, profile: { ...s.profile, ...updates } }));
  },
};

// Notification operations
export const notificationOps = {
  add: (notif: Omit<Notification, 'id'>): void => {
    updateStore(s => ({
      ...s,
      notifications: [{ ...notif, id: generateId() }, ...s.notifications].slice(0, 50),
    }));
  },
  markRead: (id: string): void => {
    updateStore(s => ({
      ...s,
      notifications: s.notifications.map(n => n.id === id ? { ...n, isRead: true } : n),
    }));
  },
  markAllRead: (): void => {
    updateStore(s => ({
      ...s,
      notifications: s.notifications.map(n => ({ ...n, isRead: true })),
    }));
  },
  delete: (id: string): void => {
    updateStore(s => ({ ...s, notifications: s.notifications.filter(n => n.id !== id) }));
  },
};

// AI chat operations
export const aiChatOps = {
  add: (message: Omit<AIMessage, 'id'>): AIMessage => {
    const newMsg: AIMessage = { ...message, id: generateId() };
    updateStore(s => ({ ...s, aiChats: [...s.aiChats, newMsg].slice(-100) }));
    return newMsg;
  },
  clear: (): void => {
    updateStore(s => ({ ...s, aiChats: [] }));
  },
};

// Computed helpers
export function getMonthlyExpenses(expenses: Expense[], monthStr: string): number {
  return expenses
    .filter(e => {
      const d = new Date(e.date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === monthStr;
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlyIncome(incomes: Income[], monthStr: string): number {
  return incomes
    .filter(i => {
      const d = new Date(i.date);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === monthStr;
    })
    .reduce((sum, i) => sum + i.amount, 0);
}

export function getCurrentMonthStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getCategoryExpenses(expenses: Expense[], monthStr?: string): Record<string, number> {
  const filtered = monthStr
    ? expenses.filter(e => {
        const d = new Date(e.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === monthStr;
      })
    : expenses;

  return filtered.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);
}

export function getLast6MonthsStats(expenses: Expense[], incomes: Income[]) {
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-IN', { month: 'short' });
    months.push({
      month: monthStr,
      label,
      expenses: getMonthlyExpenses(expenses, monthStr),
      income: getMonthlyIncome(incomes, monthStr),
    });
  }
  return months;
}

export function formatCurrency(amount: number, currency = '₹'): string {
  return `${currency}${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function getTotalInvestments(investments: Investment[]): number {
  return investments.reduce((sum, i) => sum + i.currentValue, 0);
}

export function getNetWorth(store: FinanceStore): number {
  return store.profile.accountBalance + store.profile.savingsBalance + getTotalInvestments(store.investments);
}
