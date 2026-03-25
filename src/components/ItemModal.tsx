import { useState, useEffect } from 'react';
import { Item, Owner, Priority, Status } from '../types';
import { formatDate } from '../utils/dateUtils';

interface ItemModalProps {
  item?: Item | null;          // null/undefined = create mode
  statuses: Status[];
  owners: Owner[];
  defaultStatusId?: string;
  onSave: (data: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'>) => void;
  onUpdate?: (id: string, changes: Partial<Item>) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const PRIORITY_OPTIONS: Priority[] = ['low', 'medium', 'high', 'critical'];

export function ItemModal({
  item, statuses, owners, defaultStatusId,
  onSave, onUpdate, onDelete, onClose
}: ItemModalProps) {
  const isEdit = !!item;
  const firstStatusId = statuses[0]?.id ?? '';

  const [title,       setTitle]       = useState(item?.title ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [statusId,    setStatusId]    = useState(item?.statusId ?? defaultStatusId ?? firstStatusId);
  const [ownerId,     setOwnerId]     = useState(item?.ownerId ?? '');
  const [priority,    setPriority]    = useState<Priority>(item?.priority ?? 'medium');
  const [dueDate,     setDueDate]     = useState(item?.dueDate ? item.dueDate.slice(0, 10) : '');
  const [tagsInput,   setTagsInput]   = useState(item?.tags?.join(', ') ?? '');
  const [notes,       setNotes]       = useState(item?.notes ?? '');
  const [confirmDel,  setConfirmDel]  = useState(false);

  // Sync if item changes (shouldn't happen but be safe)
  useEffect(() => {
    if (!item) return;
    setTitle(item.title);
    setDescription(item.description);
    setStatusId(item.statusId);
    setOwnerId(item.ownerId);
    setPriority(item.priority);
    setDueDate(item.dueDate ? item.dueDate.slice(0, 10) : '');
    setTagsInput(item.tags.join(', '));
    setNotes(item.notes);
  }, [item]);

  const handleSubmit = () => {
    if (!title.trim()) return;
    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);
    const dueDateISO = dueDate ? new Date(dueDate + 'T12:00:00').toISOString() : '';

    if (isEdit && item && onUpdate) {
      onUpdate(item.id, { title: title.trim(), description, statusId, ownerId, priority, dueDate: dueDateISO, tags, notes });
    } else {
      onSave({ title: title.trim(), description, statusId, ownerId, priority, dueDate: dueDateISO, tags, notes });
    }
    onClose();
  };

  const handleDelete = () => {
    if (confirmDel && item && onDelete) {
      onDelete(item.id);
      onClose();
    } else {
      setConfirmDel(true);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        {/* Header */}
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Item' : 'New Item'}</span>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ fontSize: 18, lineHeight: 1 }}>×</button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Title */}
          <div className="form-row">
            <label className="form-label">Title *</label>
            <input
              className="form-input"
              placeholder="What needs to happen?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              autoFocus
            />
          </div>

          {/* Description */}
          <div className="form-row">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Additional context or details…"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
            />
          </div>

          {/* Status + Priority */}
          <div className="form-row form-row-2">
            <div>
              <label className="form-label">Status</label>
              <select className="form-select" value={statusId} onChange={e => setStatusId(e.target.value)}>
                {statuses.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Priority</label>
              <select className="form-select" value={priority} onChange={e => setPriority(e.target.value as Priority)}>
                {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {/* Owner + Due Date */}
          <div className="form-row form-row-2">
            <div>
              <label className="form-label">Owner</label>
              <select className="form-select" value={ownerId} onChange={e => setOwnerId(e.target.value)}>
                <option value="">— Unassigned —</option>
                {owners.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-input"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                style={{ colorScheme: 'dark' }}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="form-row">
            <label className="form-label">Tags (comma-separated)</label>
            <input
              className="form-input"
              placeholder="e.g. urgent, client, phase-2"
              value={tagsInput}
              onChange={e => setTagsInput(e.target.value)}
            />
          </div>

          {/* Notes */}
          <div className="form-row">
            <label className="form-label">Notes</label>
            <textarea
              className="form-textarea"
              placeholder="Internal notes, blockers, decisions…"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* History (edit mode) */}
          {isEdit && item && item.statusHistory.length > 1 && (
            <div className="form-row">
              <label className="form-label">Status History</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {[...item.statusHistory].reverse().slice(0, 5).map((h, i) => {
                  const s = statuses.find(st => st.id === h.statusId);
                  return (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-secondary)' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: s?.color ?? '#888', flexShrink: 0 }} />
                      <span style={{ fontWeight: 600, color: s?.color ?? 'inherit' }}>{s?.label ?? h.statusId}</span>
                      <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
                        {formatDate(h.changedAt)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {isEdit && onDelete && (
            <button
              className={`btn btn-sm ${confirmDel ? 'btn-danger' : 'btn-ghost'}`}
              onClick={handleDelete}
              style={{ marginRight: 'auto' }}
            >
              {confirmDel ? 'Confirm Delete' : 'Delete'}
            </button>
          )}
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleSubmit}
            disabled={!title.trim()}
          >
            {isEdit ? 'Save Changes' : 'Create Item'}
          </button>
        </div>
      </div>
    </div>
  );
}
