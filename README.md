# Status Intelligence Platform

A cross-industry status tracking and intelligence engine built with React + TypeScript + Vite.

## Concept

Everything is an **item** with a **status** moving through **time** with **owners**.
The platform detects delays, identifies risks, and suggests actions automatically.

## Industries Supported:

| Industry | Use Case |
|---|---|
| 📣 Marketing Agency | Campaigns, content, creative deliverables |
| 🏥 Healthcare Clinic | Patient cases, appointments, care pathways |
| 🔧 Field Services | Work orders, dispatches, on-site operations |
| 💼 Consulting Firm | Engagements, deliverables, client outcomes |
| ⚙️ Engineering Team | Features, bugs, sprint tasks |

## Features

- **Intelligence Dashboard** — Live health score, risk alerts, and action suggestions
- **Items Table** — Sortable, filterable table with full risk visibility
- **Kanban Board** — Visual pipeline with drag-free stage promotion buttons
- **Risk Engine** — Automatically detects overdue, stale, unassigned, and overloaded items
- **Persistence** — State saved to localStorage across sessions

## Architecture

```
src/
├── types/           # Domain types (Item, Status, Owner, IntelligenceReport…)
├── utils/
│   ├── dateUtils.ts         # Date formatting helpers
│   ├── industryTemplates.ts # Industry configs + sample data
│   └── riskEngine.ts        # Intelligence/risk analysis (pure functions)
├── services/
│   └── storage.ts   # localStorage persistence
├── hooks/
│   ├── useItems.ts        # All item/owner/status state + CRUD
│   └── useIntelligence.ts # Memoized intelligence report
└── components/
    ├── App.tsx              # Root shell
    ├── Header.tsx
    ├── Sidebar.tsx
    ├── Dashboard.tsx
    ├── IntelligencePanel.tsx
    ├── ItemsTable.tsx
    ├── KanbanBoard.tsx
    ├── ItemModal.tsx
    └── Badges.tsx
```

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
```
