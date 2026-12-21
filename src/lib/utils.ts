import type { DevlogPost, Meeting } from '../types';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function safeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

/**
 * Normalizes user-entered URLs so inputs like "meet.google.com/abc-defg-hij"
 * work seamlessly instead of failing validation.
 */
export function normalizeUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    return safeUrl(trimmed);
  }
  // If it looks like a domain/path without protocol, prepend https://
  if (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+(\/.*)?$/.test(trimmed)) {
    return safeUrl(`https://${trimmed}`);
  }
  return null;
}

export function ytId(url: string): string | undefined {
  const match = String(url).match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  return match ? match[1] : undefined;
}

export function isJitsiUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    return /(^|\.)meet\.jit\.si$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

export function createInstantMeetingUrl(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  const code = Math.random().toString(36).slice(2, 7);
  return `https://meet.jit.si/emerge-labs-${slug || 'sync'}-${code}`;
}

export function getMeetingPlatformLabel(url: string | null | undefined): string {
  if (!url) return 'No link';
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host.includes('meet.jit.si')) return 'Built-in Room';
    if (host.includes('zoom')) return 'Zoom';
    if (host.includes('meet.google')) return 'Google Meet';
    if (host.includes('teams.')) return 'Microsoft Teams';
    if (host.includes('discord')) return 'Discord';
    if (host.includes('whereby')) return 'Whereby';
    return host.replace(/^www\./, '');
  } catch {
    return 'Meeting Link';
  }
}

export function getTodayIso(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function getNextHalfHourTime(): string {
  const now = new Date();
  now.setMinutes(now.getMinutes() < 30 ? 30 : 60, 0, 0);
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(`${dateStr}T12:00:00`);
    const today = getTodayIso();
    const tomorrowDate = new Date();
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    const tomorrow = tomorrowDate.toLocaleDateString('en-CA');
    if (dateStr === today) return 'Today';
    if (dateStr === tomorrow) return 'Tomorrow';
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function getMeetingSortKey(m: Meeting): number {
  const ts = Date.parse(`${m.date || '2099-12-31'}T${m.time || '00:00'}:00`);
  return Number.isNaN(ts) ? Number.MAX_SAFE_INTEGER : ts;
}

export function getMeetingRelativeLabel(m: Meeting): string {
  if (m.status === 'started') return 'Live right now';
  if (m.status === 'ended') return 'Ended';
  const ts = getMeetingSortKey(m);
  if (ts === Number.MAX_SAFE_INTEGER) return '';
  const diffMin = Math.round((ts - Date.now()) / 60000);
  if (diffMin < -60) return 'Overdue';
  if (diffMin < 0) return `Started ${Math.abs(diffMin)}m ago`;
  if (diffMin === 0) return 'Starting now';
  if (diffMin < 60) return `In ${diffMin}m`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `In ${diffHours}h`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays === 1) return 'Tomorrow';
  return `In ${diffDays}d`;
}

export function downloadMeetingIcs(m: Meeting): void {
  const pad = (n: number) => String(n).padStart(2, '0');
  const toIcsDate = (d: Date) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  const start = new Date(`${m.date}T${m.time || '12:00'}:00`);
  if (Number.isNaN(start.getTime())) return;
  const durationMin = m.duration || 45;
  const end = new Date(start.getTime() + durationMin * 60000);
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Emerge Labs//Studio Portal//EN',
    'BEGIN:VEVENT',
    `UID:${m.id}@emergelabs`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(start)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${esc(m.title)}`,
    `DESCRIPTION:${esc([m.agenda, m.link ? `Join: ${m.link}` : ''].filter(Boolean).join('\n\n'))}`,
    m.link ? `URL:${m.link}` : '',
    m.link ? `LOCATION:${esc(m.link)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${m.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'meeting'}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export interface ParsedMediaItem {
  url: string;
  yt?: string;
  type: 'video' | 'photo' | 'link';
  label: string;
}

export function parseDevlogMedia(post: DevlogPost): ParsedMediaItem[] {
  return ([] as string[])
    .concat(post.media || [])
    .map((line): ParsedMediaItem | null => {
      const m = String(line).match(/^(.*?)\s*\|\s*(https?:\/\/\S+)$/);
      const url = safeUrl(m ? m[2] : String(line).trim());
      if (!url) return null;
      const yt = ytId(url);
      const type: 'video' | 'photo' | 'link' = yt
        ? 'video'
        : /\.(png|jpe?g|gif|webp|avif)(\?|$)/i.test(url)
          ? 'photo'
          : 'link';
      let hostLabel = 'Link';
      try {
        hostLabel = new URL(url).hostname;
      } catch {
        // ignore
      }
      return {
        url,
        yt,
        type,
        label: (m && m[1].trim()) || (type === 'video' ? 'Watch video' : type === 'photo' ? 'View photo' : hostLabel),
      };
    })
    .filter((x): x is ParsedMediaItem => x !== null);
}
