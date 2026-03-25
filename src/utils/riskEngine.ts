import {
  Item,
  Owner,
  RiskLevel,
  Status,
  IntelligenceReport,
  IntelligenceAlert,
  ActionSuggestion,
} from '../types';
import { getDaysUntil, daysInCurrentStatus } from './dateUtils';

// ─── Severity helpers ─────────────────────────────────────────────────────────

const SEVERITY_RANK: Record<RiskLevel, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function maxRisk(a: RiskLevel, b: RiskLevel): RiskLevel {
  return SEVERITY_RANK[a] >= SEVERITY_RANK[b] ? a : b;
}

// ─── Main engine ──────────────────────────────────────────────────────────────

export function generateIntelligenceReport(
  items: Item[],
  statuses: Status[],
  owners: Owner[]
): IntelligenceReport {
  const alerts: IntelligenceAlert[] = [];
  const itemRisk: Record<string, RiskLevel> = {};

  const statusMap = Object.fromEntries(statuses.map(s => [s.id, s]));
  const ownerMap = Object.fromEntries(owners.map(o => [o.id, o]));

  // ── Per-item analysis ──────────────────────────────────────────────────────
  for (const item of items) {
    const risks: RiskLevel[] = ['none'];
    const status = statusMap[item.statusId];

    // Skip terminal items from most checks
    const isTerminal = status?.terminal ?? false;

    if (!isTerminal) {
      // 1. Overdue
      if (item.dueDate) {
        const daysLeft = getDaysUntil(item.dueDate);
        if (daysLeft < 0) {
          risks.push('critical');
          alerts.push({
            id: `overdue-${item.id}`,
            itemId: item.id,
            type: 'overdue',
            severity: 'critical',
            title: `"${item.title}" is overdue`,
            description: `Due ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} ago — needs immediate action`,
          });
        } else if (daysLeft <= 1) {
          risks.push('high');
          alerts.push({
            id: `deadline-${item.id}`,
            itemId: item.id,
            type: 'near_deadline',
            severity: 'high',
            title: `"${item.title}" due ${daysLeft === 0 ? 'today' : 'tomorrow'}`,
            description: `Deadline is imminent — confirm status and owner`,
          });
        } else if (daysLeft <= 3) {
          risks.push('medium');
          alerts.push({
            id: `deadline-soon-${item.id}`,
            itemId: item.id,
            type: 'near_deadline',
            severity: 'medium',
            title: `"${item.title}" due in ${daysLeft} days`,
            description: `Approaching deadline — verify progress`,
          });
        }
      }

      // 2. Stale (stuck in status longer than expected)
      if (status?.expectedDays && status.expectedDays > 0) {
        const daysInStatus = daysInCurrentStatus(item.statusHistory);
        const overage = daysInStatus - status.expectedDays;
        if (overage >= status.expectedDays) {
          // 2× expected = high risk
          risks.push('high');
          alerts.push({
            id: `stale-${item.id}`,
            itemId: item.id,
            type: 'stale',
            severity: 'high',
            title: `"${item.title}" stalled in "${status.label}"`,
            description: `${daysInStatus}d in this stage (expected ≤${status.expectedDays}d) — ${overage}d overdue`,
          });
        } else if (overage > 0) {
          risks.push('medium');
          alerts.push({
            id: `stale-warn-${item.id}`,
            itemId: item.id,
            type: 'stale',
            severity: 'medium',
            title: `"${item.title}" running long in "${status.label}"`,
            description: `${daysInStatus}d in this stage (expected ${status.expectedDays}d)`,
          });
        }
      }

      // 3. No owner on non-trivial items
      if (!item.ownerId) {
        risks.push('medium');
        if (item.priority === 'high' || item.priority === 'critical') {
          risks.push('high');
          alerts.push({
            id: `unowned-hp-${item.id}`,
            itemId: item.id,
            type: 'high_priority_unassigned',
            severity: 'high',
            title: `"${item.title}" is unowned and high-priority`,
            description: `${item.priority.toUpperCase()} priority item has no owner — assign one immediately`,
          });
        }
      }
    }

    // Aggregate item risk
    itemRisk[item.id] = risks.reduce(maxRisk, 'none' as RiskLevel);
  }

  // ── Cross-item / aggregate analysis ───────────────────────────────────────

  // Unassigned group alert
  const unassigned = items.filter(i => !i.ownerId && !statusMap[i.statusId]?.terminal);
  if (unassigned.length >= 2) {
    alerts.push({
      id: 'group-unassigned',
      itemId: null,
      type: 'no_owner',
      severity: unassigned.length >= 4 ? 'high' : 'medium',
      title: `${unassigned.length} items have no owner`,
      description: 'Unowned items stall. Assign accountability to keep them moving.',
      affectedCount: unassigned.length,
    });
  }

  // Owner overload
  const ownerBucket: Record<string, Item[]> = {};
  for (const item of items) {
    if (item.ownerId && !statusMap[item.statusId]?.terminal) {
      ownerBucket[item.ownerId] = ownerBucket[item.ownerId] ?? [];
      ownerBucket[item.ownerId].push(item);
    }
  }
  for (const [ownerId, ownerItems] of Object.entries(ownerBucket)) {
    const hpCount = ownerItems.filter(i => i.priority === 'high' || i.priority === 'critical').length;
    if (ownerItems.length >= 4 || hpCount >= 3) {
      const owner = ownerMap[ownerId];
      if (owner) {
        alerts.push({
          id: `overload-${ownerId}`,
          itemId: null,
          type: 'owner_overload',
          severity: ownerItems.length >= 6 ? 'high' : 'medium',
          title: `${owner.name} may be overloaded`,
          description: `${ownerItems.length} active items${hpCount > 0 ? `, ${hpCount} high/critical` : ''} — consider redistributing`,
          affectedCount: ownerItems.length,
        });
      }
    }
  }

  // ── Action Suggestions ────────────────────────────────────────────────────
  const suggestions: ActionSuggestion[] = [];

  const overdueItems = items.filter(i => i.dueDate && getDaysUntil(i.dueDate) < 0);
  if (overdueItems.length > 0) {
    suggestions.push({
      id: 'triage-overdue',
      icon: '🚨',
      title: 'Triage overdue items now',
      description: `${overdueItems.length} item${overdueItems.length > 1 ? 's are' : ' is'} past due — update dates, reassign, or close`,
      affectedItemIds: overdueItems.map(i => i.id),
      urgency: 'now',
    });
  }

  if (unassigned.length > 0) {
    suggestions.push({
      id: 'assign-owners',
      icon: '👤',
      title: 'Assign owners to orphaned items',
      description: `${unassigned.length} item${unassigned.length > 1 ? 's are' : ' is'} drifting without accountability`,
      affectedItemIds: unassigned.map(i => i.id),
      urgency: unassigned.length >= 3 ? 'today' : 'this_week',
    });
  }

  const staleAlerts = alerts.filter(a => a.type === 'stale' && a.severity === 'high');
  if (staleAlerts.length > 0) {
    suggestions.push({
      id: 'unblock-stale',
      icon: '⏱',
      title: 'Unblock stalled items',
      description: `${staleAlerts.length} item${staleAlerts.length > 1 ? 's have' : ' has'} been stuck far longer than expected`,
      affectedItemIds: staleAlerts.map(a => a.itemId).filter(Boolean) as string[],
      urgency: 'today',
    });
  }

  for (const [ownerId, ownerItems] of Object.entries(ownerBucket)) {
    if (ownerItems.length >= 5) {
      const owner = ownerMap[ownerId];
      if (owner) {
        suggestions.push({
          id: `redistribute-${ownerId}`,
          icon: '⚖️',
          title: `Redistribute ${owner.name}'s load`,
          description: `${owner.name} owns ${ownerItems.length} active items — reassign some to balance capacity`,
          affectedItemIds: ownerItems.map(i => i.id),
          urgency: 'this_week',
        });
      }
    }
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  const atRiskIds = new Set(
    Object.entries(itemRisk)
      .filter(([, r]) => r === 'high' || r === 'critical')
      .map(([id]) => id)
  );

  const stats = {
    total: items.length,
    onTrack: items.filter(
      i => (itemRisk[i.id] === 'none' || itemRisk[i.id] === 'low') &&
           !statusMap[i.statusId]?.terminal
    ).length,
    atRisk: atRiskIds.size,
    overdue: overdueItems.length,
    unassigned: unassigned.length,
    stale: alerts.filter(a => a.type === 'stale').length,
  };

  // ── Health score ──────────────────────────────────────────────────────────
  const penalty =
    alerts.filter(a => a.severity === 'critical').length * 15 +
    alerts.filter(a => a.severity === 'high').length * 8 +
    alerts.filter(a => a.severity === 'medium').length * 4 +
    alerts.filter(a => a.severity === 'low').length * 2;
  const healthScore = Math.max(0, 100 - penalty);

  // Sort alerts: critical first
  alerts.sort((a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity]);

  return {
    generatedAt: new Date().toISOString(),
    healthScore,
    alerts,
    suggestions,
    itemRisk,
    stats,
  };
}
