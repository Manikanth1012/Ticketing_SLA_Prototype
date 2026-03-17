// ─── Priority ───────────────────────────────────────────────────────────────

export type SLAPriorityLevel = 'low' | 'medium' | 'major' | 'critical';
export type SLAStatus = 'on_track' | 'at_risk' | 'breached' | 'paused';
export type TicketStatus = 'open' | 'in_progress' | 'pending' | 'resolved' | 'closed';
export type NotificationChannel = 'email' | 'sms' | 'in_app';
export type AlertType = 'reminder' | 'escalation' | 'breach';

export interface Priority {
  id: string;
  level: SLAPriorityLevel;
  label: string;
  color: string;           // hex color
  bgColor: string;         // tailwind bg class
  textColor: string;       // tailwind text class
  borderColor: string;     // tailwind border class
  responseTimeHours: number;
  resolutionTimeHours: number;
  reminderThresholds: number[];  // % of SLA consumed, e.g. [50, 75, 90]
  isActive: boolean;
}

// ─── Ticket ──────────────────────────────────────────────────────────────────

export interface Ticket {
  id: string;
  title: string;
  description: string;
  priority: SLAPriorityLevel;
  status: TicketStatus;
  slaStatus: SLAStatus;
  createdAt: Date;
  updatedAt: Date;
  dueAt: Date;
  resolvedAt?: Date;
  assignedTo: string;
  assignedTeam: string;
  reportedBy: string;
  category: string;
  tags: string[];
}

// ─── Organisation / Escalation ───────────────────────────────────────────────

export interface OrgNode {
  id: string;
  name: string;
  role: string;
  email: string;
  phone?: string;
  avatar?: string;
  level: number;         // 1 = L1 Support, 2 = L2, 3 = Manager, 4 = Director
  department: string;
  children: OrgNode[];
}

export interface EscalationRule {
  id: string;
  name: string;
  priorityLevel: SLAPriorityLevel;
  escalationLevel: number;       // 1, 2, 3 ...
  triggerAtPercent: number;      // escalate when X% of SLA time consumed
  notifyOrgNodeIds: string[];
  channels: NotificationChannel[];
  autoEscalate: boolean;
  message?: string;
  isActive: boolean;
}

// ─── Alert ───────────────────────────────────────────────────────────────────

export interface Alert {
  id: string;
  ticketId: string;
  ticketTitle: string;
  type: AlertType;
  message: string;
  priority: SLAPriorityLevel;
  createdAt: Date;
  read: boolean;
  escalationLevel?: number;
  acknowledgedBy?: string;
  percentConsumed?: number;
}

// ─── Alert Config ─────────────────────────────────────────────────────────────

export interface AlertConfig {
  id: string;
  priorityLevel: SLAPriorityLevel;
  enabledChannels: NotificationChannel[];
  reminderEnabled: boolean;
  escalationEnabled: boolean;
  breachEnabled: boolean;
  cooldownMinutes: number;   // min time between repeat alerts
}

// ─── Dashboard Stats ─────────────────────────────────────────────────────────

export interface DashboardStats {
  totalOpen: number;
  totalInProgress: number;
  onTrack: number;
  atRisk: number;
  breached: number;
  resolvedToday: number;
  avgResolutionHours: number;
  slaComplianceRate: number; // 0-100
}

export interface SLABreachChartData {
  name: string;
  breached: number;
  atRisk: number;
  onTrack: number;
}

export interface PriorityDistChartData {
  name: string;
  value: number;
  color: string;
}
