import { Item, Owner, Status, IntelligenceReport } from '../types';
import { PriorityBadge, RiskBadge } from './Badges';
import { formatRelative } from '../utils/dateUtils';

interface KanbanBoardProps {
  items: Item[];
  statuses: Status[];
  owners: Owner[];
  report: IntelligenceReport;
  searchQuery: string;
  onOpenItem: (item: Item) => void;
  onMoveItem: (itemId: string, dir: 'forward' | 'back') => void;
  onNewItem: () => void;
}

export function KanbanBoard({ items, statuses, owners, report, searchQuery, onOpenItem, onMoveItem, onNewItem }: KanbanBoardProps) {
  const ownerMap = Object.fromEntries(owners.map(o => [o.id, o]));
  const filtered = searchQuery.trim()
    ? items.filter(i => { const q = searchQuery.toLowerCase(); return i.title.toLowerCase().includes(q) || i.tags.some(t => t.toLowerCase().includes(q)); })
    : items;
  const sortedStatuses = [...statuses].sort((a, b) => a.order - b.order);

  return (
    <div className="kanban-view">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {filtered.length} item{filtered.length !== 1 ? 's' : ''}{searchQuery ? ` matching "${searchQuery}"` : ''}
        </span>
        <div style={{ flex: 1 }} />
        <button className="btn btn-primary btn-sm" onClick={onNewItem}>+ New Item</button>
      </div>
      <div className="kanban-board">
        {sortedStatuses.map((status, statusIdx) => {
          const riskOrd: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1, none: 0 };
          const colItems = filtered.filter(i => i.statusId === status.id)
            .sort((a, b) => riskOrd[report.itemRisk[b.id] ?? 'none'] - riskOrd[report.itemRisk[a.id] ?? 'none']);
          const isFirst = statusIdx === 0;
          const isLast  = statusIdx === sortedStatuses.length - 1;
          return (
            <div key={status.id} className="kanban-column">
              <div className="kanban-col-header">
                <div className="kanban-col-dot" style={{ background: status.color }} />
                <span className="kanban-col-label">{status.label}</span>
                {status.expectedDays > 0 && (
                  <span style={{ fontSize: 10, color: 'var(--text-muted)', marginLeft: 2 }}>≤{status.expectedDays}d</span>
                )}
                <span className="kanban-col-count">{colItems.length}</span>
              </div>
              <div className="kanban-cards">
                {colItems.length === 0 && <div className="kanban-empty">Empty</div>}
                {colItems.map(item => {
                  const risk  = report.itemRisk[item.id] ?? 'none';
                  const owner = ownerMap[item.ownerId ?? ''];
                  const dueDays = item.dueDate ? Math.round((new Date(item.dueDate).getTime() - Date.now()) / 86_400_000) : null;
                  return (
                    <div key={item.id} className={`kanban-card risk-${risk}`} onClick={() => onOpenItem(item)}>
                      <div className="kanban-card-title">{item.title}</div>
                      <div className="kanban-card-meta">
                        <PriorityBadge priority={item.priority} />
                        {item.dueDate && (
                          <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: dueDays !== null && dueDays < 0 ? 'var(--critical)' : dueDays !== null && dueDays <= 1 ? 'var(--danger)' : 'var(--text-muted)' }}>
                            {dueDays !== null && dueDays < 0 ? `${Math.abs(dueDays)}d overdue` : formatRelative(item.dueDate)}
                          </span>
                        )}
                        {risk !== 'none' && <RiskBadge risk={risk} />}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          {owner ? (
                            <>
                              <div className="owner-avatar" style={{ background: owner.color, width: 18, height: 18, fontSize: 8 }}>{owner.initials}</div>
                              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{owner.name.split(' ')[0]}</span>
                            </>
                          ) : (
                            <span style={{ fontSize: 10, color: 'var(--warn)' }}>No owner</span>
                          )}
                        </div>
                        <div className="kanban-card-actions" onClick={e => e.stopPropagation()}>
                          {!isFirst && <button className="move-btn" title="Move back" onClick={() => onMoveItem(item.id, 'back')}>←</button>}
                          {!isLast  && <button className="move-btn" title="Move forward" onClick={() => onMoveItem(item.id, 'forward')}>→</button>}
                        </div>
                      </div>
                      {item.tags.length > 0 && (
                        <div className="item-tags" style={{ marginTop: 6 }}>
                          {item.tags.slice(0, 2).map(tag => <span key={tag} className="tag">{tag}</span>)}
                          {item.tags.length > 2 && <span className="tag">+{item.tags.length - 2}</span>}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
