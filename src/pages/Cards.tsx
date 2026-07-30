import { useState } from 'react';
import { Plus, CreditCard, Edit2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { POPULAR_BANKS, CARD_NETWORKS, CARD_TYPES } from '@/constants/categories';
import EmptyState from '@/components/features/EmptyState';
import { generateId } from '@/lib/storage';
import type { Card } from '@/types/finance';
import { toast } from 'sonner';

const CARD_GRADIENTS = [
  'from-primary to-blue-700',
  'from-emerald-500 to-teal-700',
  'from-purple-500 to-indigo-700',
  'from-orange-500 to-red-600',
  'from-pink-500 to-rose-700',
  'from-gray-700 to-gray-900',
];

function AddCardModal({ onClose, editCard }: { onClose: () => void; editCard?: Card }) {
  const [name, setName] = useState(editCard?.name ?? '');
  const [bank, setBank] = useState(editCard?.bank ?? 'HDFC');
  const [type, setType] = useState<Card['type']>(editCard?.type ?? 'Credit');
  const [lastFour, setLastFour] = useState(editCard?.lastFour ?? '');
  const [balance, setBalance] = useState(editCard?.balance?.toString() ?? '');
  const [creditLimit, setCreditLimit] = useState(editCard?.creditLimit?.toString() ?? '');
  const [dueDate, setDueDate] = useState(editCard?.dueDate ?? '');
  const [network, setNetwork] = useState<Card['network']>(editCard?.network ?? 'Visa');

  const handleSubmit = () => {
    if (!name.trim()) { toast.error('Enter card name'); return; }
    if (!lastFour || lastFour.length !== 4 || isNaN(Number(lastFour))) { toast.error('Enter valid 4-digit card number'); return; }

    const card: Card = {
      id: editCard?.id ?? generateId(),
      name: name.trim(),
      bank,
      type,
      lastFour,
      balance: balance ? Number(balance) : undefined,
      creditLimit: creditLimit ? Number(creditLimit) : undefined,
      dueDate: dueDate || undefined,
      network,
    };

    if (editCard) {
      dispatchUpdate(s => ({ ...s, cards: s.cards.map(c => c.id === editCard.id ? card : c) }));
      toast.success('Card updated');
    } else {
      dispatchUpdate(s => ({ ...s, cards: [card, ...s.cards] }));
      toast.success('Card added');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-card rounded-2xl w-full max-w-md shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-semibold text-base">{editCard ? 'Edit Card' : 'Add Card'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-accent"><X size={16} /></button>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <Label className="text-xs font-medium mb-1.5 block">Card Name / Nickname *</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. HDFC Millennia Credit" className="text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Bank *</Label>
              <Select value={bank} onValueChange={setBank}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {POPULAR_BANKS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Card Type *</Label>
              <Select value={type} onValueChange={v => setType(v as Card['type'])}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CARD_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Last 4 Digits *</Label>
              <Input value={lastFour} onChange={e => setLastFour(e.target.value.slice(0, 4))} placeholder="XXXX" maxLength={4} className="text-sm tracking-widest" />
            </div>
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Network</Label>
              <Select value={network} onValueChange={v => setNetwork(v as Card['network'])}>
                <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CARD_NETWORKS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium mb-1.5 block">{type === 'Credit' ? 'Outstanding Balance' : 'Balance'} (₹)</Label>
              <Input type="number" value={balance} onChange={e => setBalance(e.target.value)} placeholder="0.00" className="text-sm" />
            </div>
            {type === 'Credit' && (
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Credit Limit (₹)</Label>
                <Input type="number" value={creditLimit} onChange={e => setCreditLimit(e.target.value)} placeholder="0.00" className="text-sm" />
              </div>
            )}
          </div>
          {type === 'Credit' && (
            <div>
              <Label className="text-xs font-medium mb-1.5 block">Payment Due Date</Label>
              <Input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="text-sm" />
            </div>
          )}
        </div>
        <div className="flex gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} className="flex-1"><Plus size={16} className="mr-1" />{editCard ? 'Update' : 'Add Card'}</Button>
        </div>
      </div>
    </div>
  );
}

export default function Cards() {
  const { store } = useFinanceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editCard, setEditCard] = useState<Card | null>(null);

  const totalBalance = store.cards
    .filter(c => c.type !== 'Credit')
    .reduce((s, c) => s + (c.balance ?? 0), 0);
  const totalCredit = store.cards
    .filter(c => c.type === 'Credit')
    .reduce((s, c) => s + (c.creditLimit ?? 0), 0);
  const totalDue = store.cards
    .filter(c => c.type === 'Credit')
    .reduce((s, c) => s + (c.balance ?? 0), 0);

  const handleDelete = (id: string) => {
    dispatchUpdate(s => ({ ...s, cards: s.cards.filter(c => c.id !== id) }));
    toast.success('Card removed');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Cards', value: store.cards.length.toString(), color: 'text-primary' },
          { label: 'Total Balance', value: formatCurrency(totalBalance), color: 'text-emerald-600' },
          { label: 'Total Credit Limit', value: formatCurrency(totalCredit), color: 'text-blue-500' },
          { label: 'Total Due', value: formatCurrency(totalDue), color: totalDue > 0 ? 'text-destructive' : 'text-foreground' },
        ].map(c => (
          <div key={c.label} className="bg-card rounded-2xl p-4 card-shadow">
            <p className="text-xs text-muted-foreground mb-1">{c.label}</p>
            <p className={cn('text-2xl font-bold', c.color)}>{c.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-2xl p-5 card-shadow">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-semibold text-sm">My Cards</h3>
          <Button size="sm" onClick={() => setShowAdd(true)} className="gap-1.5 h-8">
            <Plus size={13} /> Add Card
          </Button>
        </div>

        {store.cards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {store.cards.map((card, i) => {
              const gradient = CARD_GRADIENTS[i % CARD_GRADIENTS.length];
              const creditUsed = card.creditLimit && card.balance ? (card.balance / card.creditLimit) * 100 : 0;

              return (
                <div key={card.id} className="relative group">
                  <div className={cn('rounded-2xl p-5 bg-gradient-to-br text-white shadow-lg', gradient)}>
                    <div className="flex items-start justify-between mb-8">
                      <div>
                        <p className="text-[11px] opacity-80 font-medium uppercase tracking-wider">{card.bank}</p>
                        <p className="text-sm font-semibold mt-0.5">{card.name}</p>
                      </div>
                      <div className="opacity-80">
                        <CreditCard size={22} />
                      </div>
                    </div>

                    <p className="text-base font-mono font-semibold tracking-[0.2em] mb-3 opacity-90">
                      •••• •••• •••• {card.lastFour}
                    </p>

                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] opacity-70 uppercase">{card.type} Card</p>
                        <p className="text-sm font-bold mt-0.5">
                          {card.balance !== undefined ? formatCurrency(card.balance) : '—'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] opacity-70 uppercase">{card.network ?? 'Card'}</p>
                        {card.type === 'Credit' && card.creditLimit && (
                          <p className="text-[11px] opacity-80 mt-0.5">Limit: {formatCurrency(card.creditLimit)}</p>
                        )}
                      </div>
                    </div>

                    {card.type === 'Credit' && card.creditLimit && card.balance !== undefined && (
                      <div className="mt-3">
                        <div className="flex justify-between text-[10px] opacity-80 mb-1">
                          <span>Used: {creditUsed.toFixed(0)}%</span>
                          {card.dueDate && <span>Due: {formatDate(card.dueDate)}</span>}
                        </div>
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-white/80 rounded-full transition-all"
                            style={{ width: `${Math.min(100, creditUsed)}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditCard(card)}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white backdrop-blur-sm transition-colors"
                    >
                      <Edit2 size={12} />
                    </button>
                    <button
                      onClick={() => handleDelete(card.id)}
                      className="p-1.5 bg-white/20 hover:bg-red-500/50 rounded-lg text-white backdrop-blur-sm transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<CreditCard size={32} />}
            title="No cards added"
            description="Add your debit and credit cards to track balances and due dates"
            action={<Button size="sm" onClick={() => setShowAdd(true)}><Plus size={14} className="mr-1" /> Add Card</Button>}
          />
        )}
      </div>

      {showAdd && <AddCardModal onClose={() => setShowAdd(false)} />}
      {editCard && <AddCardModal onClose={() => setEditCard(null)} editCard={editCard} />}
    </div>
  );
}
