import { IndustryKey, IntelligenceReport, Item, Owner, Status } from '../types';
import { IntelligencePanel } from './IntelligencePanel';
import { StatusBadge, PriorityBadge, RiskBadge } from './Badges';
import { formatRelative } from '../utils/dateUtils';
import { ALL_INDUSTRIES } from '../utils/industryTemplates';

interface DashboardProps {
  industry: IndustryKey;
  items: Item[];
  statuses: Status[];
  owners: Owner[];
  report: IntelligenceReport;
  onOpenItem: (item: Item) => void;
  onNewItem: () => void;
}

export function Dashboard({ industry, items, statuses, owners, report, onOpenItem, onNewItem }: DashboardProps) {
  const currentIndustry = ALL_INDUSTRIES.find(i => i.key === industry);
  const statusMap = Object.fromEntries(statuses.map(s => [s.id, s]));
  const ownerMap  = Object.fromEntries(owners.map(o => [o.id, o]));

  // Sort items by risk for the "needs attention" list
  const riskOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1, none: 0 };
  const atRiskItems = [...items]
    .filter(i => {
      const r = report.itemRisk[i.id] ?? 'none';
      return r !== 'none' && !statusMap[i.statusId]?.terminal;
    })
    .sort((a, b) => {
      const ra = report.itemRisk[a.id] ?? 'none';
      const rb = report.itemRisk[b.id] ?? 'none';
      return riskOrder[rb] - riskOrder[ra];
    })
    .slice(0, 8);

  const onTrackCount  = report.stats.onTrack;
  const atRiskCount   = report.stats.atRisk;
  const overdueCount  = report.stats.overdue;
  const unassigned    = report.stats.unassigned;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Welcome bar */}
      <div className="dash-welcome">
        <h1>{currentIndustry?.emoji} {currentIndustry?.label} — Intelligence Dashboard</h1>
        <p>{items.length} items tracked · {report.alerts.length} active alert{report.alerts.length !== 1 ? 's' : ''} · Health score {report.healthScore}/100</p>
      </div>

      {/* Stats */}
      <div className="stats-bar">
        <div className={`stat-card ${overdueCount > 0 ? 'alert' : 'good'}`}>
          <div style={{ position: 'absolute', top: 10, right: 12, fontSize: 22 }}>🕒</div>
          <div className="stat-label">Overdue</div>
          <div className={`stat-value ${overdueCount > 0 ? 'alert' : 'good'}`}>{overdueCount}</div>
          <div className="stat-sub">{overdueCount === 0 ? 'Nothing past due' : `${overdueCount} need immediate attention`}</div>
          <div className="stat-glow" style={{ background: overdueCount > 0 ? 'var(--danger)' : 'var(--good)' }} />
        </div>

        <div className={`stat-card ${atRiskCount > 0 ? 'warn' : 'good'}`}>
          <div style={{ position: 'absolute', top: 10, right: 12, fontSize: 22 }}>⚠️</div>
          <div className="stat-label">At Risk</div>
          <div className={`stat-value ${atRiskCount > 0 ? 'warn' : 'good'}`}>{atRiskCount}</div>
          <div className="stat-sub">high/critical risk items</div>
          <div className="stat-glow" style={{ background: atRiskCount > 0 ? 'var(--warn)' : 'var(--good)' }} />
        </div>

        <div className={`stat-card ${onTrackCount === items.length ? 'good' : ''}`}>
          <div style={{ position: 'absolute', top: 10, right: 12, fontSize: 22 }}>✅</div>
          <div className="stat-label">On Track</div>
          <div className={`stat-value ${onTrackCount > atRiskCount ? 'good' : 'neutral'}`}>{onTrackCount}</div>
          <div className="stat-sub">of {items.filter(i => !statusMap[i.statusId]?.terminal).length} active items</div>
          <div className="stat-glow" style={{ background: 'var(--good)' }} />
        </div>

        <div className={`stat-card ${unassigned > 0 ? 'warn' : 'good'}`}>
          <div style={{ position: 'absolute', top: 10, right: 12, fontSize: 22 }}>👤</div>
          <div className="stat-label">Unassigned</div>
          <div className={`stat-value ${unassigned > 0 ? 'warn' : 'good'}`}>{unassigned}</div>
          <div className="stat-sub">{unassigned === 0 ? 'All items have owners' : 'items without owners'}</div>
          <div className="stat-glow" style={{ background: unassigned > 0 ? 'var(--warn)' : 'var(--good)' }} />
        </div>
      </div>

      {/* Body split */}
      <div className="dashboard-body" style={{ flex: 1, overflow: 'hidden' }}>
        {/* Left: at-risk items */}
        <div className="dashboard-left">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div className="section-label" style={{ margin: 0 }}>
              {atRiskItems.length > 0 ? 'Items Needing Attention' : 'All Items On Track'}
            </div>
            <button className="btn btn-ghost btn-sm" onClick={onNewItem}>
              + Add Item
            </button>
          </div>

          {atRiskItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}>
                Everything looks good!
              </div>
              <div style={{ fontSize: 13 }}>No items are at risk or overdue right now.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {atRiskItems.map(item => {
                const risk = report.itemRisk[item.id] ?? 'none';
                const status = statusMap[item.statusId];
                const owner = ownerMap[item.ownerId ?? ''];
                return (
                  <div
                    key={item.id}
                    className={`card card-sm kanban-card risk-${risk}`}
                    style={{ cursor: 'pointer', display: 'flex', gap: 12, alignItems: 'flex-start' }}
                    onClick={() => onOpenItem(item)}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>{item.title}</span>
                        {item.dueDate && (
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)', fontSize: 11,
                              color: (() => {
                                const d = new Date(item.dueDate).getTime() - Date.now();
                                if (d < 0) return 'var(--critical)';
                                if (d < 86400000 * 2) return 'var(--danger)';
                                return 'var(--text-muted)';
                              })(),
                            }}
                          >
                            Due {formatRelative(item.dueDate)}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                        <RiskBadge risk={risk} />
                        <StatusBadge status={status} />
                        <PriorityBadge priority={item.priority} />
                        {owner ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <div className="owner-avatar" style={{ background: owner.color, width: 18, height: 18, fontSize: 8 }}>
                              {owner.initials}
                            </div>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{owner.name}</span>
                          </div>
                        ) : (
                          <span style={{ fontSize: 11, color: 'var(--warn)' }}>⚠ No owner</span>
                        )}
                      </div>
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: 16, marginTop: 2 }}>›</div>
                  </div>
                );
              })}
              {atRiskItems.length < report.stats.atRisk + report.stats.overdue && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                  Switch to Table view to see all items
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: intelligence panel */}
        <div className="dashboard-right">
          <IntelligencePanel report={report} onFocusItem={() => {}} />
        </div>
      </div>
    </div>
  );
}
