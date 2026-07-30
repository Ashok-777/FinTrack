import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dispatchUpdate } from '@/hooks/useFinanceData';
import { generateId } from '@/lib/storage';
import { EXPENSE_CATEGORIES, CATEGORY_SUBCATEGORIES, PAYMENT_MODES } from '@/constants/categories';
import type { ExpenseCategory, PaymentMode } from '@/types/finance';
import { toast } from 'sonner';

interface Props {
  onClose: () => void;
  editExpense?: {
    id: string;
    amount: number;
    category: ExpenseCategory;
    subcategory: string;
    date: string;
    mode: PaymentMode;
    notes?: string;
  };
}

export default function AddExpenseModal({ onClose, editExpense }: Props) {
  const [amount, setAmount] = useState(editExpense?.amount.toString() ?? '');
  const [category, setCategory] = useState<ExpenseCategory>(editExpense?.category ?? 'Food & Grocery');
  const [subcategory, setSubcategory] = useState(editExpense?.subcategory ?? '');
  const [date, setDate] = useState(editExpense?.date ? editExpense.date.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [mode, setMode] = useState<PaymentMode>(editExpense?.mode ?? 'UPI');
  const [notes, setNotes] = useState(editExpense?.notes ?? '');
  const [loading, setLoading] = useState(false);

  const subcategories = CATEGORY_SUBCATEGORIES[category] ?? [];

  const handleSubmit = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (!subcategory) {
      toast.error('Please select a subcategory');
      return;
    }
    setLoading(true);

    const expense = {
      id: editExpense?.id ?? generateId(),
      amount: Number(amount),
      category,
      subcategory,
      date: new Date(date).toISOString(),
      mode,
      notes: notes || undefined,
    };

    if (editExpense) {
      dispatchUpdate(s => ({
        ...s,
        expenses: s.expenses.map(e => e.id === editExpense.id ? { ...e, ...expense } : e),
      }));
      toast.success('Expense updated successfully');
    } else {
      dispatchUpdate(s => ({
        ...s,
        expenses: [{ ...expense }, ...s.expenses],
      }));
      toast.success('Expense added successfully');
    }

    setLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editExpense ? 'Edit Expense' : 'Add Expense'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Amount (₹) *</Label>
            <Input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0.00"
              className="text-lg font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Category *</Label>
              <Select value={category} onValueChange={v => { setCategory(v as ExpenseCategory); setSubcategory(''); }}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EXPENSE_CATEGORIES.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Sub Category *</Label>
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger className="text-sm">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {subcategories.map(s => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Date *</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="text-sm" />
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Payment Mode *</Label>
              <Select value={mode} onValueChange={v => setMode(v as PaymentMode)}>
                <SelectTrigger className="text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_MODES.map(m => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-medium mb-1.5 block">Notes (optional)</Label>
            <Input
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add a note..."
              className="text-sm"
            />
          </div>
        </div>

        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} disabled={loading} className="flex-1">
            <Plus size={16} className="mr-1" />
            {editExpense ? 'Update' : 'Add Expense'}
          </Button>
        </div>
      </div>
    </div>
  );
}
