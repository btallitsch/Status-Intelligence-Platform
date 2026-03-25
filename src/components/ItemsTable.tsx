import { useState, useMemo } from 'react';
import { Item, Owner, Status, IntelligenceReport, Priority } from '../types';
import { StatusBadge, PriorityBadge, RiskBadge } from './Badges';
import { formatRelative, formatDate } from '../utils/dateUtils';

interface ItemsTableProps {
  items: Item[];
  statuses: Status[];
  owners: Owner[];
  report: IntelligenceReport;
  searchQuery: string;
  onOpenItem: (item: Item) => void;
  onNewItem: () => void;
}

type SortKey = 'title' | 'status' | 'priority' | 'owner' | 'dueDate' | 'risk' | 'updatedAt';
type SortDir = 'asc' | 'desc';

const PRIORITY_ORDER: Record<Priority, number> = { critical: 4, high: 3, medium: 2, low: 1 };
const RISK_ORDER: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1, none: 0 };

export function ItemsTable({
  items, statuses, owners, report, searchQuery, onOpenItem, onNewItem,
}: ItemsTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('risk');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterOwner, setFilterOwner] = useState('');
  const [filterPriority, setFilterPriority] = useState('');

  const statusMap = Object.fromEntries(statuses.map(s => [s.id, s]));
  const ownerMap  = Object.fromEntries(owners.map(o => [o.id, o]));

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = useMemo(() => {
    let result = [...items];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    if (filterStatus) result = result.filter(i => i.statusId === filterStatus);
    if (filterOwner === 'none') result = result.filter(i => !i.ownerId);
    else if (filterOwner) result = result.filter(i => i.ownerId === filterOwner);
    if (filterPriority) result = result.filter(i => i.priority === filterPriority);
    result.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'title':     cmp = a.title.localeCompare(b.title); break;
        case 'status':    cmp = (statusMap[a.statusId]?.order ?? 0) - (statusMap[b.statusId]?.order ?? 0); break;
        case 'priority':  cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]; break;
        case 'owner':     cmp = (ownerMap[a.ownerId]?.name ?? 'zzz').localeCompare(ownerMap[b.ownerId]?.name ?? 'zzz'); break;
        case 'dueDate':   cmp = (a.dueDate || 'z').localeCompare(b.dueDate || 'z'); break;
        case 'risk':      cmp = RISK_ORDER[report.itemRisk[a.id] ?? 'none'] - RISK_ORDER[report.itemRisk[b.id] ?? 'none']; break;
        case 'updatedAt': cmp = a.updatedAt.localeCompare(b.updatedAt); break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [items, searchQuery, filterStatus, filterOwner, filterPriority, sortKey, sortDir, statusMap, ownerMap, report.itemRisk]);

  const SortTh = ({ col, label }: { col: SortKey; label: string }) => (
    <th onClick={() => handleSort(col)}>
      {label}
      {sortKey === col && <span className="sort-arrow">{sortDir === 'asc' ? '↑' : '↓'}</span>}
    </th>
  );

  return (
    <div className="items-view">
      <div className="items-toolbar">
        <select className="filter-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Stages</option>
          {statuses.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select className="filter-select" value={filterOwner} onChange={e => setFilterOwner(e.target.value)}>
          <option value="">All Owners</option>
          <option value="none">Unassigned</option>
          {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
        <select className="filter-select" value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priorities</option>
          {(['critical','high','medium','low'] as Priority[]).map(p => (
            <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
          ))}
        </select>
        {(filterStatus || filterOwner || filterPriority) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setFilterStatus(''); setFilterOwner(''); setFilterPriority(''); }}>
            Clear Filters
          </button>
        )}
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {filtered.length} / {items.length}
        </span>
        <button className="btn btn-primary btn-sm" onClick={onNewItem}>+ New Item</button>
      </div>

      {filtered.length === 0 ? (
        <div className="no-items">
          <div className="no-items-icon">🔍</div>
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 6 }}>No items match your filters</div>
          <div className="text-muted">Try clearing filters or adding a new item</div>
        </div>
      ) : (
        <table className="items-table">
          <thead>
            <tr>
              <SortTh col="risk"      label="Risk"     />
              <SortTh col="title"     label="Item"     />
              <SortTh col="status"    label="Stage"    />
              <SortTh col="priority"  label="Priority" />
              <SortTh col="owner"     label="Owner"    />
              <SortTh col="dueDate"   label="Due"      />
              <SortTh col="updatedAt" label="Updated"  />
              <th>Tags</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => {
              const risk   = report.itemRisk[item.id] ?? 'none';
              const status = statusMap[item.statusId];
              const owner  = ownerMap[item.ownerId ?? ''];
              const dueDays = item.dueDate ? Math.round((new Date(item.dueDate).getTime() - Date.now()) / 86_400_000) : null;
              return (
                <tr key={item.id} onClick={() => onOpenItem(item)}>
                  <td><RiskBadge risk={risk} /></td>
                  <td>
                    <div className="item-title-cell">
                      {item.title}
                      {item.description && (
                        <small>{item.description.slice(0, 60)}{item.description.length > 60 ? '…' : ''}</small>
                      )}
                    </div>
                  </td>
                  <td><StatusBadge status={status} /></td>
                  <td><PriorityBadge priority={item.priority} /></td>
                  <td>
                    {owner ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div className="owner-avatar" style={{ background: owner.color }}>{owner.initials}</div>
                        <span style={{ fontSize: 12 }}>{owner.name}</span>
                      </div>
                    ) : (
                      <span style={{ fontSize: 11, color: 'var(--warn)' }}>Unassigned</span>
                    )}
                  </td>
                  <td>
                    {item.dueDate ? (
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: 11,
                        color: dueDays !== null && dueDays < 0 ? 'var(--critical)'
                             : dueDays !== null && dueDays <= 2 ? 'var(--danger)'
                             : 'var(--text-secondary)',
                        fontWeight: dueDays !== null && dueDays < 0 ? 700 : 400,
                      }} title={formatDate(item.dueDate)}>
                        {dueDays !== null && dueDays < 0 ? `${Math.abs(dueDays)}d overdue` : formatRelative(item.dueDate)}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>—</span>
                    )}
                  </td>
                  <td>
                    <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {formatRelative(item.updatedAt)}
                    </span>
                  </td>
                  <td>
                    <div className="item-tags">
                      {item.tags.slice(0, 3).map(tag => <span key={tag} className="tag">{tag}</span>)}
                      {item.tags.length > 3 && <span className="tag">+{item.tags.length - 3}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
