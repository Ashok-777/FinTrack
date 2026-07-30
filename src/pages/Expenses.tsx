import { useState, useMemo } from 'react';
import {
  Search, Filter, Plus, Edit2, Trash2, ArrowUpDown,
  ArrowUp, ArrowDown, Receipt, ChevronDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatCurrency, CATEGORY_COLORS, formatDate } from '@/lib/utils';
import { EXPENSE_CATEGORIES, PAYMENT_MODES } from '@/constants/categories';
import AddExpenseModal from '@/components/features/AddExpenseModal';
import AddIncomeModal from '@/components/features/AddIncomeModal';
import EmptyState from '@/components/features/EmptyState';
import type { Expense, ExpenseCategory, PaymentMode } from '@/types/finance';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { getCurrentMonthStr, getMonthlyExpenses, getMonthlyIncome } from '@/lib/storage';

type SortKey = 'date' | 'amount' | 'category';
type SortDir = 'asc' | 'desc';

export default function Expenses() {
  const { store } = useFinanceStore();
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterMode, setFilterMode] = useState<string>('all');
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [activeTab, setActiveTab] = useState<'expenses' | 'income'>('expenses');

  const currentMonth = getCurrentMonthStr();
  const thisMonthExpenses = getMonthlyExpenses(store.expenses, currentMonth);
  const thisMonthIncome = getMonthlyIncome(store.incomes, currentMonth);

  // Get available months
  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    store.expenses.forEach(e => {
      const d = new Date(e.date);
      months.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    });
    return Array.from(months).sort().reverse();
  }, [store.expenses]);

  const filteredExpenses = useMemo(() => {
    let result = [...store.expenses];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.category.toLowerCase().includes(q) ||
        e.subcategory.toLowerCase().includes(q) ||
        (e.notes ?? '').toLowerCase().includes(q)
      );
    }

    if (filterCategory !== 'all') {
      result = result.filter(e => e.category === filterCategory);
    }

    if (filterMode !== 'all') {
      result = result.filter(e => e.mode === filterMode);
    }

    if (filterMonth !== 'all') {
      result = result.filter(e => {
        const d = new Date(e.date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === filterMonth;
      });
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') cmp = new Date(a.date).getTime() - new Date(b.date).getTime();
      if (sortKey === 'amount') cmp = a.amount - b.amount;
      if (sortKey === 'category') cmp = a.category.localeCompare(b.category);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [store.expenses, search, filterCategory, filterMode, filterMonth, sortKey, sortDir]);

  const filteredIncomes = useMemo(() => {
    return [...store.incomes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [store.incomes]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const handleDeleteExpense = (id: string) => {
    dispatchUpdate(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));
    toast.success('Expense deleted');
  };

  const handleDeleteIncome = (id: string) => {
    dispatchUpdate(s => ({ ...s, incomes: s.incomes.filter(i => i.id !== id) }));
    toast.success('Income deleted');
  };

  const totalFiltered = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'This Month Expenses', value: thisMonthExpenses, color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-950/30' },
          { label: 'This Month Income', value: thisMonthIncome, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
          { label: 'Total Expenses', value: store.expenses.reduce((s, e) => s + e.amount, 0), color: 'text-primary', bg: 'bg-primary/5' },
          { label: 'Total Income', value: store.incomes.reduce((s, i) => s + i.amount, 0), color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-950/30' },
        ].map(card => (
          <div key={card.label} className={cn('bg-card rounded-2xl p-4 card-shadow')}>
            <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
            <p className={cn('text-xl font-bold', card.color)}>{formatCurrency(card.value)}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="bg-card rounded-2xl p-5 card-shadow">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
          <div className="flex bg-muted rounded-xl p-1 gap-1">
            {(['expenses', 'income'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                  activeTab === tab ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {tab === 'expenses' ? 'Expenses' : 'Income'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button size="sm" onClick={() => setShowAddExpense(true)} className="gap-1.5 h-8">
              <Plus size={13} /> Expense
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowAddIncome(true)} className="gap-1.5 h-8 border-emerald-500 text-emerald-600 hover:bg-emerald-50">
              <Plus size={13} /> Income
            </Button>
          </div>
        </div>

        {activeTab === 'expenses' && (
          <>
            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-4">
              <div className="relative flex-1 min-w-44">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search expenses..."
                  className="pl-9 h-8 text-xs"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-36 h-8 text-xs"><SelectValue placeholder="Category" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {EXPENSE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterMode} onValueChange={setFilterMode}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue placeholder="Mode" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Modes</SelectItem>
                  {PAYMENT_MODES.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterMonth} onValueChange={setFilterMonth}>
                <SelectTrigger className="w-32 h-8 text-xs"><SelectValue placeholder="Month" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  {availableMonths.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            {filteredExpenses.length > 0 && (
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">{filteredExpenses.length} record(s)</p>
                <p className="text-xs font-semibold text-foreground">Total: {formatCurrency(totalFiltered)}</p>
              </div>
            )}

            {filteredExpenses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-muted-foreground border-b border-border">
                      <th className="text-left py-2.5 pr-3 font-medium">#</th>
                      <th className="text-left py-2.5 pr-3 font-medium cursor-pointer hover:text-foreground" onClick={() => handleSort('amount')}>
                        <span className="flex items-center gap-1">
                          Amount
                          {sortKey === 'amount' ? (sortDir === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />) : <ArrowUpDown size={10} />}
                        </span>
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium cursor-pointer hover:text-foreground" onClick={() => handleSort('category')}>
                        <span className="flex items-center gap-1">
                          Category
                          {sortKey === 'category' ? (sortDir === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />) : <ArrowUpDown size={10} />}
                        </span>
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium hidden sm:table-cell">Sub Category</th>
                      <th className="text-left py-2.5 pr-3 font-medium cursor-pointer hover:text-foreground hidden md:table-cell" onClick={() => handleSort('date')}>
                        <span className="flex items-center gap-1">
                          Date
                          {sortKey === 'date' ? (sortDir === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />) : <ArrowUpDown size={10} />}
                        </span>
                      </th>
                      <th className="text-left py-2.5 pr-3 font-medium hidden md:table-cell">Mode</th>
                      <th className="text-left py-2.5 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {filteredExpenses.map((expense, i) => (
                      <tr key={expense.id} className="hover:bg-accent/40 transition-colors group">
                        <td className="py-3 pr-3 text-muted-foreground">{i + 1}</td>
                        <td className="py-3 pr-3 font-bold text-foreground">{formatCurrency(expense.amount)}</td>
                        <td className="py-3 pr-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                            style={{ background: `${CATEGORY_COLORS[expense.category]}20`, color: CATEGORY_COLORS[expense.category] }}>
                            {expense.category}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-muted-foreground hidden sm:table-cell">{expense.subcategory}</td>
                        <td className="py-3 pr-3 text-muted-foreground hidden md:table-cell">{formatDate(expense.date)}</td>
                        <td className="py-3 pr-3 hidden md:table-cell">
                          <span className="px-2 py-0.5 bg-muted rounded-full text-[10px] font-medium">{expense.mode}</span>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => setEditExpense(expense)}
                              className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(expense.id)}
                              className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<Receipt size={28} />}
                title="No expenses found"
                description={search || filterCategory !== 'all' ? 'Try adjusting your filters' : 'Add your first expense to get started'}
                action={
                  <Button size="sm" onClick={() => setShowAddExpense(true)}>
                    <Plus size={14} className="mr-1" /> Add Expense
                  </Button>
                }
              />
            )}
          </>
        )}

        {activeTab === 'income' && (
          <>
            {filteredIncomes.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-muted-foreground border-b border-border">
                      <th className="text-left py-2.5 pr-3 font-medium">#</th>
                      <th className="text-left py-2.5 pr-3 font-medium">Amount</th>
                      <th className="text-left py-2.5 pr-3 font-medium">Source</th>
                      <th className="text-left py-2.5 pr-3 font-medium hidden sm:table-cell">Description</th>
                      <th className="text-left py-2.5 pr-3 font-medium hidden md:table-cell">Date</th>
                      <th className="text-left py-2.5 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {filteredIncomes.map((income, i) => (
                      <tr key={income.id} className="hover:bg-accent/40 transition-colors group">
                        <td className="py-3 pr-3 text-muted-foreground">{i + 1}</td>
                        <td className="py-3 pr-3 font-bold text-emerald-600">{formatCurrency(income.amount)}</td>
                        <td className="py-3 pr-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400">
                            {income.source}
                          </span>
                        </td>
                        <td className="py-3 pr-3 text-muted-foreground hidden sm:table-cell">{income.description}</td>
                        <td className="py-3 pr-3 text-muted-foreground hidden md:table-cell">{formatDate(income.date)}</td>
                        <td className="py-3">
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleDeleteIncome(income.id)}
                              className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<Receipt size={28} />}
                title="No income records"
                description="Track your income by adding salary, freelance, and other earnings"
                action={
                  <Button size="sm" onClick={() => setShowAddIncome(true)} className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus size={14} className="mr-1" /> Add Income
                  </Button>
                }
              />
            )}
          </>
        )}
      </div>

      {showAddExpense && <AddExpenseModal onClose={() => setShowAddExpense(false)} />}
      {showAddIncome && <AddIncomeModal onClose={() => setShowAddIncome(false)} />}
      {editExpense && (
        <AddExpenseModal
          onClose={() => setEditExpense(null)}
          editExpense={editExpense}
        />
      )}
    </div>
  );
}
