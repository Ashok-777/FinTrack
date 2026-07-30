import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dispatchUpdate } from '@/hooks/useFinanceData';
import { generateId } from '@/lib/storage';
import { INCOME_SOURCES } from '@/constants/categories';
import type { IncomeSource } from '@/types/finance';
import { toast } from 'sonner';

interface Props {
  onClose: () => void;
  editIncome?: { id: string; amount: number; source: IncomeSource; description: string; date: string; notes?: string };
}

export default function AddIncomeModal({ onClose, editIncome }: Props) {
  const [amount, setAmount] = useState(editIncome?.amount.toString() ?? '');
  const [source, setSource] = useState<IncomeSource>(editIncome?.source ?? 'Salary');
  const [description, setDescription] = useState(editIncome?.description ?? '');
  const [date, setDate] = useState(editIncome?.date ? editIncome.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(editIncome?.notes ?? '');

  const handleSubmit = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }
    const income = {
      id: editIncome?.id ?? generateId(),
      amount: Number(amount),
      source,
      description,
      date: new Date(date).toISOString(),
      notes: notes || undefined,
    };

    if (editIncome) {
      dispatchUpdate(s => ({ ...s, incomes: s.incomes.map(i => i.id === editIncome.id ? income : i) }));
      toast.success('Income updated');
    } else {
      dispatchUpdate(s => ({ ...s, incomes: [income, ...s.incomes] }));
      toast.success('Income added');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editIncome ? 'Edit Income' : 'Add Income'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X size={16} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Amount (₹) *</Label>
            <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="text-lg font-bold" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Source *</Label>
              <Select value={source} onValueChange={v => setSource(v as IncomeSource)}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {INCOME_SOURCES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Date *</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="text-sm" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Description *</Label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. Monthly salary from Acme Corp" className="text-sm" />
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Notes (optional)</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes..." className="text-sm" />
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
            <Plus size={16} className="mr-1" />
            {editIncome ? 'Update' : 'Add Income'}
          </Button>
        </div>
      </div>
    </div>
  );
}
