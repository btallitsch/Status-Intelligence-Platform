import { ViewMode, Owner } from '../types';
import { IntelligenceReport } from '../types';

interface SidebarProps {
  view: ViewMode;
  onView: (v: ViewMode) => void;
  owners: Owner[];
  report: IntelligenceReport;
  onAddOwner: () => void;
}

const NAV_ITEMS: { view: ViewMode; icon: string; label: string }[] = [
  { view: 'dashboard', icon: '⚡', label: 'Intelligence' },
  { view: 'table',     icon: '☰',  label: 'Items Table'  },
  { view: 'kanban',    icon: '⬛',  label: 'Kanban Board' },
];

export function Sidebar({ view, onView, owners, report, onAddOwner }: SidebarProps) {
  const alertCount = report.alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length;
  const healthColor =
    report.healthScore >= 80 ? 'ok' :
    report.healthScore >= 50 ? '' : 'danger';

  return (
    <aside className="app-sidebar">
      {/* Navigation */}
      <div className="sidebar-section">
        <div className="sidebar-section-label">Views</div>
        {NAV_ITEMS.map(item => (
          <button
            key={item.view}
            className={`sidebar-nav-item ${view === item.view ? 'active' : ''}`}
            onClick={() => onView(item.view)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
            {item.view === 'dashboard' && alertCount > 0 && (
              <span className={`sidebar-count ${healthColor}`}>{alertCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Health snapshot */}
      <div className="sidebar-section" style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 16 }}>
        <div className="sidebar-section-label">Platform Health</div>
        <div style={{ padding: '8px 6px' }}>
          {/* Mini stats */}
          {[
            { label: 'Total Items',  value: report.stats.total,     color: 'var(--text-primary)' },
            { label: 'On Track',     value: report.stats.onTrack,   color: 'var(--good)'         },
            { label: 'At Risk',      value: report.stats.atRisk,    color: 'var(--danger)'       },
            { label: 'Overdue',      value: report.stats.overdue,   color: 'var(--critical)'     },
            { label: 'Unassigned',   value: report.stats.unassigned,color: 'var(--warn)'         },
          ].map(row => (
            <div
              key={row.label}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '4px 6px', fontSize: 12,
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: row.color }}>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Owners */}
      <div className="sidebar-section" style={{ borderTop: '1px solid var(--border)', paddingTop: 16, flex: 1 }}>
        <div
          className="sidebar-section-label"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
        >
          <span>Owners</span>
          <button
            onClick={onAddOwner}
            style={{
              background: 'none', border: 'none', color: 'var(--accent)',
              cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '0 2px',
            }}
            title="Add owner"
          >
            +
          </button>
        </div>
        {owners.map(owner => (
          <div key={owner.id} className="sidebar-owner">
            <div className="owner-avatar" style={{ background: owner.color }}>
              {owner.initials}
            </div>
            <span style={{ fontSize: 12 }}>{owner.name}</span>
          </div>
        ))}
        {owners.length === 0 && (
          <div style={{ padding: '8px 10px', fontSize: 11, color: 'var(--text-muted)' }}>
            No owners yet
          </div>
        )}
      </div>

      {/* Bottom */}
      <div className="sidebar-bottom">
        <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--accent)', fontWeight: 600 }}>
            STATUS IQ
          </span>
          <br />
          <span>Intelligence Platform v1.0</span>
        </div>
      </div>
    </aside>
  );
}
