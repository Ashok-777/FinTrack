import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, CreditCard, TrendingUp, Target,
  Lightbulb, BarChart3, Settings, HelpCircle, HeadphonesIcon,
  LogOut, X, Repeat, Bot, Wallet, Bell
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFinanceStore, dispatchUpdate } from '@/hooks/useFinanceData';
import { toast } from 'sonner';

const NAV_SECTIONS = [
  {
    label: 'General',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/expenses', icon: Receipt, label: 'All Expenses' },
      { to: '/subscriptions', icon: Repeat, label: 'Bill & Subscription' },
      { to: '/investments', icon: TrendingUp, label: 'Investment' },
      { to: '/cards', icon: CreditCard, label: 'Card' },
      { to: '/goals', icon: Target, label: 'Goals' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { to: '/ai-assistant', icon: Bot, label: 'AI Assistant' },
      { to: '/insights', icon: Lightbulb, label: 'Insight' },
      { to: '/analytics', icon: BarChart3, label: 'Analytics' },
    ],
  },
  {
    label: 'Other',
    items: [
      { to: '/settings', icon: Settings, label: 'Setting' },
      { to: '/help', icon: HelpCircle, label: 'Help Center' },
    ],
  },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { store } = useFinanceStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.success('Logged out successfully');
    navigate('/');
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Wallet className="w-4.5 h-4.5 text-primary-foreground" size={18} />
          </div>
          <div>
            <span className="text-lg font-bold text-sidebar-foreground tracking-tight">FinTrack</span>
            <div className="text-[10px] text-muted-foreground font-medium -mt-0.5">AI Finance</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-1.5 rounded-lg hover:bg-sidebar-accent text-muted-foreground"
        >
          <X size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto scrollbar-thin space-y-5">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <p className="px-3 text-[11px] font-semibold text-muted-foreground uppercase tracking-widest mb-2">
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'sidebar-item',
                      isActive
                        ? 'bg-primary text-primary-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent'
                    )
                  }
                >
                  <item.icon size={17} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Upgrade Banner */}
      <div className="mx-3 mb-3 p-3 bg-primary/10 border border-primary/20 rounded-xl">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-5 h-5 bg-primary rounded-md flex items-center justify-center">
            <TrendingUp size={11} className="text-primary-foreground" />
          </div>
          <span className="text-xs font-semibold text-primary">Upgrade to PRO</span>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          Unlock advanced analytics, AI insights & unlimited records
        </p>
      </div>

      {/* Logout */}
      <div className="px-3 pb-4 border-t border-sidebar-border pt-3">
        <button
          onClick={handleLogout}
          className="sidebar-item w-full text-destructive hover:bg-destructive/10"
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
