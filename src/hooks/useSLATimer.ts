import { useEffect, useRef } from 'react';
import { useTicketStore } from '@/store/ticketStore';
import { usePriorityStore } from '@/store/priorityStore';
import { useAlertStore } from '@/store/alertStore';
import { computeSLAInfo, shouldTriggerAlert } from '@/lib/slaCalculations';
import { toast } from 'sonner';

export function useSLATimer() {
  const tickets = useTicketStore((s) => s.tickets);
  const updateTicketSLAStatus = useTicketStore((s) => s.updateTicketSLAStatus);
  const getPriorityByLevel = usePriorityStore((s) => s.getPriorityByLevel);
  const clockMultiplier = useAlertStore((s) => s.clockMultiplier);
  const addAlert = useAlertStore((s) => s.addAlert);
  const registerTriggered = useAlertStore((s) => s.registerTriggered);
  const hasTriggered = useAlertStore((s) => s.hasTriggered);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tick = () => {
    tickets.forEach((ticket) => {
      if (ticket.status === 'resolved' || ticket.status === 'closed') return;

      const priority = getPriorityByLevel(ticket.priority);
      if (!priority) return;

      const slaInfo = computeSLAInfo(ticket, priority, clockMultiplier);

      // Update SLA status in store if changed
      if (slaInfo.status !== ticket.slaStatus) {
        updateTicketSLAStatus(ticket.id, slaInfo.status);
      }

      // Check reminder thresholds
      const triggeredThreshold = shouldTriggerAlert(
        slaInfo.percentConsumed,
        priority.reminderThresholds,
        []  // We track via hasTriggered
      );

      if (triggeredThreshold !== null && !hasTriggered(ticket.id, triggeredThreshold)) {
        registerTriggered(ticket.id, triggeredThreshold);
        const type = slaInfo.isOverdue ? 'breach' : 'reminder';
        const message = slaInfo.isOverdue
          ? `${priority.label} SLA BREACHED — ${ticket.title}`
          : `${priority.label} ticket at ${triggeredThreshold}% SLA — ${ticket.title}`;

        addAlert({
          ticketId: ticket.id,
          ticketTitle: ticket.title,
          type,
          message,
          priority: ticket.priority,
          percentConsumed: slaInfo.percentConsumed,
          escalationLevel: slaInfo.isOverdue ? 3 : 1,
        });

        if (slaInfo.isOverdue) {
          toast.error(message, { duration: 6000 });
        } else if (triggeredThreshold >= 75) {
          toast.warning(message, { duration: 5000 });
        } else {
          toast.info(message, { duration: 4000 });
        }
      }
    });
  };

  useEffect(() => {
    tick(); // initial run
    intervalRef.current = setInterval(tick, 30_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockMultiplier]);
}
