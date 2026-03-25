import { IndustryKey, IndustryTemplate, Item, Owner, Status } from '../types';
import { daysAgoISO, fromNow } from './dateUtils';

// ─── Helper ────────────────────────────────────────────────────────────────────

let _seq = 1;
function uid(): string {
  return `id_${Date.now()}_${_seq++}`;
}

function makeItem(
  partial: Partial<Item> & { title: string; statusId: string }
): Item {
  return {
    id: uid(),
    title: partial.title,
    description: partial.description ?? '',
    statusId: partial.statusId,
    ownerId: partial.ownerId ?? '',
    priority: partial.priority ?? 'medium',
    tags: partial.tags ?? [],
    dueDate: partial.dueDate ?? '',
    createdAt: partial.createdAt ?? daysAgoISO(14),
    updatedAt: partial.updatedAt ?? daysAgoISO(1),
    statusHistory: partial.statusHistory ?? [
      { statusId: partial.statusId, changedAt: partial.updatedAt ?? daysAgoISO(1) },
    ],
    notes: partial.notes ?? '',
  };
}

// ─── Templates ─────────────────────────────────────────────────────────────────

export const INDUSTRY_TEMPLATES: Record<IndustryKey, IndustryTemplate> = {
  marketing: {
    key: 'marketing',
    label: 'Marketing Agency',
    emoji: '📣',
    description: 'Campaigns, content, and creative deliverables',
    statuses: [
      { id: 'mkt_brief',    label: 'Brief',    color: '#64748b', order: 0, expectedDays: 2,  terminal: false },
      { id: 'mkt_research', label: 'Research', color: '#8b5cf6', order: 1, expectedDays: 3,  terminal: false },
      { id: 'mkt_concept',  label: 'Concept',  color: '#06b6d4', order: 2, expectedDays: 4,  terminal: false },
      { id: 'mkt_draft',    label: 'Draft',    color: '#f59e0b', order: 3, expectedDays: 5,  terminal: false },
      { id: 'mkt_review',   label: 'Review',   color: '#f97316', order: 4, expectedDays: 3,  terminal: false },
      { id: 'mkt_approved', label: 'Approved', color: '#10b981', order: 5, expectedDays: 2,  terminal: false },
      { id: 'mkt_live',     label: 'Live',     color: '#34d399', order: 6, expectedDays: 0,  terminal: true  },
    ],
  },

  healthcare: {
    key: 'healthcare',
    label: 'Healthcare Clinic',
    emoji: '🏥',
    description: 'Patient cases, appointments, and care pathways',
    statuses: [
      { id: 'hc_intake',      label: 'Intake',      color: '#64748b', order: 0, expectedDays: 1,  terminal: false },
      { id: 'hc_triage',      label: 'Triage',      color: '#ef4444', order: 1, expectedDays: 1,  terminal: false },
      { id: 'hc_assessment',  label: 'Assessment',  color: '#f97316', order: 2, expectedDays: 3,  terminal: false },
      { id: 'hc_treatment',   label: 'Treatment',   color: '#3b82f6', order: 3, expectedDays: 7,  terminal: false },
      { id: 'hc_followup',    label: 'Follow-up',   color: '#8b5cf6', order: 4, expectedDays: 5,  terminal: false },
      { id: 'hc_discharged',  label: 'Discharged',  color: '#10b981', order: 5, expectedDays: 0,  terminal: true  },
    ],
  },

  field_services: {
    key: 'field_services',
    label: 'Field Services',
    emoji: '🔧',
    description: 'Work orders, dispatches, and on-site operations',
    statuses: [
      { id: 'fs_scheduled',   label: 'Scheduled',     color: '#64748b', order: 0, expectedDays: 2,  terminal: false },
      { id: 'fs_dispatched',  label: 'Dispatched',    color: '#06b6d4', order: 1, expectedDays: 1,  terminal: false },
      { id: 'fs_onsite',      label: 'On-Site',       color: '#f59e0b', order: 2, expectedDays: 1,  terminal: false },
      { id: 'fs_inprogress',  label: 'In Progress',   color: '#f97316', order: 3, expectedDays: 3,  terminal: false },
      { id: 'fs_qc',          label: 'Quality Check', color: '#8b5cf6', order: 4, expectedDays: 1,  terminal: false },
      { id: 'fs_complete',    label: 'Complete',      color: '#10b981', order: 5, expectedDays: 1,  terminal: false },
      { id: 'fs_invoiced',    label: 'Invoiced',      color: '#34d399', order: 6, expectedDays: 0,  terminal: true  },
    ],
  },

  consulting: {
    key: 'consulting',
    label: 'Consulting Firm',
    emoji: '💼',
    description: 'Engagements, deliverables, and client outcomes',
    statuses: [
      { id: 'cs_scoping',        label: 'Scoping',        color: '#64748b', order: 0, expectedDays: 3,  terminal: false },
      { id: 'cs_proposal',       label: 'Proposal',       color: '#8b5cf6', order: 1, expectedDays: 5,  terminal: false },
      { id: 'cs_engagement',     label: 'Engagement',     color: '#06b6d4', order: 2, expectedDays: 14, terminal: false },
      { id: 'cs_analysis',       label: 'Analysis',       color: '#f59e0b', order: 3, expectedDays: 7,  terminal: false },
      { id: 'cs_recommendation', label: 'Recommendation', color: '#f97316', order: 4, expectedDays: 5,  terminal: false },
      { id: 'cs_implementation', label: 'Implementation', color: '#3b82f6', order: 5, expectedDays: 21, terminal: false },
      { id: 'cs_closed',         label: 'Closed',         color: '#10b981', order: 6, expectedDays: 0,  terminal: true  },
    ],
  },

  engineering: {
    key: 'engineering',
    label: 'Engineering Team',
    emoji: '⚙️',
    description: 'Features, bugs, and sprint tasks',
    statuses: [
      { id: 'eng_backlog',  label: 'Backlog',    color: '#64748b', order: 0, expectedDays: 14, terminal: false },
      { id: 'eng_ready',    label: 'Ready',      color: '#8b5cf6', order: 1, expectedDays: 3,  terminal: false },
      { id: 'eng_sprint',   label: 'In Sprint',  color: '#3b82f6', order: 2, expectedDays: 5,  terminal: false },
      { id: 'eng_review',   label: 'In Review',  color: '#f59e0b', order: 3, expectedDays: 2,  terminal: false },
      { id: 'eng_testing',  label: 'Testing',    color: '#f97316', order: 4, expectedDays: 2,  terminal: false },
      { id: 'eng_deployed', label: 'Deployed',   color: '#06b6d4', order: 5, expectedDays: 1,  terminal: false },
      { id: 'eng_done',     label: 'Done',       color: '#10b981', order: 6, expectedDays: 0,  terminal: true  },
    ],
  },
};

