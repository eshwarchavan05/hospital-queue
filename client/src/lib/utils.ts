import { formatDistanceToNow, parseISO } from 'date-fns';

export function timeAgo(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return 'just now';
  }
}

export function formatWaitTime(minutes: number): string {
  if (minutes === 0) return 'Now';
  if (minutes < 60) return `~${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `~${h}h ${m}m` : `~${h}h`;
}

export function getPriorityLabel(score: number, emergency: boolean): {
  label: string;
  color: string;
} {
  if (emergency) return { label: 'Emergency', color: 'text-red-600 bg-red-50 border-red-200' };
  if (score >= 2) return { label: 'Priority', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  return { label: 'Standard', color: 'text-slate-600 bg-slate-50 border-slate-200' };
}

export function clsx(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
