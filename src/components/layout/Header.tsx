import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Bell, Sun, Moon, X, Clock } from 'lucide-react';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { formatDate, getInitials, cn } from '@/lib/utils';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/expenses': 'All Expenses',
  '/subscriptions': 'Bills & Subscriptions',
  '/investments': 'Investments',
  '/cards': 'Cards',
  '/goals': 'Goals',
  '/ai-assistant': 'AI Assistant',
  '/insights': 'Insights',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
  '/help': 'Help Center',
};

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { store } = useFinanceStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const searchRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = store.notifications.filter(n => !n.isRead).length;
  const pageTitle = PAGE_TITLES[location.pathname] ?? 'FinTrack';

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (showSearch && searchRef.current) searchRef.current.focus();
  }, [showSearch]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const timeStr = currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const dateStr = currentTime.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  const toggleTheme = () => {
    const newTheme = store.profile.theme === 'dark' ? 'light' : 'dark';
    dispatchUpdate(s => ({ ...s, profile: { ...s.profile, theme: newTheme } }));
  };

  const searchResults = searchQuery.trim().length > 1 ? [
    ...store.expenses
      .filter(e => e.category.toLowerCase().includes(searchQuery.toLowerCase()) || e.subcategory.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 3)
      .map(e => ({ type: 'Expense', label: `${e.subcategory} — ${e.category}`, amount: e.amount, path: '/expenses' })),
    ...store.subscriptions
      .filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 2)
      .map(s => ({ type: 'Subscription', label: s.name, amount: s.amount, path: '/subscriptions' })),
    ...store.goals
      .filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .slice(0, 2)
      .map(g => ({ type: 'Goal', label: g.name, amount: g.targetAmount, path: '/goals' })),
  ] : [];

  return (
    <header className="bg-card border-b border-border px-4 lg:px-6 py-3 flex items-center gap-3 flex-shrink-0">
      <button onClick={onMenuToggle} className="lg:hidden p-2 rounded-lg hover:bg-accent text-muted-foreground">
        <Menu size={20} />
      </button>

      <div className="flex-1 min-w-0">
        {location.pathname === '/dashboard' ? (
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">Hi, {store.profile.name} 👋</h1>
            <p className="text-xs text-muted-foreground">Track your all expenses and transactions</p>
          </div>
        ) : (
          <h1 className="text-lg font-bold text-foreground">{pageTitle}</h1>
        )}
      </div>

      <div className="hidden md:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-lg">
        <Clock size={13} />
        <span className="font-medium">{timeStr} | {dateStr}</span>
      </div>

      {/* Search */}
      <div className="relative">
        {showSearch ? (
          <div className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2 w-56 lg:w-72 relative">
            <Search size={15} className="text-muted-foreground flex-shrink-0" />
            <input
              ref={searchRef}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search expenses, goals..."
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground min-w-0"
            />
            <button onClick={() => { setShowSearch(false); setSearchQuery(''); }}>
              <X size={14} className="text-muted-foreground" />
            </button>
            {searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card rounded-xl shadow-lg border border-border z-50 overflow-hidden">
                {searchResults.map((r, i) => (
                  <button
                    key={i}
                    onClick={() => { navigate(r.path); setShowSearch(false); setSearchQuery(''); }}
                    className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-accent text-left transition-colors"
                  >
                    <div>
                      <span className="text-xs font-medium text-foreground">{r.label}</span>
                      <span className="text-[10px] text-muted-foreground ml-1.5 bg-muted px-1.5 py-0.5 rounded">{r.type}</span>
                    </div>
                    <span className="text-xs font-semibold text-primary">₹{r.amount.toLocaleString('en-IN')}</span>
                  </button>
                ))}
              </div>
            )}
            {searchQuery.trim().length > 1 && searchResults.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-card rounded-xl shadow-lg border border-border z-50 p-3 text-center text-xs text-muted-foreground">
                No results found
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => setShowSearch(true)} className="p-2 rounded-xl hover:bg-accent text-muted-foreground transition-colors">
            <Search size={18} />
          </button>
        )}
      </div>

      <button onClick={toggleTheme} className="p-2 rounded-xl hover:bg-accent text-muted-foreground transition-colors">
        {store.profile.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      {/* Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative p-2 rounded-xl hover:bg-accent text-muted-foreground transition-colors"
        >
          <Bell size={18} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-[10px] text-white font-bold rounded-full flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {showNotifications && (
          <div className="absolute right-0 top-full mt-2 w-80 bg-card rounded-2xl shadow-xl border border-border z-50 overflow-hidden animate-fade-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="font-semibold text-sm">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={() => dispatchUpdate(s => ({ ...s, notifications: s.notifications.map(n => ({ ...n, isRead: true })) }))}
                  className="text-xs text-primary hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto scrollbar-thin">
              {store.notifications.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  <Bell size={28} className="mx-auto mb-2 opacity-40" />
                  <p className="text-sm">No notifications</p>
                </div>
              ) : (
                store.notifications.slice(0, 15).map(n => (
                  <div
                    key={n.id}
                    className={cn('flex gap-3 px-4 py-3 border-b border-border/50 last:border-0 cursor-pointer hover:bg-accent/50 transition-colors', !n.isRead && 'bg-primary/5')}
                    onClick={() => dispatchUpdate(s => ({ ...s, notifications: s.notifications.map(notif => notif.id === n.id ? { ...notif, isRead: true } : notif) }))}
                  >
                    <div className={cn('w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs',
                      n.type === 'bill' && 'bg-orange-100 text-orange-600',
                      n.type === 'budget' && 'bg-red-100 text-red-600',
                      n.type === 'goal' && 'bg-green-100 text-green-600',
                      n.type === 'insight' && 'bg-blue-100 text-blue-600',
                      n.type === 'subscription' && 'bg-purple-100 text-purple-600',
                      n.type === 'warning' && 'bg-yellow-100 text-yellow-600',
                    )}>
                      <Bell size={13} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-foreground leading-tight">{n.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{n.message}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{formatDate(n.date)}</p>
                    </div>
                    {!n.isRead && <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1" />}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => navigate('/settings')}
        className="w-9 h-9 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center flex-shrink-0 hover:bg-primary/90 transition-colors"
      >
        {getInitials(store.profile.name)}
      </button>
    </header>
  );
}
