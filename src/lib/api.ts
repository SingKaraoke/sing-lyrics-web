export interface Track {
  id: string;
  isrc: string;
  title: string;
  artistName?: string;
  albumTitle?: string;
  genres?: string[];
  durationMs?: number;
  hasLyrics?: boolean;
  wordSynced?: boolean;
  lineSynced?: boolean;
  explicit?: boolean;
}

export interface LyricsResponse {
  format: string;
  language?: string;
  wordSynced: boolean;
  lineSynced: boolean;
  downloadUrl: string;
  expiresInSeconds: number;
  plainLyrics?: string;
  syncedLyrics?: string;
}

export interface StatsOverview {
  totalTracks: number;
  tracksWithLyrics: number;
  wordSyncedTracks: number;
  lineSyncedTracks: number;
  totalSearches: number;
  totalLyricsDownloads: number;
}

export interface UsageHistoryPoint {
  date: string;
  count: number;
}

export interface UsageHistory {
  days: number;
  searches: UsageHistoryPoint[];
  downloads: UsageHistoryPoint[];
}

declare global {
  interface Window {
    SING_LYRICS_API_BASE?: string;
  }
}

export function apiBase(): string {
  return window.SING_LYRICS_API_BASE || "http://localhost:8080";
}

export async function searchTracks(
  query: string,
  signal: AbortSignal,
  limit = 8,
): Promise<Track[]> {
  const res = await fetch(
    `${apiBase()}/v1/search?q=${encodeURIComponent(query)}&limit=${limit}`,
    { signal },
  );
  if (!res.ok) throw new Error(`search failed (${res.status})`);
  const data = await res.json();
  return data.results ?? [];
}

export async function fetchLyrics(isrc: string): Promise<LyricsResponse | null> {
  const res = await fetch(`${apiBase()}/v1/tracks/${encodeURIComponent(isrc)}/lyrics`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`lyrics lookup failed (${res.status})`);
  return res.json();
}

export async function fetchStats(): Promise<StatsOverview> {
  const res = await fetch(`${apiBase()}/v1/stats`);
  if (!res.ok) throw new Error(`stats lookup failed (${res.status})`);
  return res.json();
}

export async function fetchUsageHistory(days = 30): Promise<UsageHistory> {
  const res = await fetch(`${apiBase()}/v1/stats/usage?days=${days}`);
  if (!res.ok) throw new Error(`usage lookup failed (${res.status})`);
  return res.json();
}


export interface Contributions {
  aiSynced: number;
  humanFixed: number;
  wordSynced: number;
  contributors: number;
  perDay: UsageHistoryPoint[] | null;
  perDayAi: UsageHistoryPoint[] | null;
}

export async function fetchContributions(days = 30): Promise<Contributions | null> {
  const res = await fetch(`${apiBase()}/v1/stats/contributions?days=${days}`);
  if (!res.ok) return null;
  return res.json();
}

export interface LineHit {
  trackId: string;
  isrc?: string;
  title: string;
  artist: string;
  text: string;
}

export async function searchLines(q: string): Promise<LineHit[]> {
  const res = await fetch(`${apiBase()}/v1/search/lines?q=${encodeURIComponent(q)}`);
  if (!res.ok) return [];
  return (await res.json()).results ?? [];
}
