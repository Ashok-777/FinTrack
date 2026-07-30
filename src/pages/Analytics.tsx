import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts';
import { BarChart3, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { getLast6MonthsStats, getCategoryExpenses, getCurrentMonthStr, getMonthlyExpenses, formatCurrency, generateId, budgetOps } from '@/lib/storage';
import { CATEGORY_COLORS, cn } from '@/lib/utils';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import EmptyState from '@/components/features/EmptyState';
import type { ExpenseCategory } from '@/types/finance';
import { toast } from 'sonner';

const PIE_COLORS = ['#4B6BFB','#10B981','#F59E0B','#8B5CF6','#F97316','#EC4899','#06B6D4','#EF4444','#14B8A6','#6366F1'];

export default function Analytics() {
  const { store } = useFinanceStore();
  const [budgetCategory, setBudgetCategory] = useState<ExpenseCategory>('Food & Grocery');
  const [budgetAmount, setBudgetAmount] = useState('');

  const currentMonth = getCurrentMonthStr();
  const last6 = useMemo(() => getLast6MonthsStats(store.expenses, store.incomes), [store.expenses, store.incomes]);
  const catBreakdown = useMemo(() => {
    const cats = getCategoryExpenses(store.expenses, currentMonth);
    return Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
  }, [store.expenses, currentMonth]);

  const savingsTrend = useMemo(() =>
    last6.map(m => ({ ...m, savings: Math.max(0, m.income - m.expenses) })),
    [last6]
  );

  const currentBudgets = useMemo(() => {
    return store.budgets
      .filter(b => b.month === currentMonth)
      .map(b => {
        const spent = getMonthlyExpenses(store.expenses.filter(e => e.category === b.category), currentMonth);
        return { ...b, spent, pct: b.amount > 0 ? Math.min(100, (spent / b.amount) * 100) : 0 };
      });
  }, [store.budgets, store.expenses, currentMonth]);

  const handleAddBudget = () => {
    if (!budgetAmount || isNaN(Number(budgetAmount)) || Number(budgetAmount) <= 0) {
      toast.error('Enter a valid budget amount');
      return;
    }
    dispatchUpdate(s => {
      const existing = s.budgets.find(b => b.category === budgetCategory && b.month === currentMonth);
      const spent = getMonthlyExpenses(s.expenses.filter(e => e.category === budgetCategory), currentMonth);
      if (existing) {
        return { ...s, budgets: s.budgets.map(b => b.id === existing.id ? { ...b, amount: Number(budgetAmount), spent } : b) };
      }
      return { ...s, budgets: [...s.budgets, { id: generateId(), category: budgetCategory, amount: Number(budgetAmount), month: currentMonth, spent }] };
    });
    toast.success('Budget set!');
    setBudgetAmount('');
  };

  const handleDeleteBudget = (id: string) => {
    dispatchUpdate(s => ({ ...s, budgets: s.budgets.filter(b => b.id !== id) }));
    toast.success('Budget removed');
  };

  const hasData = store.expenses.length > 0 || store.incomes.length > 0;

  if (!hasData) {
    return (
      <div className="bg-card rounded-2xl p-8 card-shadow">
        <EmptyState
          icon={<BarChart3 size={32} />}
          title="No data for analytics"
          description="Start adding expenses and income to see detailed analytics, charts, and budget tracking."
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <h3 className="font-semibold text-sm mb-4">Monthly Spending Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={last6} barSize={20} margin={{ left: -10 }}>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="expenses" fill="#4B6BFB" radius={[6,6,0,0]} name="Expenses" />
              <Bar dataKey="income" fill="#10B981" radius={[6,6,0,0]} name="Income" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-2xl p-5 card-shadow">
          <h3 className="font-semibold text-sm mb-4">Savings Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={savingsTrend} margin={{ left: -10 }}>
              <defs>
                <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`} />
              <Tooltip formatter={(v: number) => [formatCurrency(v), 'Savings']} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }} />
              <Area type="monotone" dataKey="savings" stroke="#10B981" fill="url(#savGrad)" strokeWidth={2.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category & Budget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Category Breakdown */}
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <h3 className="font-semibold text-sm mb-4">Category Breakdown (This Month)</h3>
          {catBreakdown.length > 0 ? (
            <>
              <PieChart width={220} height={180} style={{ margin: '0 auto' }}>
                <Pie data={catBreakdown} cx={110} cy={90} outerRadius={80} dataKey="value" paddingAngle={2}>
                  {catBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
              </PieChart>
              <div className="grid grid-cols-2 gap-1.5 mt-3">
                {catBreakdown.map((c, i) => (
                  <div key={c.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-[11px] text-muted-foreground truncate">{c.name}</span>
                    <span className="text-[11px] font-semibold ml-auto">₹{(c.value / 1000).toFixed(1)}k</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState icon={<BarChart3 size={24} />} title="No data" description="Add expenses to see category breakdown" className="py-6" />
          )}
        </div>

        {/* Budget Manager */}
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <h3 className="font-semibold text-sm mb-4">Budget Manager (This Month)</h3>
          <div className="flex gap-2 mb-4">
            <Select value={budgetCategory} onValueChange={v => setBudgetCategory(v as ExpenseCategory)}>
              <SelectTrigger className="text-xs h-8 flex-1"><SelectValue /></SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Input
              type="number"
              value={budgetAmount}
              onChange={e => setBudgetAmount(e.target.value)}
              placeholder="Budget ₹"
              className="w-28 h-8 text-xs"
            />
            <Button size="sm" className="h-8 px-3" onClick={handleAddBudget}>
              <Plus size={13} />
            </Button>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto scrollbar-thin">
            {currentBudgets.length > 0 ? currentBudgets.map(b => (
              <div key={b.id} className="group">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ background: CATEGORY_COLORS[b.category] }} />
                    <span className="text-xs font-medium">{b.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn('text-[11px] font-semibold', b.pct >= 100 ? 'text-destructive' : b.pct >= 80 ? 'text-orange-500' : 'text-muted-foreground')}>
                      {formatCurrency(b.spent)} / {formatCurrency(b.amount)}
                    </span>
                    <button onClick={() => handleDeleteBudget(b.id)} className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-destructive">
                      <Trash2 size={11} />
                    </button>
                  </div>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn('h-full rounded-full transition-all', b.pct >= 100 ? 'bg-destructive' : b.pct >= 80 ? 'bg-orange-500' : 'bg-primary')}
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
              </div>
            )) : (
              <p className="text-xs text-muted-foreground text-center py-4">No budgets set. Add your first budget above.</p>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Report Table */}
      <div className="bg-card rounded-2xl p-5 card-shadow">
        <h3 className="font-semibold text-sm mb-4">Monthly Financial Report</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-muted-foreground border-b border-border">
                <th className="text-left py-2 pr-4 font-medium">Month</th>
                <th className="text-left py-2 pr-4 font-medium">Income</th>
                <th className="text-left py-2 pr-4 font-medium">Expenses</th>
                <th className="text-left py-2 pr-4 font-medium">Savings</th>
                <th className="text-left py-2 font-medium">Savings Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {last6.map(m => {
                const savings = m.income - m.expenses;
                const rate = m.income > 0 ? (savings / m.income) * 100 : 0;
                return (
                  <tr key={m.month} className="hover:bg-accent/40">
                    <td className="py-2.5 pr-4 font-medium text-foreground">{m.label}</td>
                    <td className="py-2.5 pr-4 text-emerald-600 font-semibold">{formatCurrency(m.income)}</td>
                    <td className="py-2.5 pr-4 text-rose-500 font-semibold">{formatCurrency(m.expenses)}</td>
                    <td className={cn('py-2.5 pr-4 font-semibold', savings >= 0 ? 'text-primary' : 'text-destructive')}>{formatCurrency(Math.abs(savings))}</td>
                    <td className={cn('py-2.5 text-xs font-medium', rate >= 20 ? 'text-emerald-600' : rate >= 0 ? 'text-yellow-500' : 'text-destructive')}>
                      {rate.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
