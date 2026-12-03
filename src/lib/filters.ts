import type { Mood, Pin, Setup, Track } from './types';

export type MoodTab = 'all' | 'walnut-black' | 'minimal-silver' | 'vintage-analog' | 'all-black' | 'press' | 'video';

export const MOOD_TABS: { id: MoodTab; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'walnut-black', label: '월넛 & 블랙' },
  { id: 'minimal-silver', label: '미니멀 실버' },
  { id: 'vintage-analog', label: '빈티지 아날로그' },
  { id: 'all-black', label: '올블랙 스튜디오' },
  { id: 'press', label: '브랜드 프레스킷' },
  { id: 'video', label: '유튜브 셋업 투어' },
];

export const MOOD_LABEL: Record<Mood, string> = {
  'walnut-black': '월넛 & 블랙',
  'minimal-silver': '미니멀 실버',
  'vintage-analog': '빈티지 아날로그',
  'all-black': '올블랙 스튜디오',
  press: '브랜드 프레스킷',
  video: '유튜브 셋업 투어',
};

export const TRACK_BADGE: Record<Track, string> = {
  curated: 'CURATED 4K',
  press: 'PRESS KIT',
  video: 'VIDEO TOUR',
  creator: 'MY DESK',
};

export interface GearChip { id: string; label: string; test: (p: Pin) => boolean }

export const GEAR_CHIPS: GearChip[] = [
  { id: 'hhkb', label: '#HHKB', test: (p) => p.brand === 'HHKB' },
  { id: 'studio-display', label: '#Studio Display', test: (p) => /Studio Display/i.test(p.modelName) },
  { id: 'macbook-pro', label: '#MacBook Pro', test: (p) => /MacBook Pro/i.test(p.modelName) },
  { id: 'walnut-shelf', label: '#Walnut Shelf', test: (p) => p.category === '데스크·선반' && /(Shelf|Cockpit|Monitor Stand|선반)/i.test(p.modelName) },
  { id: 'herman-miller', label: '#Herman Miller', test: (p) => p.brand === 'Herman Miller' },
  { id: 'genelec', label: '#Genelec', test: (p) => p.brand === 'Genelec' },
  { id: 'screenbar', label: '#ScreenBar', test: (p) => /ScreenBar/i.test(p.modelName) },
];

const SYNONYMS: [RegExp, string][] = [
  [/월넛|호두/, 'walnut'],
  [/실버|은색/, 'silver'],
  [/빈티지|아날로그/, 'vintage'],
  [/블랙|검정/, 'black'],
  [/허먼\s*밀러|허먼밀러/, 'herman miller'],
  [/해피\s*해킹/, 'hhkb'],
  [/스튜디오\s*디스플레이/, 'studio display'],
  [/맥북/, 'macbook'],
  [/스크린바/, 'screenbar'],
  [/제네렉/, 'genelec'],
];

export function normalizeQuery(q: string): string[] {
  let s = q.trim().toLowerCase();
  if (!s) return [];
  for (const [re, en] of SYNONYMS) if (re.test(s)) s += ' ' + en;
  return s.split(/[\s,]+/).filter(Boolean);
}

function haystack(s: Setup): string {
  return [
    s.title, s.subtitle, s.mood, s.track,
    ...s.pins.flatMap((p) => [p.brand, p.modelName, p.category, p.kreamKeyword]),
  ].join(' ').toLowerCase();
}

export interface FilterState { mood: MoodTab; gear: string | null; query: string }

export function filterSetups(setups: Setup[], { mood, gear, query }: FilterState): Setup[] {
  const chip = gear ? GEAR_CHIPS.find((c) => c.id === gear) : undefined;
  const terms = normalizeQuery(query);
  const out = setups.filter((s) => {
    if (mood !== 'all') {
      if (mood === 'press' && s.track !== 'press') return false;
      if (mood === 'video' && s.track !== 'video') return false;
      if (mood !== 'press' && mood !== 'video' && s.mood !== mood) return false;
    }
    if (chip && !s.pins.some(chip.test)) return false;
    if (terms.length) {
      const h = haystack(s);
      // any token (original or synonym-expanded) hitting brand/model/title/mood keeps the setup
      if (!terms.some((t) => h.includes(t))) return false;
    }
    return true;
  });
  // pinned (MY DESK) always first
  return out.sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
}

export function setupTotalKrw(s: Setup): number {
  return s.pins.reduce((sum, p) => sum + p.estimatedPriceKrw, 0);
}
