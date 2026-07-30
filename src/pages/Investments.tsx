import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, TrendingUp, TrendingDown, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { INVESTMENT_TYPES } from '@/constants/categories';
import EmptyState from '@/components/features/EmptyState';
import { generateId } from '@/lib/storage';
import type { Investment } from '@/types/finance';
import { toast } from 'sonner';

const INV_COLORS = ['#4B6BFB', '#10B981', '#F59E0B', '#8B5CF6', '#F97316', '#06B6D4', '#EC4899', '#EF4444'];

function AddInvestmentModal({ onClose, editInv }: { onClose: () => void; editInv?: Investment }) {
  const [name, setName] = useState(editInv?.name ?? '');
  const [type, setType] = useState(editInv?.type ?? 'Mutual Funds');
  const [investedAmount, setInvestedAmount] = useState(editInv?.investedAmount.toString() ?? '');
  const [currentValue, setCurrentValue] = useState(editInv?.currentValue.toString() ?? '');
  const [startDate, setStartDate] = useState(editInv?.startDate ? editInv.startDate.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(editInv?.notes ?? '');

  const handleSubmit = () => {
    if (!name.trim()) { toast.error('Please enter a name'); return; }
    if (!investedAmount || isNaN(Number(investedAmount))) { toast.error('Invalid invested amount'); return; }
    if (!currentValue || isNaN(Number(currentValue))) { toast.error('Invalid current value'); return; }

    const inv: Investment = {
      id: editInv?.id ?? generateId(),
      name: name.trim(),
      type: type as Investment['type'],
      investedAmount: Number(investedAmount),
      currentValue: Number(currentValue),
      startDate: new Date(startDate).toISOString(),
      notes: notes || undefined,
    };

    if (editInv) {
      dispatchUpdate(s => ({ ...s, investments: s.investments.map(i => i.id === editInv.id ? inv : i) }));
      toast.success('Investment updated');
    } else {
      dispatchUpdate(s => ({ ...s, investments: [inv, ...s.investments] }));
      toast.success('Investment added');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editInv ? 'Edit Investment' : 'Add Investment'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X size={16} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Investment Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Axis Bluechip Fund" className="text-sm" />
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Type *</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                {INVESTMENT_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Invested Amount (₹) *</Label>
              <Input type="number" value={investedAmount} onChange={e => setInvestedAmount(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Current Value (₹) *</Label>
              <Input type="number" value={currentValue} onChange={e => setCurrentValue(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Start Date</Label>
            <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="text-sm" />
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Notes (optional)</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes..." className="text-sm" />
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} className="flex-1"><Plus size={16} className="mr-1" />{editInv ? 'Update' : 'Add'}</Button>
        </div>
      </div>
    </div>
  );
}

export default function Investments() {
  const { store } = useFinanceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editInv, setEditInv] = useState<Investment | null>(null);

  const totalInvested = store.investments.reduce((s, i) => s + i.investedAmount, 0);
  const totalCurrent = store.investments.reduce((s, i) => s + i.currentValue, 0);
  const totalReturns = totalCurrent - totalInvested;
  const returnsPercent = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;

  const typeBreakdown = useMemo(() => {
    const grouped: Record<string, number> = {};
    store.investments.forEach(i => {
      grouped[i.type] = (grouped[i.type] ?? 0) + i.currentValue;
    });
    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [store.investments]);

  const handleDelete = (id: string) => {
    dispatchUpdate(s => ({ ...s, investments: s.investments.filter(i => i.id !== id) }));
    toast.success('Investment removed');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Invested', value: formatCurrency(totalInvested), color: 'text-primary' },
          { label: 'Current Value', value: formatCurrency(totalCurrent), color: 'text-foreground' },
          { label: 'Total Returns', value: formatCurrency(Math.abs(totalReturns)), color: totalReturns >= 0 ? 'text-emerald-600' : 'text-destructive' },
          { label: 'Returns %', value: `${returnsPercent >= 0 ? '+' : ''}${returnsPercent.toFixed(2)}%`, color: returnsPercent >= 0 ? 'text-emerald-600' : 'text-destructive' },
        ].map(card => (
          <div key={card.label} className="bg-card rounded-2xl p-4 card-shadow">
            <p className="text-xs text-muted-foreground mb-1">{card.label}</p>
            <p className={cn('text-2xl font-bold', card.color)}>{card.value}</p>
          </div>
        ))}
      </div>

      {store.investments.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card rounded-2xl p-5 card-shadow">
            <h3 className="font-semibold text-sm mb-4">Portfolio Allocation</h3>
            <div className="flex items-center gap-4">
              <PieChart width={160} height={160}>
                <Pie data={typeBreakdown} cx={80} cy={80} innerRadius={45} outerRadius={72} paddingAngle={3} dataKey="value">
                  {typeBreakdown.map((_, i) => <Cell key={i} fill={INV_COLORS[i % INV_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
              </PieChart>
              <div className="flex-1 space-y-2">
                {typeBreakdown.map((t, i) => (
                  <div key={t.name} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: INV_COLORS[i % INV_COLORS.length] }} />
                      <span className="text-xs text-muted-foreground truncate">{t.name}</span>
                    </div>
                    <span className="text-xs font-semibold">{formatCurrency(t.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-card rounded-2xl p-5 card-shadow">
            <h3 className="font-semibold text-sm mb-4">Investment vs Current Value</h3>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={store.investments.slice(0, 5).map(i => ({
                name: i.name.length > 10 ? i.name.slice(0, 10) + '...' : i.name,
                invested: i.investedAmount,
                current: i.currentValue,
              }))} barGap={4} barSize={16} margin={{ left: -10 }}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip formatter={(v: number) => [formatCurrency(v)]} contentStyle={{ borderRadius: '10px', fontSize: '11px' }} />
                <Bar dataKey="invested" fill="#94A3B8" radius={[4, 4, 0, 0]} name="Invested" />
                <Bar dataKey="current" fill="#4B6BFB" radius={[4, 4, 0, 0]} name="Current" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-card rounded-2xl p-5 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">All Investments</h3>
          <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5 h-8">
            <Plus size={13} /> Add Investment
          </Button>
        </div>

        {store.investments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left py-2.5 pr-3 font-medium">Name</th>
                  <th className="text-left py-2.5 pr-3 font-medium">Type</th>
                  <th className="text-left py-2.5 pr-3 font-medium">Invested</th>
                  <th className="text-left py-2.5 pr-3 font-medium">Current Value</th>
                  <th className="text-left py-2.5 pr-3 font-medium">Returns</th>
                  <th className="text-left py-2.5 pr-3 font-medium hidden md:table-cell">Start Date</th>
                  <th className="text-left py-2.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {store.investments.map(inv => {
                  const returns = inv.currentValue - inv.investedAmount;
                  const returnsP = inv.investedAmount > 0 ? (returns / inv.investedAmount) * 100 : 0;
                  return (
                    <tr key={inv.id} className="hover:bg-accent/40 transition-colors group">
                      <td className="py-3 pr-3 font-semibold text-foreground">{inv.name}</td>
                      <td className="py-3 pr-3">
                        <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[10px] font-medium">{inv.type}</span>
                      </td>
                      <td className="py-3 pr-3 text-muted-foreground">{formatCurrency(inv.investedAmount)}</td>
                      <td className="py-3 pr-3 font-semibold">{formatCurrency(inv.currentValue)}</td>
                      <td className="py-3 pr-3">
                        <span className={cn('flex items-center gap-1 text-xs font-medium', returns >= 0 ? 'text-emerald-600' : 'text-destructive')}>
                          {returns >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {returns >= 0 ? '+' : ''}{formatCurrency(returns)} ({returnsP.toFixed(1)}%)
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-muted-foreground hidden md:table-cell">{formatDate(inv.startDate)}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setEditInv(inv)} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Edit2 size={12} /></button>
                          <button onClick={() => handleDelete(inv.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<TrendingUp size={32} />}
            title="No investments yet"
            description="Track your mutual funds, stocks, FDs, and other investments"
            action={<Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} className="mr-1" /> Add Investment</Button>}
          />
        )}
      </div>

      {showAdd && <AddInvestmentModal onClose={() => setShowAdd(false)} />}
      {editInv && <AddInvestmentModal onClose={() => setEditInv(null)} editInv={editInv} />}
    </div>
  );
}
