import { Priority, RiskLevel, Status } from '../types';

// ─── StatusBadge ──────────────────────────────────────────────────────────────

interface StatusBadgeProps {
  status: Status | undefined;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  if (!status) return <span className="badge text-muted">Unknown</span>;
  return (
    <span
      className={`badge ${size === 'sm' ? '' : ''}`}
      style={{
        background: `${status.color}18`,
        color: status.color,
        border: `1px solid ${status.color}40`,
      }}
    >
      <span className="badge-dot" style={{ background: status.color }} />
      {status.label}
    </span>
  );
}

// ─── PriorityBadge ────────────────────────────────────────────────────────────

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string }> = {
  low:      { label: 'Low',      color: '#64748b', bg: 'rgba(100,116,139,0.12)' },
  medium:   { label: 'Medium',   color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  high:     { label: 'High',     color: '#ef4444', bg: 'rgba(239,68,68,0.12)'  },
  critical: { label: 'Critical', color: '#dc2626', bg: 'rgba(220,38,38,0.15)'  },
};

interface PriorityBadgeProps {
  priority: Priority;
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}35` }}
    >
      {cfg.label}
    </span>
  );
}

// ─── RiskBadge ────────────────────────────────────────────────────────────────

const RISK_CONFIG: Record<RiskLevel, { label: string; color: string; bg: string }> = {
  none:     { label: 'On Track',  color: '#34d399', bg: 'rgba(52,211,153,0.12)'  },
  low:      { label: 'Low Risk',  color: '#10b981', bg: 'rgba(16,185,129,0.12)'  },
  medium:   { label: 'At Risk',   color: '#f59e0b', bg: 'rgba(245,158,11,0.12)'  },
  high:     { label: 'High Risk', color: '#ef4444', bg: 'rgba(239,68,68,0.12)'   },
  critical: { label: 'Critical',  color: '#dc2626', bg: 'rgba(220,38,38,0.15)'   },
};

interface RiskBadgeProps {
  risk: RiskLevel;
}

export function RiskBadge({ risk }: RiskBadgeProps) {
  const cfg = RISK_CONFIG[risk];
  return (
    <span
      className="badge"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}35` }}
    >
      <span
        className="badge-dot"
        style={{
          background: cfg.color,
          animation: risk === 'critical' ? 'pulse 1.5s infinite' : undefined,
        }}
      />
      {cfg.label}
    </span>
  );
}
