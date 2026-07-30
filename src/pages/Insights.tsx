import { useMemo } from 'react';
import { Lightbulb, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Target, Repeat } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { useFinanceStore } from '@/hooks/useFinanceData';
import {
  getLast6MonthsStats, getCurrentMonthStr, getMonthlyExpenses,
  getMonthlyIncome, getCategoryExpenses, formatCurrency, getTotalInvestments
} from '@/lib/storage';
import { CATEGORY_COLORS, getPercentageChange, cn } from '@/lib/utils';
import EmptyState from '@/components/features/EmptyState';

export default function Insights() {
  const { store } = useFinanceStore();
  const currentMonth = getCurrentMonthStr();

  const last6 = useMemo(() => getLast6MonthsStats(store.expenses, store.incomes), [store.expenses, store.incomes]);
  const categoryBreakdown = useMemo(() => getCategoryExpenses(store.expenses, currentMonth), [store.expenses, currentMonth]);

  const thisMonthExp = getMonthlyExpenses(store.expenses, currentMonth);
  const thisMonthInc = getMonthlyIncome(store.incomes, currentMonth);
  const savingsRate = thisMonthInc > 0 ? ((thisMonthInc - thisMonthExp) / thisMonthInc) * 100 : 0;
  const totalInv = getTotalInvestments(store.investments);

  const prevMonthDate = new Date();
  prevMonthDate.setMonth(prevMonthDate.getMonth() - 1);
  const prevMonth = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;
  const prevMonthExp = getMonthlyExpenses(store.expenses, prevMonth);
  const expChange = getPercentageChange(thisMonthExp, prevMonthExp);

  // Top spending category
  const topCategory = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])[0];

  // Budget alerts
  const budgetAlerts = store.budgets
    .filter(b => b.month === currentMonth)
    .map(b => {
      const spent = getMonthlyExpenses(
        store.expenses.filter(e => e.category === b.category),
        currentMonth
      );
      const pct = b.amount > 0 ? (spent / b.amount) * 100 : 0;
      return { ...b, spent, pct };
    })
    .filter(b => b.pct >= 80)
    .sort((a, b) => b.pct - a.pct);

  // Insight cards
  const insights = useMemo(() => {
    const list = [];

    if (thisMonthInc > 0) {
      if (savingsRate >= 20) {
        list.push({ type: 'success', icon: CheckCircle, title: 'Great Savings Rate!', desc: `You're saving ${savingsRate.toFixed(1)}% of your income this month. Keep it up!` });
      } else if (savingsRate >= 0) {
        list.push({ type: 'warning', icon: AlertCircle, title: 'Low Savings Rate', desc: `You're saving ${savingsRate.toFixed(1)}% this month. Try to aim for 20%+.` });
      } else {
        list.push({ type: 'danger', icon: TrendingDown, title: 'Overspending Alert', desc: `You've spent more than your income this month. Review your expenses immediately.` });
      }
    }

    if (expChange > 15) {
      list.push({ type: 'warning', icon: TrendingUp, title: 'Expenses Increased', desc: `Your expenses rose by ${expChange.toFixed(1)}% compared to last month.` });
    } else if (expChange < -10) {
      list.push({ type: 'success', icon: TrendingDown, title: 'Expenses Reduced', desc: `Great! Your expenses dropped by ${Math.abs(expChange).toFixed(1)}% vs last month.` });
    }

    if (topCategory) {
      list.push({ type: 'info', icon: Target, title: `Top Spend: ${topCategory[0]}`, desc: `${topCategory[0]} is your biggest expense this month at ${formatCurrency(topCategory[1])}.` });
    }

    const subMonthly = store.subscriptions
      .filter(s => s.isActive && s.billingCycle === 'monthly')
      .reduce((sum, s) => sum + s.amount, 0);
    if (subMonthly > 0) {
      list.push({ type: 'info', icon: Repeat, title: 'Monthly Subscriptions', desc: `You spend ${formatCurrency(subMonthly)}/month on active subscriptions.` });
    }

    if (totalInv > 0) {
      const gains = store.investments.reduce((s, i) => s + (i.currentValue - i.investedAmount), 0);
      if (gains > 0) {
        list.push({ type: 'success', icon: TrendingUp, title: 'Investment Gains', desc: `Your portfolio has gained ${formatCurrency(gains)} in total unrealized returns.` });
      }
    }

    return list;
  }, [store, savingsRate, expChange, topCategory, totalInv]);

  const hasData = store.expenses.length > 0 || store.incomes.length > 0;

  return (
    <div className="space-y-5">
      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'This Month Income', value: formatCurrency(thisMonthInc), color: 'text-emerald-600' },
          { label: 'This Month Expenses', value: formatCurrency(thisMonthExp), color: 'text-rose-500' },
          { label: 'Savings Rate', value: `${savingsRate.toFixed(1)}%`, color: savingsRate >= 20 ? 'text-emerald-600' : savingsRate >= 0 ? 'text-yellow-500' : 'text-destructive' },
          { label: 'Net Savings', value: formatCurrency(Math.max(0, thisMonthInc - thisMonthExp)), color: 'text-primary' },
        ].map(c => (
          <div key={c.label} className="bg-card rounded-2xl p-4 card-shadow">
            <p className="text-xs text-muted-foreground mb-1">{c.label}</p>
            <p className={cn('text-xl font-bold', c.color)}>{c.value}</p>
          </div>
        ))}
      </div>

      {!hasData ? (
        <div className="bg-card rounded-2xl p-8 card-shadow">
          <EmptyState
            icon={<Lightbulb size={32} />}
            title="No data for insights"
            description="Start adding your income and expenses to see personalized financial insights and trends."
          />
        </div>
      ) : (
        <>
          {/* Income vs Expenses Trend */}
          <div className="bg-card rounded-2xl p-5 card-shadow">
            <h3 className="font-semibold text-sm mb-4">Income vs Expenses (Last 6 Months)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={last6} margin={{ left: -10 }}>
                <defs>
                  <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4B6BFB" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4B6BFB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
                <Area type="monotone" dataKey="income" stroke="#10B981" fill="url(#incGrad)" strokeWidth={2} name="Income" dot={false} />
                <Area type="monotone" dataKey="expenses" stroke="#4B6BFB" fill="url(#expGrad)" strokeWidth={2} name="Expenses" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* AI-like Insights */}
            <div className="bg-card rounded-2xl p-5 card-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-yellow-50 dark:bg-yellow-950/50 flex items-center justify-center">
                  <Lightbulb size={14} className="text-yellow-500" />
                </div>
                <h3 className="font-semibold text-sm">Financial Insights</h3>
              </div>

              {insights.length > 0 ? (
                <div className="space-y-3">
                  {insights.map((insight, i) => (
                    <div key={i} className={cn(
                      'flex gap-3 p-3 rounded-xl',
                      insight.type === 'success' && 'bg-emerald-50 dark:bg-emerald-950/30',
                      insight.type === 'warning' && 'bg-yellow-50 dark:bg-yellow-950/30',
                      insight.type === 'danger' && 'bg-red-50 dark:bg-red-950/30',
                      insight.type === 'info' && 'bg-blue-50 dark:bg-blue-950/30',
                    )}>
                      <insight.icon
                        size={16}
                        className={cn(
                          'flex-shrink-0 mt-0.5',
                          insight.type === 'success' && 'text-emerald-600',
                          insight.type === 'warning' && 'text-yellow-600',
                          insight.type === 'danger' && 'text-destructive',
                          insight.type === 'info' && 'text-blue-600',
                        )}
                      />
                      <div>
                        <p className="text-xs font-semibold text-foreground">{insight.title}</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{insight.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Add more financial data to see personalized insights.</p>
              )}
            </div>

            {/* Budget Alerts */}
            <div className="bg-card rounded-2xl p-5 card-shadow">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-orange-50 dark:bg-orange-950/50 flex items-center justify-center">
                  <AlertCircle size={14} className="text-orange-500" />
                </div>
                <h3 className="font-semibold text-sm">Budget Alerts</h3>
              </div>

              {budgetAlerts.length > 0 ? (
                <div className="space-y-3">
                  {budgetAlerts.map(b => (
                    <div key={b.id} className="p-3 rounded-xl bg-muted/50">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium">{b.category}</span>
                        <span className={cn('text-xs font-bold', b.pct >= 100 ? 'text-destructive' : 'text-orange-500')}>
                          {b.pct.toFixed(0)}% used
                        </span>
                      </div>
                      <div className="h-2 bg-border rounded-full overflow-hidden">
                        <div
                          className={cn('h-full rounded-full transition-all', b.pct >= 100 ? 'bg-destructive' : 'bg-orange-500')}
                          style={{ width: `${Math.min(100, b.pct)}%` }}
                        />
                      </div>
                      <div className="flex justify-between mt-1 text-[10px] text-muted-foreground">
                        <span>{formatCurrency(b.spent)} spent</span>
                        <span>{formatCurrency(b.amount)} budget</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <CheckCircle size={24} className="text-emerald-500 mb-2" />
                  <p className="text-sm font-medium text-foreground">All budgets on track</p>
                  <p className="text-xs text-muted-foreground mt-1">No budget overspending detected this month</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
