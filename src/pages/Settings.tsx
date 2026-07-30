import { useState } from 'react';
import { User, Palette, Shield, Bell, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Settings() {
  const { store } = useFinanceStore();
  const [name, setName] = useState(store.profile.name);
  const [email, setEmail] = useState(store.profile.email);
  const [theme, setTheme] = useState(store.profile.theme);
  const [accountBalance, setAccountBalance] = useState(store.profile.accountBalance.toString());
  const [savingsBalance, setSavingsBalance] = useState(store.profile.savingsBalance.toString());

  const handleSaveProfile = () => {
    if (!name.trim()) { toast.error('Name cannot be empty'); return; }
    dispatchUpdate(s => ({
      ...s,
      profile: {
        ...s.profile,
        name: name.trim(),
        email: email.trim(),
        theme,
        accountBalance: parseFloat(accountBalance) || 0,
        savingsBalance: parseFloat(savingsBalance) || 0,
      },
    }));
    toast.success('Settings saved!');
  };

  const handleClearAllData = () => {
    if (!window.confirm('Are you sure you want to delete ALL financial data? This cannot be undone.')) return;
    dispatchUpdate(s => ({
      ...s,
      expenses: [],
      incomes: [],
      subscriptions: [],
      investments: [],
      goals: [],
      cards: [],
      budgets: [],
      notifications: [],
      aiChats: [],
    }));
    toast.success('All data cleared');
  };

  const SECTIONS = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Data & Privacy', icon: Shield },
  ];

  const [activeSection, setActiveSection] = useState('profile');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
      {/* Sidebar nav */}
      <div className="lg:col-span-1">
        <div className="bg-card rounded-2xl p-3 card-shadow space-y-1">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={cn(
                'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                activeSection === s.id ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              <s.icon size={16} />
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="lg:col-span-3 bg-card rounded-2xl p-6 card-shadow space-y-6">
        {activeSection === 'profile' && (
          <>
            <div>
              <h3 className="font-semibold text-base mb-0.5">Profile Settings</h3>
              <p className="text-sm text-muted-foreground">Update your personal information and account details.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Full Name</Label>
                <Input value={name} onChange={e => setName(e.target.value)} className="text-sm" />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Email Address</Label>
                <Input type="email" value={email} onChange={e => setEmail(e.target.value)} className="text-sm" />
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Account Balance (₹)</Label>
                <Input type="number" value={accountBalance} onChange={e => setAccountBalance(e.target.value)} className="text-sm" />
                <p className="text-[11px] text-muted-foreground mt-1">Your main bank account balance</p>
              </div>
              <div>
                <Label className="text-xs font-medium mb-1.5 block">Savings Balance (₹)</Label>
                <Input type="number" value={savingsBalance} onChange={e => setSavingsBalance(e.target.value)} className="text-sm" />
                <p className="text-[11px] text-muted-foreground mt-1">Total amount in savings accounts</p>
              </div>
            </div>

            <Button onClick={handleSaveProfile} className="gap-1.5">
              <Save size={15} /> Save Changes
            </Button>
          </>
        )}

        {activeSection === 'appearance' && (
          <>
            <div>
              <h3 className="font-semibold text-base mb-0.5">Appearance</h3>
              <p className="text-sm text-muted-foreground">Customize the look and feel of FinTrack.</p>
            </div>

            <div>
              <Label className="text-xs font-medium mb-1.5 block">Theme</Label>
              <Select value={theme} onValueChange={v => setTheme(v as 'light' | 'dark' | 'system')}>
                <SelectTrigger className="w-48 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                  <SelectItem value="system">System Default</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {(['light', 'dark', 'system'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    'p-4 rounded-xl border-2 transition-all text-sm font-medium capitalize',
                    theme === t ? 'border-primary bg-primary/5 text-primary' : 'border-border text-muted-foreground hover:border-primary/30'
                  )}
                >
                  {t === 'light' ? '☀️ Light' : t === 'dark' ? '🌙 Dark' : '💻 System'}
                </button>
              ))}
            </div>

            <Button onClick={handleSaveProfile} className="gap-1.5">
              <Save size={15} /> Save Changes
            </Button>
          </>
        )}

        {activeSection === 'notifications' && (
          <>
            <div>
              <h3 className="font-semibold text-base mb-0.5">Notifications</h3>
              <p className="text-sm text-muted-foreground">Manage your notification preferences.</p>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Bill & Subscription Reminders', desc: 'Get notified 3 days before a bill is due', defaultOn: true },
                { label: 'Budget Alerts', desc: 'Alert when spending reaches 80% of budget', defaultOn: true },
                { label: 'Goal Milestones', desc: 'Celebrate when you reach savings goals', defaultOn: true },
                { label: 'Monthly Summary', desc: 'Monthly financial activity digest', defaultOn: false },
                { label: 'Overspending Alerts', desc: 'Notify when expenses exceed income', defaultOn: true },
              ].map(item => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <div className={cn('w-10 h-5 rounded-full cursor-pointer transition-colors', item.defaultOn ? 'bg-primary' : 'bg-muted')}>
                    <div className={cn('w-4 h-4 bg-white rounded-full m-0.5 transition-transform', item.defaultOn ? 'translate-x-5' : 'translate-x-0')} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {activeSection === 'security' && (
          <>
            <div>
              <h3 className="font-semibold text-base mb-0.5">Data & Privacy</h3>
              <p className="text-sm text-muted-foreground">Your data is stored locally in this browser.</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900">
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-1">🔒 Local Storage</p>
                <p className="text-xs text-emerald-600 dark:text-emerald-500">All your financial data is stored locally in your browser. No data is sent to external servers.</p>
              </div>

              <div className="p-4 bg-muted rounded-xl">
                <p className="text-sm font-medium mb-1">Export Data</p>
                <p className="text-xs text-muted-foreground mb-3">Download all your financial data as JSON</p>
                <Button variant="outline" size="sm" onClick={() => {
                  const data = JSON.stringify(store, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'fintrack-data.json';
                  a.click();
                  toast.success('Data exported successfully');
                }}>
                  Export as JSON
                </Button>
              </div>

              <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-900">
                <p className="text-sm font-medium text-destructive mb-1">⚠️ Delete All Data</p>
                <p className="text-xs text-red-600 dark:text-red-400 mb-3">This will permanently delete all your financial records. This action cannot be undone.</p>
                <Button variant="destructive" size="sm" onClick={handleClearAllData}>
                  Clear All Data
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