// ─── Default Owners (per industry) ─────────────────────────────────────────────

const OWNER_POOLS: Record<IndustryKey, Owner[]> = {
  marketing: [
    { id: 'o1', name: 'Sarah Chen',      initials: 'SC', color: '#6366f1' },
    { id: 'o2', name: 'Mike Rodriguez',  initials: 'MR', color: '#0891b2' },
    { id: 'o3', name: 'Alex Kim',        initials: 'AK', color: '#059669' },
  ],
  healthcare: [
    { id: 'o1', name: 'Dr. Patel',       initials: 'DP', color: '#7c3aed' },
    { id: 'o2', name: 'Nurse Williams',  initials: 'NW', color: '#0891b2' },
    { id: 'o3', name: 'Dr. Torres',      initials: 'DT', color: '#dc2626' },
  ],
  field_services: [
    { id: 'o1', name: 'Carlos Mendez',   initials: 'CM', color: '#d97706' },
    { id: 'o2', name: 'Lisa Park',       initials: 'LP', color: '#7c3aed' },
    { id: 'o3', name: 'Tom Walsh',       initials: 'TW', color: '#0891b2' },
  ],
  consulting: [
    { id: 'o1', name: 'Diana Foster',    initials: 'DF', color: '#6366f1' },
    { id: 'o2', name: 'James Okafor',    initials: 'JO', color: '#059669' },
    { id: 'o3', name: 'Rachel Stone',    initials: 'RS', color: '#dc2626' },
  ],
  engineering: [
    { id: 'o1', name: 'Dev Sharma',      initials: 'DS', color: '#6366f1' },
    { id: 'o2', name: 'Maya Chen',       initials: 'MC', color: '#0891b2' },
    { id: 'o3', name: 'Tyler Brooks',    initials: 'TB', color: '#059669' },
  ],
};

