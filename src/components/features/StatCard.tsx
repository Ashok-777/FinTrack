import { ReactNode } from 'react';
import { MoreHorizontal, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  iconBg?: string;
  change?: number; // percentage
  changeLabel?: string;
  children?: ReactNode;
  className?: string;
  footer?: ReactNode;
}

export default function StatCard({
  title,
  value,
  icon,
  iconBg = 'bg-primary/10',
  change,
  changeLabel,
  children,
  className,
  footer,
}: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className={cn('bg-card rounded-2xl p-5 card-shadow card-hover', className)}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center', iconBg)}>
            {icon}
          </div>
          <span className="text-sm font-medium text-muted-foreground">{title}</span>
        </div>
        <button className="p-1 rounded-lg hover:bg-accent text-muted-foreground transition-colors">
          <MoreHorizontal size={15} />
        </button>
      </div>

      {children ? (
        children
      ) : (
        <>
          <p className="text-2xl font-bold text-foreground mb-2.5 leading-none">{value}</p>
          {change !== undefined && (
            <div className={cn(
              'inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full',
              isPositive
                ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400'
                : 'text-red-500 bg-red-50 dark:bg-red-950/50 dark:text-red-400'
            )}>
              {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {Math.abs(change).toFixed(1)}% {changeLabel}
            </div>
          )}
        </>
      )}

      {footer && <div className="mt-3 pt-3 border-t border-border">{footer}</div>}
    </div>
  );
}
