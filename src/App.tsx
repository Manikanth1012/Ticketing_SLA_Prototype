import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { TicketListPage } from '@/pages/TicketListPage';
import { PriorityConfigPage } from '@/pages/PriorityConfigPage';
import { EscalationPage } from '@/pages/EscalationPage';
import { AlertsPage } from '@/pages/AlertsPage';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
        toastOptions={{
          style: {
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '13px',
          },
        }}
      />
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/tickets" element={<TicketListPage />} />
          <Route path="/priorities" element={<PriorityConfigPage />} />
          <Route path="/escalation" element={<EscalationPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
