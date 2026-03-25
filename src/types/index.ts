// ─── Core Domain ─────────────────────────────────────────────────────────────

export type Priority = 'low' | 'medium' | 'high' | 'critical';
export type RiskLevel = 'none' | 'low' | 'medium' | 'high' | 'critical';
export type ViewMode = 'dashboard' | 'table' | 'kanban';
export type IndustryKey =
  | 'marketing'
  | 'healthcare'
  | 'field_services'
  | 'consulting'
  | 'engineering';

export interface Status {
  id: string;
  label: string;
  color: string;       // hex color for the badge / kanban column
  order: number;       // left-to-right pipeline order
  expectedDays: number; // how long items typically stay here
  terminal: boolean;   // true = end-state (done / live / closed)
}

export interface Owner {
  id: string;
  name: string;
  initials: string;
  color: string; // avatar bg color
}

export interface StatusChange {
  statusId: string;
  changedAt: string; // ISO timestamp
}

export interface Item {
  id: string;
  title: string;
  description: string;
  statusId: string;
  ownerId: string;    // '' = unassigned
  priority: Priority;
  tags: string[];
  dueDate: string;    // ISO date string or ''
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusChange[]; // ordered oldest → newest
  notes: string;
}

// ─── Industry Templates ───────────────────────────────────────────────────────

export interface IndustryTemplate {
  key: IndustryKey;
  label: string;
  emoji: string;
  description: string;
  statuses: Status[];
}

// ─── Intelligence Engine ──────────────────────────────────────────────────────

export type AlertType =
  | 'overdue'
  | 'near_deadline'
  | 'stale'
  | 'no_owner'
  | 'owner_overload'
  | 'high_priority_unassigned';

export interface IntelligenceAlert {
  id: string;
  itemId: string | null; // null = aggregate alert
  type: AlertType;
  severity: RiskLevel;
  title: string;
  description: string;
  affectedCount?: number;
}

export interface ActionSuggestion {
  id: string;
  icon: string;
  title: string;
  description: string;
  affectedItemIds: string[];
  urgency: 'now' | 'today' | 'this_week';
}

export interface IntelligenceReport {
  generatedAt: string;
  healthScore: number; // 0–100
  alerts: IntelligenceAlert[];
  suggestions: ActionSuggestion[];
  itemRisk: Record<string, RiskLevel>; // itemId → highest risk level
  stats: {
    total: number;
    onTrack: number;
    atRisk: number;
    overdue: number;
    unassigned: number;
    stale: number;
  };
}

// ─── App State ────────────────────────────────────────────────────────────────

export interface AppState {
  industry: IndustryKey;
  statuses: Status[];
  owners: Owner[];
  items: Item[];
}
