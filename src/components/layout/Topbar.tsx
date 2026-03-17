import { useNavigate, useLocation } from 'react-router-dom';
import { AlertBell } from '@/components/shared/AlertBell';
import { cn } from '@/lib/utils';
import { Search, User } from 'lucide-react';
import { useState } from 'react';
import { useAlertStore } from '@/store/alertStore';

const pageTitles: Record<string, { title: string; description: string }> = {
  '/': { title: 'Dashboard', description: 'Overview of SLA performance and active tickets' },
  '/tickets': { title: 'Ticket Management', description: 'View and manage all support tickets' },
  '/priorities': { title: 'Priority Configuration', description: 'Configure SLA time limits per priority level' },
  '/escalation': { title: 'Escalation Management', description: 'Organization hierarchy and escalation rules' },
  '/alerts': { title: 'Alerts & Reminders', description: 'SLA alerts, notifications, and simulation' },
};

export function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = pageTitles[location.pathname] ?? { title: 'SLA Manager', description: '' };
  const clockMultiplier = useAlertStore((s) => s.clockMultiplier);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-card px-6">
      {/* Page title */}
      <div>
        <h1 className="text-base font-semibold text-foreground">{page.title}</h1>
        <p className="text-xs text-muted-foreground">{page.description}</p>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {clockMultiplier > 1 && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
            ⚡ {clockMultiplier}x speed
          </span>
        )}

        <AlertBell onClick={() => navigate('/alerts')} />

        <div className="flex items-center gap-2 rounded-full border bg-background px-3 py-1.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <User className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs font-medium">Admin</span>
        </div>
      </div>
    </header>
  );
}
