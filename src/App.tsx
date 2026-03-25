import { useState } from 'react';
import { Item, IndustryKey, ViewMode } from './types';
import { useItems } from './hooks/useItems';
import { useIntelligence } from './hooks/useIntelligence';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { ItemsTable } from './components/ItemsTable';
import { KanbanBoard } from './components/KanbanBoard';
import { ItemModal } from './components/ItemModal';

export function App() {
  const {
    industry, items, owners, statuses,
    switchIndustry,
    addItem, updateItem, deleteItem, moveItemStatus,
    addOwner,
  } = useItems();

  const report = useIntelligence(items, statuses, owners);

  const [view, setView]             = useState<ViewMode>('dashboard');
  const [searchQuery, setSearch]    = useState('');
  const [modalItem, setModalItem]   = useState<Item | null | 'new'>('new' as 'new' | Item | null);
  const [showModal, setShowModal]   = useState(false);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [newOwnerName, setNewOwnerName]     = useState('');

  // ── Modal helpers ──────────────────────────────────────────────────────────
  const openNew   = () => { setModalItem(null); setShowModal(true); };
  const openEdit  = (item: Item) => { setModalItem(item); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setModalItem(null); };

  // ── Industry switch ────────────────────────────────────────────────────────
  const handleSwitchIndustry = (key: IndustryKey) => {
    switchIndustry(key);
    setView('dashboard');
    setSearch('');
  };

  // ── Owner add ──────────────────────────────────────────────────────────────
  const handleAddOwner = () => {
    if (newOwnerName.trim()) {
      addOwner(newOwnerName.trim());
      setNewOwnerName('');
    }
    setShowOwnerModal(false);
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <Header
        industry={industry}
        onNewItem={openNew}
        onSwitchIndustry={handleSwitchIndustry}
        searchQuery={searchQuery}
        onSearch={setSearch}
      />

      {/* Sidebar */}
      <Sidebar
        view={view}
        onView={setView}
        owners={owners}
        report={report}
        onAddOwner={() => setShowOwnerModal(true)}
      />

      {/* Main content */}
      <main className="app-main">
        {view === 'dashboard' && (
          <Dashboard
            industry={industry}
            items={items}
            statuses={statuses}
            owners={owners}
            report={report}
            onOpenItem={openEdit}
            onNewItem={openNew}
          />
        )}
        {view === 'table' && (
          <ItemsTable
            items={items}
            statuses={statuses}
            owners={owners}
            report={report}
            searchQuery={searchQuery}
            onOpenItem={openEdit}
            onNewItem={openNew}
          />
        )}
        {view === 'kanban' && (
          <KanbanBoard
            items={items}
            statuses={statuses}
            owners={owners}
            report={report}
            searchQuery={searchQuery}
            onOpenItem={openEdit}
            onMoveItem={moveItemStatus}
            onNewItem={openNew}
          />
        )}
      </main>

      {/* Item Create/Edit Modal */}
      {showModal && (
        <ItemModal
          item={typeof modalItem === 'object' && modalItem !== null ? modalItem : undefined}
          statuses={statuses}
          owners={owners}
          onSave={addItem}
          onUpdate={updateItem}
          onDelete={deleteItem}
          onClose={closeModal}
        />
      )}

      {/* Add Owner Modal */}
      {showOwnerModal && (
        <div
          className="modal-overlay"
          onClick={e => { if (e.target === e.currentTarget) setShowOwnerModal(false); }}
        >
          <div className="modal" style={{ width: 360 }}>
            <div className="modal-header">
              <span className="modal-title">Add Owner</span>
              <button
                className="btn btn-ghost btn-icon"
                onClick={() => setShowOwnerModal(false)}
                style={{ fontSize: 18 }}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <label className="form-label">Full Name</label>
                <input
                  className="form-input"
                  placeholder="e.g. Jordan Lee"
                  value={newOwnerName}
                  onChange={e => setNewOwnerName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddOwner()}
                  autoFocus
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost btn-sm" onClick={() => setShowOwnerModal(false)}>
                Cancel
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={handleAddOwner}
                disabled={!newOwnerName.trim()}
              >
                Add Owner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
