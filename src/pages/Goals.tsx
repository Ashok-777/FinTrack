import { useState } from 'react';
import { Plus, Edit2, Trash2, Target, X, IndianRupee } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatCurrency, formatDate, clampPercentage, getDaysUntil, cn } from '@/lib/utils';
import { GOAL_CATEGORIES } from '@/constants/categories';
import EmptyState from '@/components/features/EmptyState';
import { generateId } from '@/lib/storage';
import type { FinancialGoal } from '@/types/finance';
import { toast } from 'sonner';

const GOAL_COLORS = ['#4B6BFB', '#10B981', '#F59E0B', '#8B5CF6', '#F97316', '#EC4899', '#06B6D4', '#EF4444'];

function AddGoalModal({ onClose, editGoal }: { onClose: () => void; editGoal?: FinancialGoal }) {
  const [name, setName] = useState(editGoal?.name ?? '');
  const [targetAmount, setTargetAmount] = useState(editGoal?.targetAmount.toString() ?? '');
  const [currentAmount, setCurrentAmount] = useState(editGoal?.currentAmount.toString() ?? '');
  const [deadline, setDeadline] = useState(editGoal?.deadline ? editGoal.deadline.slice(0, 10) : '');
  const [category, setCategory] = useState(editGoal?.category ?? 'Emergency Fund');

  const handleSubmit = () => {
    if (!name.trim()) { toast.error('Enter a goal name'); return; }
    if (!targetAmount || isNaN(Number(targetAmount)) || Number(targetAmount) <= 0) { toast.error('Enter valid target amount'); return; }
    if (!deadline) { toast.error('Select a deadline'); return; }

    const goal: FinancialGoal = {
      id: editGoal?.id ?? generateId(),
      name: name.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Math.max(0, Number(currentAmount) || 0),
      deadline: new Date(deadline).toISOString(),
      category,
      color: GOAL_COLORS[name.charCodeAt(0) % GOAL_COLORS.length],
    };

    if (editGoal) {
      dispatchUpdate(s => ({ ...s, goals: s.goals.map(g => g.id === editGoal.id ? goal : g) }));
      toast.success('Goal updated');
    } else {
      dispatchUpdate(s => ({ ...s, goals: [goal, ...s.goals] }));
      toast.success('Goal created');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editGoal ? 'Edit Goal' : 'Create Goal'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X size={16} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Goal Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Buy iPhone 17 Pro" className="text-sm" />
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {GOAL_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Target Amount (₹) *</Label>
              <Input type="number" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Current Savings (₹)</Label>
              <Input type="number" value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Deadline *</Label>
            <Input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="text-sm" />
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} className="flex-1"><Plus size={16} className="mr-1" />{editGoal ? 'Update' : 'Create Goal'}</Button>
        </div>
      </div>
    </div>
  );
}

export default function Goals() {
  const { store } = useFinanceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editGoal, setEditGoal] = useState<FinancialGoal | null>(null);
  const [showAddFunds, setShowAddFunds] = useState<string | null>(null);
  const [addAmount, setAddAmount] = useState('');

  const totalTarget = store.goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = store.goals.reduce((s, g) => s + g.currentAmount, 0);
  const completedGoals = store.goals.filter(g => g.currentAmount >= g.targetAmount).length;

  const handleDelete = (id: string) => {
    dispatchUpdate(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) }));
    toast.success('Goal deleted');
  };

  const handleAddFunds = (goalId: string) => {
    const amt = Number(addAmount);
    if (!amt || isNaN(amt) || amt <= 0) { toast.error('Enter valid amount'); return; }
    dispatchUpdate(s => ({
      ...s,
      goals: s.goals.map(g => g.id === goalId ? { ...g, currentAmount: g.currentAmount + amt } : g),
    }));
    toast.success('Funds added to goal!');
    setShowAddFunds(null);
    setAddAmount('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Goals', value: store.goals.length.toString(), color: 'text-primary' },
          { label: 'Total Target', value: formatCurrency(totalTarget), color: 'text-foreground' },
          { label: 'Total Saved', value: formatCurrency(totalSaved), color: 'text-emerald-600' },
          { label: 'Completed', value: completedGoals.toString(), color: 'text-yellow-500' },
        ].map(c => (
          <div key={c.label} className="bg-card rounded-2xl p-4 card-shadow">
            <p className="text-xs text-muted-foreground mb-1">{c.label}</p>
            <p className={cn('text-2xl font-bold', c.color)}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-2xl p-5 card-shadow">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-sm">Financial Goals</h3>
          <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5 h-8">
            <Plus size={13} /> New Goal
          </Button>
        </div>

        {store.goals.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {store.goals.map(goal => {
              const progress = clampPercentage(goal.currentAmount, goal.targetAmount);
              const daysLeft = getDaysUntil(goal.deadline);
              const isComplete = progress >= 100;
              const colorIdx = (goal.name.charCodeAt(0) + goal.category.charCodeAt(0)) % GOAL_COLORS.length;
              const color = GOAL_COLORS[colorIdx];

              return (
                <div key={goal.id} className="rounded-2xl border border-border p-4 hover:border-primary/30 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                        <Target size={16} style={{ color }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground leading-tight">{goal.name}</p>
                        <p className="text-[10px] text-muted-foreground">{goal.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => setEditGoal(goal)} className="p-1 rounded-lg hover:bg-accent text-muted-foreground"><Edit2 size={12} /></button>
                      <button onClick={() => handleDelete(goal.id)} className="p-1 rounded-lg hover:bg-accent text-destructive"><Trash2 size={12} /></button>
                    </div>
                  </div>

                  {/* Progress Ring */}
                  <div className="flex items-center gap-4 mb-3">
                    <div className="relative w-16 h-16 flex-shrink-0">
                      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                        <circle
                          cx="32" cy="32" r="26" fill="none"
                          stroke={color} strokeWidth="6"
                          strokeDasharray={`${(progress / 100) * 163.4} 163.4`}
                          strokeLinecap="round"
                          style={{ transition: 'stroke-dasharray 0.5s ease' }}
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color }}>
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground mb-0.5">Saved</p>
                      <p className="text-base font-bold text-foreground">{formatCurrency(goal.currentAmount)}</p>
                      <p className="text-[11px] text-muted-foreground">of {formatCurrency(goal.targetAmount)}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <div className={cn(
                      'text-[10px] font-medium px-2 py-0.5 rounded-full',
                      isComplete ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' :
                      daysLeft < 30 ? 'bg-orange-50 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400' :
                      'bg-muted text-muted-foreground'
                    )}>
                      {isComplete ? '🎉 Completed!' : daysLeft < 0 ? 'Overdue' : `${daysLeft} days left`}
                    </div>
                    <p className="text-[11px] text-muted-foreground">Deadline: {formatDate(goal.deadline)}</p>
                  </div>

                  {!isComplete && (
                    showAddFunds === goal.id ? (
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={addAmount}
                          onChange={e => setAddAmount(e.target.value)}
                          placeholder="Amount"
                          className="h-7 text-xs flex-1"
                        />
                        <Button size="sm" className="h-7 px-2 text-xs" onClick={() => handleAddFunds(goal.id)}>Add</Button>
                        <Button size="sm" variant="outline" className="h-7 px-2 text-xs" onClick={() => setShowAddFunds(null)}>✕</Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full h-7 text-xs gap-1"
                        style={{ borderColor: `${color}40`, color }}
                        onClick={() => { setShowAddFunds(goal.id); setAddAmount(''); }}
                      >
                        <IndianRupee size={11} /> Add Funds
                      </Button>
                    )
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<Target size={32} />}
            title="No financial goals yet"
            description="Set goals for vacations, gadgets, emergency funds, or anything you're saving for"
            action={<Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} className="mr-1" /> Create Goal</Button>}
          />
        )}
      </div>

      {showAdd && <AddGoalModal onClose={() => setShowAdd(false)} />}
      {editGoal && <AddGoalModal onClose={() => setEditGoal(null)} editGoal={editGoal} />}
    </div>
  );
}