// ─── Sample Items (per industry) ───────────────────────────────────────────────

function buildSampleItems(industry: IndustryKey): Item[] {
  const s = INDUSTRY_TEMPLATES[industry].statuses;
  const sid = (i: number) => s[Math.min(i, s.length - 1)].id;

  switch (industry) {
    case 'marketing':
      return [
        makeItem({ title: 'Q3 Brand Campaign',         statusId: sid(4), ownerId: 'o1', priority: 'critical', dueDate: fromNow(-2), updatedAt: daysAgoISO(8),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(8) }],  tags: ['campaign','brand'],    description: 'Full-funnel Q3 brand push across all channels.' }),
        makeItem({ title: 'Product Launch Video',      statusId: sid(3), ownerId: 'o2', priority: 'high',     dueDate: fromNow(3),  updatedAt: daysAgoISO(11), statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(11) }], tags: ['video','launch'],      description: '90-second hero video for new product launch.' }),
        makeItem({ title: 'Social Media Calendar',     statusId: sid(2), ownerId: 'o1', priority: 'high',     dueDate: fromNow(1),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(2) }],  tags: ['social','content'],   description: 'Monthly editorial calendar for all social platforms.' }),
        makeItem({ title: 'Email Newsletter — Aug',    statusId: sid(5), ownerId: '',   priority: 'medium',   dueDate: fromNow(4),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(5), changedAt: daysAgoISO(3) }],  tags: ['email','newsletter'], description: 'Monthly subscriber newsletter, 3 articles.' }),
        makeItem({ title: 'SEO Blog Post #14',         statusId: sid(0), ownerId: 'o3', priority: 'low',      dueDate: fromNow(10), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(1) }],  tags: ['seo','blog'],         description: 'Targeting high-volume keyword: "B2B marketing tools".' }),
        makeItem({ title: 'Instagram Story Campaign',  statusId: sid(1), ownerId: 'o2', priority: 'medium',   dueDate: fromNow(7),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(2) }],  tags: ['social','instagram'], description: 'Paid story series tied to product launch.' }),
        makeItem({ title: 'Website Redesign Copy',     statusId: sid(3), ownerId: 'o1', priority: 'high',     dueDate: fromNow(6),  updatedAt: daysAgoISO(4),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(4) }],  tags: ['web','copy'],         description: 'Full site copy rewrite — 12 pages.' }),
        makeItem({ title: 'Competitor Analysis Report',statusId: sid(1), ownerId: 'o1', priority: 'medium',   dueDate: fromNow(5),  updatedAt: daysAgoISO(9),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(9) }],  tags: ['research','strategy'],'description': 'Q3 landscape analysis across 8 competitors.' }),
        makeItem({ title: 'Trade Show Materials',      statusId: sid(2), ownerId: 'o3', priority: 'high',     dueDate: fromNow(5),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(3) }],  tags: ['events','print'],     description: 'Booth graphics, brochures, and giveaways.' }),
        makeItem({ title: 'Holiday Campaign Brief',    statusId: sid(0), ownerId: '',   priority: 'medium',   dueDate: fromNow(21), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(1) }],  tags: ['campaign','holiday'], description: 'Initial brief for Q4 holiday campaign strategy.' }),
        makeItem({ title: 'Client Case Study — Acme', statusId: sid(4), ownerId: 'o2', priority: 'medium',   dueDate: fromNow(9),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(2) }],  tags: ['content','case-study'],'description': 'In-depth success story for largest client.' }),
        makeItem({ title: 'Press Release Draft',       statusId: sid(3), ownerId: '',   priority: 'high',     dueDate: fromNow(2),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(3) }],  tags: ['pr','copy'],          description: 'Product launch announcement PR.' }),
        makeItem({ title: 'Podcast Ad Script',         statusId: sid(5), ownerId: 'o1', priority: 'low',      dueDate: fromNow(14), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(5), changedAt: daysAgoISO(1) }],  tags: ['audio','ad'],         description: '30-second mid-roll script for tech podcast.' }),
        makeItem({ title: 'Agency Brand Refresh',      statusId: sid(6), ownerId: 'o3', priority: 'low',      dueDate: '',          updatedAt: daysAgoISO(5),  statusHistory: [{ statusId: sid(6), changedAt: daysAgoISO(5) }],  tags: ['brand','internal'],   description: 'Internal rebrand — all assets updated.' }),
        makeItem({ title: 'App Store Screenshots',     statusId: sid(2), ownerId: 'o3', priority: 'medium',   dueDate: fromNow(8),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(2) }],  tags: ['design','mobile'],    description: 'Refreshed App Store creative for new version.' }),
      ];

    case 'healthcare':
      return [
        makeItem({ title: 'Patient #1042 — Johnson',  statusId: sid(3), ownerId: 'o1', priority: 'critical', dueDate: fromNow(-1), updatedAt: daysAgoISO(12), statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(12) }], tags: ['cardiac'],      description: 'Post-op monitoring — cardiac procedure.' }),
        makeItem({ title: 'Lab Results — Martinez',   statusId: sid(1), ownerId: 'o2', priority: 'high',     dueDate: fromNow(1),  updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(1) }],  tags: ['lab'],          description: 'Blood panel pending specialist review.' }),
        makeItem({ title: 'Physical — Thompson',      statusId: sid(2), ownerId: 'o3', priority: 'low',      dueDate: fromNow(7),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(2) }],  tags: ['routine'],      description: 'Annual preventive physical exam.' }),
        makeItem({ title: 'Prescription Review — Lee',statusId: sid(4), ownerId: '',   priority: 'medium',   dueDate: fromNow(3),  updatedAt: daysAgoISO(4),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(4) }],  tags: ['prescription'], description: 'Chronic medication review — 6-month check.' }),
        makeItem({ title: 'Patient #0987 — Garcia',   statusId: sid(3), ownerId: 'o1', priority: 'high',     dueDate: fromNow(2),  updatedAt: daysAgoISO(8),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(8) }],  tags: ['diabetes'],     description: 'Diabetes management — insulin adjustment.' }),
        makeItem({ title: 'Referral — Wang',          statusId: sid(0), ownerId: '',   priority: 'medium',   dueDate: fromNow(5),  updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(1) }],  tags: ['referral'],     description: 'Specialist referral — orthopedics.' }),
        makeItem({ title: 'Imaging Request — Davis',  statusId: sid(2), ownerId: 'o3', priority: 'high',     dueDate: fromNow(0),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(3) }],  tags: ['imaging','mri'],'description': 'MRI order — lower back pain complaint.' }),
        makeItem({ title: 'Discharge — Wilson',       statusId: sid(5), ownerId: 'o2', priority: 'low',      dueDate: '',          updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(5), changedAt: daysAgoISO(2) }],  tags: ['discharged'],   description: 'Post-hip replacement — fully discharged.' }),
      ];

    case 'field_services':
      return [
        makeItem({ title: 'HVAC Install — 42 Oak St',   statusId: sid(3), ownerId: 'o1', priority: 'high',   dueDate: fromNow(-1), updatedAt: daysAgoISO(10), statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(10) }], tags: ['hvac','install'],   description: 'Full residential HVAC replacement.' }),
        makeItem({ title: 'Plumbing Repair — Unit 7B',  statusId: sid(1), ownerId: 'o2', priority: 'critical',dueDate: fromNow(0), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(1) }],  tags: ['plumbing','urgent'],'description': 'Burst pipe — emergency dispatch.' }),
        makeItem({ title: 'Solar Panel — 8 Elm Ave',    statusId: sid(2), ownerId: 'o3', priority: 'medium', dueDate: fromNow(3),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(2) }],  tags: ['solar','install'], description: '12-panel rooftop solar installation.' }),
        makeItem({ title: 'Pool Maintenance — Cedar',   statusId: sid(0), ownerId: '',   priority: 'low',    dueDate: fromNow(7),  updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(1) }],  tags: ['pool','routine'],  description: 'Seasonal pool opening and chemical balance.' }),
        makeItem({ title: 'Electrical — 19 Pine Rd',    statusId: sid(4), ownerId: 'o1', priority: 'high',   dueDate: fromNow(1),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(2) }],  tags: ['electrical'],      description: 'Panel upgrade — 200A service.' }),
        makeItem({ title: 'Landscaping — Mapleton',     statusId: sid(5), ownerId: 'o2', priority: 'low',    dueDate: '',          updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(5), changedAt: daysAgoISO(3) }],  tags: ['landscape'],       description: 'Spring cleanup and planting complete.' }),
        makeItem({ title: 'Generator Service — TechCo', statusId: sid(0), ownerId: '',   priority: 'medium', dueDate: fromNow(14), updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(2) }],  tags: ['generator'],       description: 'Annual preventive maintenance — commercial.' }),
        makeItem({ title: 'Roof Repair — 5 Main St',    statusId: sid(3), ownerId: 'o3', priority: 'high',   dueDate: fromNow(2),  updatedAt: daysAgoISO(7),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(7) }],  tags: ['roofing'],         description: 'Storm damage repair — 3 squares.' }),
      ];

    case 'consulting':
      return [
        makeItem({ title: 'Acme Digital Transformation',statusId: sid(2), ownerId: 'o1', priority: 'critical', dueDate: fromNow(-3), updatedAt: daysAgoISO(15), statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(15) }], tags: ['digital','strategy'], description: 'End-to-end digital strategy — $2.4M engagement.' }),
        makeItem({ title: 'Meridian Cost Reduction',     statusId: sid(3), ownerId: 'o2', priority: 'high',     dueDate: fromNow(4),  updatedAt: daysAgoISO(10), statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(10) }], tags: ['cost','ops'],         description: 'Ops efficiency — 15% cost target.' }),
        makeItem({ title: 'Northland M&A Due Diligence', statusId: sid(1), ownerId: 'o1', priority: 'critical', dueDate: fromNow(2),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(3) }],  tags: ['m&a','finance'],      description: 'Target company financial and operational DD.' }),
        makeItem({ title: 'BrightCo Market Entry',       statusId: sid(0), ownerId: '',   priority: 'medium',   dueDate: fromNow(21), updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(2) }],  tags: ['market','expansion'], description: 'APAC market entry feasibility study.' }),
        makeItem({ title: 'Summit HR Transformation',    statusId: sid(4), ownerId: 'o3', priority: 'high',     dueDate: fromNow(7),  updatedAt: daysAgoISO(4),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(4) }],  tags: ['hr','change'],        description: 'Org redesign and talent framework.' }),
        makeItem({ title: 'Vertex Supply Chain Review',  statusId: sid(3), ownerId: 'o2', priority: 'medium',   dueDate: fromNow(10), updatedAt: daysAgoISO(9),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(9) }],  tags: ['supply','ops'],       description: 'End-to-end supply chain optimization.' }),
        makeItem({ title: 'ClearPath ESG Strategy',      statusId: sid(1), ownerId: '',   priority: 'medium',   dueDate: fromNow(30), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(1) }],  tags: ['esg','strategy'],     description: 'ESG framework and reporting roadmap.' }),
        makeItem({ title: 'Atlas CRM Implementation',    statusId: sid(5), ownerId: 'o3', priority: 'high',     dueDate: fromNow(14), updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(5), changedAt: daysAgoISO(3) }],  tags: ['crm','tech'],         description: 'Salesforce rollout — 300-person org.' }),
      ];

    case 'engineering':
      return [
        makeItem({ title: 'Auth Refresh Token Bug',       statusId: sid(3), ownerId: 'o1', priority: 'critical', dueDate: fromNow(-1), updatedAt: daysAgoISO(6),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(6) }],  tags: ['bug','auth'],      description: 'Refresh tokens expiring prematurely in production.' }),
        makeItem({ title: 'Dashboard v2 — Charts',        statusId: sid(2), ownerId: 'o2', priority: 'high',     dueDate: fromNow(5),  updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(3) }],  tags: ['feature','ui'],    description: 'Recharts integration with drill-down capability.' }),
        makeItem({ title: 'API Rate Limiting',            statusId: sid(1), ownerId: 'o3', priority: 'high',     dueDate: fromNow(7),  updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(2) }],  tags: ['api','security'],  description: 'Redis-based rate limiting — 1000 req/min per user.' }),
        makeItem({ title: 'Onboarding Flow Redesign',     statusId: sid(0), ownerId: '',   priority: 'medium',   dueDate: fromNow(21), updatedAt: daysAgoISO(5),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(5) }],  tags: ['ux','onboarding'], description: 'Step-by-step onboarding wizard with progress bar.' }),
        makeItem({ title: 'Postgres Query Optimization',  statusId: sid(3), ownerId: 'o1', priority: 'high',     dueDate: fromNow(3),  updatedAt: daysAgoISO(8),  statusHistory: [{ statusId: sid(3), changedAt: daysAgoISO(8) }],  tags: ['db','performance'],'description': 'Slow queries on reports page — needs indexing.' }),
        makeItem({ title: 'Mobile Push Notifications',    statusId: sid(2), ownerId: 'o2', priority: 'medium',   dueDate: fromNow(14), updatedAt: daysAgoISO(4),  statusHistory: [{ statusId: sid(2), changedAt: daysAgoISO(4) }],  tags: ['mobile','feature'], description: 'FCM integration for iOS and Android.' }),
        makeItem({ title: 'CI/CD Pipeline Upgrade',       statusId: sid(4), ownerId: 'o3', priority: 'medium',   dueDate: fromNow(10), updatedAt: daysAgoISO(2),  statusHistory: [{ statusId: sid(4), changedAt: daysAgoISO(2) }],  tags: ['devops','ci'],     description: 'GitHub Actions → self-hosted runners.' }),
        makeItem({ title: 'User Export to CSV',           statusId: sid(0), ownerId: '',   priority: 'low',      dueDate: fromNow(28), updatedAt: daysAgoISO(3),  statusHistory: [{ statusId: sid(0), changedAt: daysAgoISO(3) }],  tags: ['feature','export'],'description': 'Admin bulk export of user data.' }),
        makeItem({ title: 'Dark Mode Support',            statusId: sid(1), ownerId: 'o2', priority: 'low',      dueDate: fromNow(30), updatedAt: daysAgoISO(1),  statusHistory: [{ statusId: sid(1), changedAt: daysAgoISO(1) }],  tags: ['ui','theming'],    description: 'System-level dark mode via CSS variables.' }),
        makeItem({ title: 'WebSocket Reconnect Logic',    statusId: sid(6), ownerId: 'o1', priority: 'medium',   dueDate: '',          updatedAt: daysAgoISO(4),  statusHistory: [{ statusId: sid(6), changedAt: daysAgoISO(4) }],  tags: ['backend','ws'],    description: 'Exponential backoff reconnect — shipped.' }),
      ];
  }
}

// ─── Public API ────────────────────────────────────────────────────────────────

export function getTemplate(industry: IndustryKey): IndustryTemplate {
  return INDUSTRY_TEMPLATES[industry];
}

export function getDefaultOwners(industry: IndustryKey): Owner[] {
  return OWNER_POOLS[industry];
}

export function getDefaultStatuses(industry: IndustryKey): Status[] {
  return INDUSTRY_TEMPLATES[industry].statuses;
}

export function getSampleItems(industry: IndustryKey): Item[] {
  return buildSampleItems(industry);
}

export const ALL_INDUSTRIES = Object.values(INDUSTRY_TEMPLATES);
