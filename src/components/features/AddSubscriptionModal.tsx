import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { dispatchUpdate } from '@/hooks/useFinanceData';
import { generateId } from '@/lib/storage';
import { SUBSCRIPTION_CATEGORIES } from '@/constants/categories';
import type { Subscription } from '@/types/finance';
import { toast } from 'sonner';

interface Props {
  onClose: () => void;
  editSub?: Subscription;
}

export default function AddSubscriptionModal({ onClose, editSub }: Props) {
  const [name, setName] = useState(editSub?.name ?? '');
  const [amount, setAmount] = useState(editSub?.amount.toString() ?? '');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'weekly'>(editSub?.billingCycle ?? 'monthly');
  const [category, setCategory] = useState(editSub?.category ?? 'Entertainment');
  const [renewalDate, setRenewalDate] = useState(editSub?.renewalDate ? editSub.renewalDate.slice(0, 10) : new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(editSub?.notes ?? '');

  const handleSubmit = () => {
    if (!name.trim()) { toast.error('Please enter a name'); return; }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) { toast.error('Please enter a valid amount'); return; }

    const sub: Subscription = {
      id: editSub?.id ?? generateId(),
      name: name.trim(),
      amount: Number(amount),
      billingCycle,
      category,
      renewalDate: new Date(renewalDate).toISOString(),
      isActive: editSub?.isActive ?? true,
      notes: notes || undefined,
    };

    if (editSub) {
      dispatchUpdate(s => ({ ...s, subscriptions: s.subscriptions.map(existing => existing.id === editSub.id ? sub : existing) }));
      toast.success('Subscription updated');
    } else {
      dispatchUpdate(s => ({ ...s, subscriptions: [sub, ...s.subscriptions] }));
      toast.success('Subscription added');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editSub ? 'Edit Subscription' : 'Add Subscription'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X size={16} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Service Name *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Netflix, Spotify..." className="text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Amount (₹) *</Label>
              <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Billing Cycle *</Label>
              <Select value={billingCycle} onValueChange={v => setBillingCycle(v as 'monthly' | 'yearly' | 'weekly')}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SUBSCRIPTION_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Next Renewal *</Label>
              <Input type="date" value={renewalDate} onChange={e => setRenewalDate(e.target.value)} className="text-sm" />
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Notes (optional)</Label>
            <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Additional notes..." className="text-sm" />
          </div>
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} className="flex-1">
            <Plus size={16} className="mr-1" />{editSub ? 'Update' : 'Add Subscription'}
          </Button>
        </div>
      </div>
    </div>
  );
}
