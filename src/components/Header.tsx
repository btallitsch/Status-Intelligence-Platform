import { useState } from 'react';
import { IndustryKey } from '../types';
import { ALL_INDUSTRIES } from '../utils/industryTemplates';

interface HeaderProps {
  industry: IndustryKey;
  onNewItem: () => void;
  onSwitchIndustry: (k: IndustryKey) => void;
  searchQuery: string;
  onSearch: (q: string) => void;
}

export function Header({ industry, onNewItem, onSwitchIndustry, searchQuery, onSearch }: HeaderProps) {
  const [showIndustryMenu, setShowIndustryMenu] = useState(false);
  const current = ALL_INDUSTRIES.find(i => i.key === industry);

  return (
    <header className="app-header">
      {/* Logo */}
      <div className="header-logo">
        <div className="header-logo-icon">⚡</div>
        <div>
          <span className="header-logo-text">Status IQ</span>
          <span className="header-logo-sub">Intelligence Platform</span>
        </div>
      </div>

      <div className="header-divider" />

      {/* Industry selector */}
      <div style={{ position: 'relative' }}>
        <button
          className="header-industry-badge"
          onClick={() => setShowIndustryMenu(v => !v)}
        >
          <span>{current?.emoji}</span>
          <span>{current?.label}</span>
          <span style={{ fontSize: 9, opacity: 0.7 }}>▼</span>
        </button>
        {showIndustryMenu && (
          <>
            <div
              style={{ position: 'fixed', inset: 0, zIndex: 99 }}
              onClick={() => setShowIndustryMenu(false)}
            />
            <div
              style={{
                position: 'absolute', top: '100%', left: 0, marginTop: 6,
                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: 6, zIndex: 100,
                minWidth: 220, boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
              }}
            >
              {ALL_INDUSTRIES.map(ind => (
                <button
                  key={ind.key}
                  onClick={() => { onSwitchIndustry(ind.key); setShowIndustryMenu(false); }}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 10,
                    width: '100%', padding: '9px 12px',
                    background: ind.key === industry ? 'var(--accent-dim)' : 'transparent',
                    border: 'none', borderRadius: 'var(--radius)',
                    cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s',
                  }}
                  onMouseEnter={e => {
                    if (ind.key !== industry)
                      (e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)';
                  }}
                  onMouseLeave={e => {
                    if (ind.key !== industry)
                      (e.currentTarget as HTMLElement).style.background = 'transparent';
                  }}
                >
                  <span style={{ fontSize: 18 }}>{ind.emoji}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{ind.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>{ind.description}</div>
                  </div>
                </button>
              ))}
              <div style={{ borderTop: '1px solid var(--border)', margin: '6px 0 4px', padding: '4px 12px 2px' }}>
                <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
                  Switching loads sample data
                </span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="header-spacer" />

      {/* Search */}
      <label className="header-search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Search items…"
          value={searchQuery}
          onChange={e => onSearch(e.target.value)}
        />
        {searchQuery && (
          <button
            onClick={() => onSearch('')}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, fontSize: 14 }}
          >
            ×
          </button>
        )}
      </label>

      {/* New item */}
      <button className="btn btn-primary" onClick={onNewItem}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 5v14M5 12h14" />
        </svg>
        New Item
      </button>
    </header>
  );
}
