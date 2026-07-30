import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Repeat, Calendar, AlertCircle, CheckCircle, ToggleLeft, ToggleRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatCurrency, formatDate, getDaysUntil, cn } from '@/lib/utils';
import AddSubscriptionModal from '@/components/features/AddSubscriptionModal';
import EmptyState from '@/components/features/EmptyState';
import type { Subscription } from '@/types/finance';
import { toast } from 'sonner';

export default function Subscriptions() {
  const { store } = useFinanceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editSub, setEditSub] = useState<Subscription | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredSubs = useMemo(() => {
    if (activeFilter === 'active') return store.subscriptions.filter(s => s.isActive);
    if (activeFilter === 'inactive') return store.subscriptions.filter(s => !s.isActive);
    return store.subscriptions;
  }, [store.subscriptions, activeFilter]);

  const totalMonthly = store.subscriptions
    .filter(s => s.isActive)
    .reduce((sum, s) => {
      if (s.billingCycle === 'monthly') return sum + s.amount;
      if (s.billingCycle === 'yearly') return sum + s.amount / 12;
      if (s.billingCycle === 'weekly') return sum + s.amount * 4.33;
      return sum;
    }, 0);

  const totalYearly = totalMonthly * 12;
  const upcomingCount = store.subscriptions.filter(s => s.isActive && getDaysUntil(s.renewalDate) <= 7 && getDaysUntil(s.renewalDate) >= 0).length;

  const handleDelete = (id: string) => {
    dispatchUpdate(s => ({ ...s, subscriptions: s.subscriptions.filter(sub => sub.id !== id) }));
    toast.success('Subscription removed');
  };

  const handleToggle = (id: string, isActive: boolean) => {
    dispatchUpdate(s => ({
      ...s,
      subscriptions: s.subscriptions.map(sub => sub.id === id ? { ...sub, isActive: !isActive } : sub),
    }));
    toast.success(isActive ? 'Subscription paused' : 'Subscription activated');
  };

  const SUB_COLORS = ['#EF4444', '#10B981', '#4B6BFB', '#F97316', '#8B5CF6', '#06B6D4', '#F59E0B', '#EC4899'];

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Cost', value: formatCurrency(totalMonthly), color: 'text-rose-500' },
          { label: 'Yearly Cost', value: formatCurrency(totalYearly), color: 'text-primary' },
          { label: 'Active Subscriptions', value: store.subscriptions.filter(s => s.isActive).length.toString(), color: 'text-emerald-600' },
          { label: 'Renewing Soon', value: upcomingCount.toString(), color: upcomingCount > 0 ? 'text-orange-500' : 'text-foreground' },
        ].map(card => (
          <div key={card.label} className="bg-card rounded-2xl p-4 card-shadow">
            <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
            <p className={cn('text-2xl font-bold', card.color)}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-card rounded-2xl p-5 card-shadow">
        <div className="flex items-center justify-between mb-5">
          <div className="flex bg-muted rounded-xl p-1 gap-1">
            {(['all', 'active', 'inactive'] as const).map(f => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                  activeFilter === f ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5 h-8">
            <Plus size={13} /> Add Subscription
          </Button>
        </div>

        {filteredSubs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubs.map((sub) => {
              const colorIdx = sub.name.charCodeAt(0) % SUB_COLORS.length;
              const daysUntil = getDaysUntil(sub.renewalDate);
              const isUrgent = daysUntil <= 7 && daysUntil >= 0 && sub.isActive;
              const isOverdue = daysUntil < 0 && sub.isActive;

              return (
                <div key={sub.id} className={cn(
                  'rounded-2xl p-4 border transition-all',
                  isUrgent ? 'border-orange-200 bg-orange-50/50 dark:border-orange-900 dark:bg-orange-950/20' :
                  isOverdue ? 'border-red-200 bg-red-50/50 dark:border-red-900 dark:bg-red-950/20' :
                  'border-border bg-muted/30 hover:bg-muted/60',
                  !sub.isActive && 'opacity-60'
                )}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-bold"
                        style={{ background: SUB_COLORS[colorIdx] }}>
                        {sub.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{sub.name}</p>
                        <p className="text-[11px] text-muted-foreground capitalize">{sub.billingCycle} · {sub.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => handleToggle(sub.id, sub.isActive)} className="p-1 rounded-lg hover:bg-card text-muted-foreground transition-colors">
                        {sub.isActive ? <ToggleRight size={16} className="text-primary" /> : <ToggleLeft size={16} />}
                      </button>
                      <button onClick={() => setEditSub(sub)} className="p-1 rounded-lg hover:bg-card text-muted-foreground transition-colors">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => handleDelete(sub.id)} className="p-1 rounded-lg hover:bg-card text-destructive transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xl font-bold text-foreground">{formatCurrency(sub.amount)}</p>
                    <div className={cn(
                      'flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full',
                      isUrgent ? 'bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400' :
                      isOverdue ? 'bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400' :
                      !sub.isActive ? 'bg-muted text-muted-foreground' :
                      'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
                    )}>
                      {isUrgent ? <AlertCircle size={9} /> : isOverdue ? <AlertCircle size={9} /> : <CheckCircle size={9} />}
                      {isOverdue ? 'Overdue' : isUrgent ? `${daysUntil}d left` : !sub.isActive ? 'Paused' : 'Active'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 mt-2 text-[11px] text-muted-foreground">
                    <Calendar size={10} />
                    <span>Renews: {formatDate(sub.renewalDate)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Repeat size={32} />}
            title="No subscriptions found"
            description="Track your recurring bills, streaming services, and subscriptions"
            action={
              <Button size="sm" onClick={() => setShowAdd(true)}>
                <Plus size={14} className="mr-1" /> Add Subscription
              </Button>
            }
          />
        )}
      </div>

      {showAdd && <AddSubscriptionModal onClose={() => setShowAdd(false)} />}
      {editSub && <AddSubscriptionModal onClose={() => setEditSub(null)} editSub={editSub} />}
    </div>
  );
}
