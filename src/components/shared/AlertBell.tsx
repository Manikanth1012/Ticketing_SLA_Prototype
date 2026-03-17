import { Bell } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAlertStore } from '@/store/alertStore';

interface AlertBellProps {
  onClick?: () => void;
  className?: string;
}

export function AlertBell({ onClick, className }: AlertBellProps) {
  const unread = useAlertStore((s) => s.getUnreadCount());

  return (
    <button
      onClick={onClick}
      className={cn(
        'relative inline-flex items-center justify-center rounded-full p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors',
        className
      )}
      aria-label={`Alerts (${unread} unread)`}
    >
      <Bell className={cn('h-5 w-5', unread > 0 && 'text-amber-500')} />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </button>
  );
}
