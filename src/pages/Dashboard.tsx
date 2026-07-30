import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Wallet, TrendingUp, TrendingDown, Target, Plus, MoreHorizontal,
  Receipt, Repeat, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFinanceStore } from '@/hooks/useFinanceData';
import {
  getLast6MonthsStats, getCurrentMonthStr, getMonthlyExpenses,
  getMonthlyIncome, getCategoryExpenses, formatCurrency, getTotalInvestments
} from '@/lib/storage';
import { CATEGORY_COLORS, formatDate, getPercentageChange, clampPercentage } from '@/lib/utils';
import StatCard from '@/components/features/StatCard';
import AddExpenseModal from '@/components/features/AddExpenseModal';
import AddIncomeModal from '@/components/features/AddIncomeModal';
import EmptyState from '@/components/features/EmptyState';
import { cn } from '@/lib/utils';

const DONUT_COLORS = [
  '#4B6BFB', '#F59E0B', '#10B981', '#8B5CF6', '#F97316', '#14B8A6', '#EC4899'
];

export default function Dashboard() {
  const { store } = useFinanceStore();
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);

  const currentMonth = getCurrentMonthStr();
  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

  const thisMonthExpenses = useMemo(() => getMonthlyExpenses(store.expenses, currentMonth), [store.expenses, currentMonth]);
  const prevMonthExpenses = useMemo(() => getMonthlyExpenses(store.expenses, prevMonth), [store.expenses, prevMonth]);
  const thisMonthIncome = useMemo(() => getMonthlyIncome(store.incomes, currentMonth), [store.incomes, currentMonth]);
  const totalInvestment = useMemo(() => getTotalInvestments(store.investments), [store.investments]);

  const expenseChange = getPercentageChange(thisMonthExpenses, prevMonthExpenses);
  const last6Months = useMemo(() => getLast6MonthsStats(store.expenses, store.incomes), [store.expenses, store.incomes]);

  const categoryBreakdown = useMemo(() => {
    const cats = getCategoryExpenses(store.expenses, currentMonth);
    return Object.entries(cats)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([name, value]) => ({ name, value }));
  }, [store.expenses, currentMonth]);

  const recentExpenses = store.expenses.slice(0, 5);
  const recentSubscriptions = store.subscriptions.filter(s => s.isActive).slice(0, 5);

  const topGoal = store.goals[0];
  const goalProgress = topGoal
    ? clampPercentage(topGoal.currentAmount, topGoal.targetAmount)
    : 0;

  return (
    <div className="space-y-5">
      {/* Action Buttons */}
      <div className="flex items-center gap-3 flex-wrap">
        <Button onClick={() => setShowAddExpense(true)} size="sm" className="gap-1.5">
          <Plus size={15} /> Add Expense
        </Button>
        <Button onClick={() => setShowAddIncome(true)} size="sm" variant="outline" className="gap-1.5 border-emerald-500 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950">
          <Plus size={15} /> Add Income
        </Button>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Account Balance */}
        <StatCard
          title="Account Balance"
          value={formatCurrency(store.profile.accountBalance)}
          icon={<Wallet size={16} className="text-primary" />}
          iconBg="bg-primary/10"
          change={0}
          changeLabel="this month"
          footer={
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Savings</span>
              <span className="font-semibold">{formatCurrency(store.profile.savingsBalance)}</span>
            </div>
          }
        />

        {/* Monthly Expenses */}
        <StatCard
          title="Monthly Expenses"
          value={formatCurrency(thisMonthExpenses)}
          icon={<Receipt size={16} className="text-rose-500" />}
          iconBg="bg-rose-50 dark:bg-rose-950/50"
          change={-expenseChange}
          changeLabel="than last month"
        />

        {/* Total Investment */}
        <div className="bg-card rounded-2xl p-5 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center">
                <TrendingUp size={16} className="text-blue-500" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Total Investment</span>
            </div>
            <button className="p-1 rounded-lg hover:bg-accent text-muted-foreground">
              <MoreHorizontal size={15} />
            </button>
          </div>
          {store.investments.length > 0 ? (
            <>
              <div className="mb-2">
                <ResponsiveContainer width="100%" height={40}>
                  <BarChart data={store.investments.slice(0, 6).map(i => ({ v: i.currentValue }))}>
                    <Bar dataKey="v" fill="#4B6BFB" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xl font-bold text-foreground">{formatCurrency(totalInvestment)}</p>
              <div className="stat-badge-up mt-1.5">
                <TrendingUp size={10} />
                Portfolio value
              </div>
            </>
          ) : (
            <div>
              <p className="text-xl font-bold text-foreground">₹0.00</p>
              <p className="text-xs text-muted-foreground mt-1">No investments yet</p>
            </div>
          )}
        </div>

        {/* Goal */}
        <div className="bg-card rounded-2xl p-5 card-shadow card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-yellow-50 dark:bg-yellow-950/50 flex items-center justify-center">
                <Target size={16} className="text-yellow-500" />
              </div>
              <span className="text-sm font-medium text-muted-foreground">Goal</span>
            </div>
            <button className="p-1 rounded-lg hover:bg-accent text-muted-foreground">
              <MoreHorizontal size={15} />
            </button>
          </div>
          {topGoal ? (
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 flex-shrink-0">
                <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="20" fill="none" stroke="hsl(var(--muted))" strokeWidth="4" />
                  <circle
                    cx="24" cy="24" r="20" fill="none"
                    stroke="#F59E0B" strokeWidth="4"
                    strokeDasharray={`${(goalProgress / 100) * 125.6} 125.6`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold">{Math.round(goalProgress)}%</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">{topGoal.name}</p>
                <p className="text-[11px] text-muted-foreground">Required: {formatCurrency(topGoal.targetAmount)}</p>
                <p className="text-[11px] text-emerald-600">Saved: {formatCurrency(topGoal.currentAmount)}</p>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-foreground">No goals yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Set your first financial goal</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Monthly Expenses Chart */}
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center">
                <Receipt size={14} className="text-rose-500" />
              </div>
              <h3 className="font-semibold text-sm">Monthly Expenses</h3>
            </div>
            <div className="flex items-center gap-2">
              {expenseChange !== 0 && (
                <div className={expenseChange > 0 ? 'stat-badge-down' : 'stat-badge-up'}>
                  {expenseChange > 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
                  {Math.abs(expenseChange).toFixed(1)}% vs last month
                </div>
              )}
            </div>
          </div>

          {last6Months.some(m => m.expenses > 0) ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={last6Months} barSize={24} margin={{ left: -10 }}>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Expenses']}
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }}
                />
                <Bar dataKey="expenses" fill="#4B6BFB" radius={[6, 6, 0, 0]}
                  background={{ fill: 'hsl(var(--muted))', radius: 6 }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState
              icon={<Receipt size={24} />}
              title="No expense data"
              description="Add your expenses to see monthly trends"
              className="py-8"
            />
          )}
        </div>

        {/* Category Breakdown */}
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Target size={14} className="text-primary" />
              </div>
              <h3 className="font-semibold text-sm">Top Category</h3>
            </div>
          </div>

          {categoryBreakdown.length > 0 ? (
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <PieChart width={160} height={160}>
                  <Pie
                    data={categoryBreakdown}
                    cx={80} cy={80}
                    innerRadius={48} outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryBreakdown.map((_, i) => (
                      <Cell key={i} fill={DONUT_COLORS[i % DONUT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`]} contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
                </PieChart>
              </div>
              <div className="flex-1 space-y-2 min-w-0">
                {categoryBreakdown.slice(0, 6).map((cat, i) => (
                  <div key={cat.name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: DONUT_COLORS[i % DONUT_COLORS.length] }} />
                      <span className="text-xs text-muted-foreground truncate">{cat.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-foreground flex-shrink-0">
                      {formatCurrency(cat.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<Target size={24} />}
              title="No category data"
              description="Add expenses to see category breakdown"
              className="py-8"
            />
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Recent Expenses */}
        <div className="xl:col-span-2 bg-card rounded-2xl p-5 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center">
                <Receipt size={14} className="text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-sm">Recent Expenses</h3>
            </div>
          </div>

          {recentExpenses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-muted-foreground">
                    <th className="text-left py-2 pr-4 font-medium w-8">S.N</th>
                    <th className="text-left py-2 pr-4 font-medium">Amount</th>
                    <th className="text-left py-2 pr-4 font-medium">Category</th>
                    <th className="text-left py-2 pr-4 font-medium hidden sm:table-cell">Sub Category</th>
                    <th className="text-left py-2 pr-4 font-medium hidden md:table-cell">Date</th>
                    <th className="text-left py-2 font-medium hidden md:table-cell">Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {recentExpenses.map((expense, i) => (
                    <tr key={expense.id} className="hover:bg-accent/50 transition-colors">
                      <td className="py-2.5 pr-4 text-muted-foreground">{i + 1}.</td>
                      <td className="py-2.5 pr-4 font-semibold text-foreground">{formatCurrency(expense.amount)}</td>
                      <td className="py-2.5 pr-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                          style={{ background: `${CATEGORY_COLORS[expense.category]}20`, color: CATEGORY_COLORS[expense.category] }}>
                          {expense.category}
                        </span>
                      </td>
                      <td className="py-2.5 pr-4 text-muted-foreground hidden sm:table-cell">{expense.subcategory}</td>
                      <td className="py-2.5 pr-4 text-muted-foreground hidden md:table-cell">{formatDate(expense.date)}</td>
                      <td className="py-2.5 text-muted-foreground hidden md:table-cell">
                        <span className="px-2 py-0.5 bg-muted rounded-full text-[10px]">{expense.mode}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={<Receipt size={24} />}
              title="No expenses yet"
              description="Start tracking your expenses by clicking Add Expense"
            />
          )}
        </div>

        {/* Bills & Subscriptions */}
        <div className="bg-card rounded-2xl p-5 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center">
                <Repeat size={14} className="text-orange-500" />
              </div>
              <h3 className="font-semibold text-sm">Bill & Subscription</h3>
            </div>
          </div>

          {recentSubscriptions.length > 0 ? (
            <div className="space-y-3">
              {recentSubscriptions.map((sub) => {
                const initials = sub.name.slice(0, 1).toUpperCase();
                const colors = ['#EF4444', '#10B981', '#4B6BFB', '#F97316', '#8B5CF6', '#06B6D4'];
                const colorIdx = sub.name.charCodeAt(0) % colors.length;
                return (
                  <div key={sub.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                        style={{ background: colors[colorIdx] }}>
                        {initials}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-foreground">{sub.name}</p>
                        <p className="text-[10px] text-muted-foreground">{formatDate(sub.renewalDate)}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-foreground">{formatCurrency(sub.amount)}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={<Repeat size={24} />}
              title="No subscriptions"
              description="Track your recurring bills and subscriptions"
            />
          )}
        </div>
      </div>

      {showAddExpense && <AddExpenseModal onClose={() => setShowAddExpense(false)} />}
      {showAddIncome && <AddIncomeModal onClose={() => setShowAddIncome(false)} />}
    </div>
  );
}
