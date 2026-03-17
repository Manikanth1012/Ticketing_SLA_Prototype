import { Outlet } from 'react-router-dom';
import { Sidebar, useSidebarState } from './Sidebar';
import { Topbar } from './Topbar';
import { useSLATimer } from '@/hooks/useSLATimer';

export function AppShell() {
  const { collapsed, toggle } = useSidebarState();

  // Start the global SLA timer
  useSLATimer();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar collapsed={collapsed} onToggle={toggle} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
