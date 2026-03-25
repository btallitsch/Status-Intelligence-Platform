import { StatusChange } from '../types';

/** Days until a future date (negative = past) */
export function getDaysUntil(isoStr: string): number {
  const target = new Date(isoStr);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86_400_000);
}

/** Days since a past date */
export function getDaysAgo(isoStr: string): number {
  return -getDaysUntil(isoStr);
}

/** How many days ago the most recent status change occurred */
export function daysInCurrentStatus(history: StatusChange[]): number {
  if (!history.length) return 0;
  return getDaysAgo(history[history.length - 1].changedAt);
}

/** Short human-readable label */
export function formatRelative(isoStr: string): string {
  if (!isoStr) return '—';
  const days = getDaysAgo(isoStr);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 0) return `in ${Math.abs(days)}d`;
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.round(days / 7)}w ago`;
  return new Date(isoStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** Format for display in table / modal */
export function formatDate(isoStr: string): string {
  if (!isoStr) return '';
  return new Date(isoStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** Produce an ISO string offset by N days from now */
export function fromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

/** Produce an ISO string N days in the past */
export function daysAgoISO(days: number): string {
  return fromNow(-days);
}
