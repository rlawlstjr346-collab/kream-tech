import type { Mood, Setup, Track } from './types';
import { MOODS } from './types';

export type MoodTab = 'all' | Mood;

export const MOOD_LABEL: Record<Mood, string> = {
  apple: '맥미니 · 애플 데스크',
  walnut: '월넛 · 우드',
  mono: '모노톤 · 스튜디오',
};

export const MOOD_TABS: { id: MoodTab; label: string }[] = [
  { id: 'all', label: '전체' },
  ...MOODS.map((m) => ({ id: m, label: MOOD_LABEL[m] })),
];

export const TRACK_BADGE: Record<Track, string> = {
  curated: 'CURATED',
  video: 'VIDEO TOUR',
  creator: 'MY DESK',
};

const SYNONYMS: [RegExp, string][] = [
  [/월넛|호두|우드|원목/, 'walnut'],
  [/맥\s*미니/, 'mac mini'],
  [/애플/, 'apple'],
  [/모노|스튜디오/, 'mono'],
  [/허먼\s*밀러|허먼밀러/, 'herman miller'],
  [/해피\s*해킹/, 'hhkb'],
  [/스튜디오\s*디스플레이/, 'studio display'],
  [/맥북/, 'macbook'],
  [/스크린바/, 'screenbar'],
  [/키크론/, 'keychron'],
  [/에어팟/, 'airpods'],
]

export function normalizeQuery(q: string): string[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  // synonym expansions stay whole phrases ("mac mini" must not degrade to "mac" → every MacBook)
  const expanded = SYNONYMS.filter(([re]) => re.test(s)).map(([, en]) => en);
  return [...s.split(/[\s,]+/).filter(Boolean), ...expanded];
}

function haystack(s: Setup): string {
  return [
    s.title, s.subtitle, s.mood, s.track,
    ...s.pins.flatMap((p) => [p.brand, p.modelName, p.category, p.kreamKeyword]),
  ].join(' ').toLowerCase();
}

export interface FilterState { mood: MoodTab; query: string }

export function filterSetups(setups: Setup[], { mood, query }: FilterState): Setup[] {
  const terms = normalizeQuery(query);
  const out = setups.filter((s) => {
    if (mood !== 'all' && s.mood !== mood) return false;
    // any token (original or synonym-expanded) hitting brand/model/title/mood keeps the setup
    if (terms.length && !terms.some((t) => haystack(s).includes(t))) return false;
    return true;
  });
  // pinned (MY DESK) always first, then moods round-robin so 같은 톤 사진이 연달아 몰리지 않게
  const pinned = out.filter((s) => s.pinned);
  return [...pinned, ...interleaveByMood(out.filter((s) => !s.pinned))];
}

/** 애플 → 월넛 → 모노 순 라운드 로빈 (무드 내부 순서 유지) */
export function interleaveByMood(setups: Setup[]): Setup[] {
  const groups = MOODS.map((m) => setups.filter((s) => s.mood === m));
  const out: Setup[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}

export function moodCounts(setups: Setup[]): Record<MoodTab, number> {
  const c = { all: setups.length } as Record<MoodTab, number>;
  for (const m of MOODS) c[m] = setups.filter((s) => s.mood === m).length;
  return c;
}

export function setupTotalKrw(s: Setup): number {
  return s.pins.reduce((sum, p) => sum + p.estimatedPriceKrw, 0);
}
