import type { Mood, Pin, Setup, Track } from './types';
import { PERSONAS } from './types';

export type MoodTab = 'all' | Mood;

export const MOOD_TABS: { id: MoodTab; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'dev', label: '개발자 · 코딩' },
  { id: 'music', label: '뮤지션 · 작업실' },
  { id: 'gamer', label: '게이머 · 배틀스테이션' },
  { id: 'otaku', label: '오타쿠 · 서브컬처' },
  { id: 'minimal', label: '월넛 · 미니멀' },
  { id: 'video', label: '셋업 투어 영상' },
];

export const MOOD_LABEL: Record<Mood, string> = {
  dev: '개발자 · 코딩',
  music: '뮤지션 · 작업실',
  gamer: '게이머 · 배틀스테이션',
  otaku: '오타쿠 · 서브컬처',
  minimal: '월넛 · 미니멀',
  video: '셋업 투어 영상',
};

export const TRACK_BADGE: Record<Track, string> = {
  curated: 'CURATED',
  video: 'VIDEO TOUR',
  creator: 'MY DESK',
};

export interface GearChip { id: string; label: string; test: (p: Pin) => boolean }

export const GEAR_CHIPS: GearChip[] = [
  { id: 'hhkb', label: '#HHKB', test: (p) => p.brand === 'HHKB' },
  { id: 'studio-display', label: '#Studio Display', test: (p) => /Studio Display/i.test(p.modelName) },
  { id: 'synth-speaker', label: '#신디·스피커', test: (p) => p.category === '악기·신디' || (p.category === '오디오' && /모니터 스피커|스튜디오 모니터/.test(p.modelName)) },
  { id: 'rtx-oled', label: '#RTX·OLED', test: (p) => /RTX|OLED/i.test(p.modelName) && (p.category === '맥·PC' || p.category === '모니터' || p.category === '게이밍') },
  { id: 'deck-figure', label: '#스팀덱·피규어', test: (p) => p.category === '피규어·토이' || /Steam Deck/i.test(p.modelName) },
  { id: 'walnut-shelf', label: '#Walnut Shelf', test: (p) => p.category === '데스크·선반' && /(Shelf|Cockpit|Monitor Stand|선반)/i.test(p.modelName) },
  { id: 'herman-miller', label: '#Herman Miller', test: (p) => p.brand === 'Herman Miller' },
];

const SYNONYMS: [RegExp, string][] = [
  [/월넛|호두/, 'walnut'],
  [/개발자|코딩|프로그래머/, 'dev'],
  [/뮤지션|작업실|프로듀서/, 'music'],
  [/게이머|게이밍|배틀스테이션/, 'gamer'],
  [/오타쿠|서브컬처/, 'otaku'],
  [/미니멀/, 'minimal'],
  [/신디|신스/, 'synth'],
  [/스팀\s*덱/, 'steam deck'],
  [/스위치/, 'switch'],
  [/피규어/, '피규어·토이'],
  [/베어브릭/, 'bearbrick'],
  [/건담|건프라/, 'gundam'],
  [/레고/, 'lego'],
  [/지포스|그래픽\s*카드/, 'rtx'],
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
    // 전체 벽면은 순수 공간 사진만 — 영상 투어는 전용 탭, 또는 기기 역검색(칩)으로 실사용 근거를 찾을 때만 노출
    if (mood === 'all' ? s.track === 'video' && !chip : s.mood !== mood) return false;
    if (chip && !s.pins.some(chip.test)) return false;
    if (terms.length) {
      const h = haystack(s);
      // any token (original or synonym-expanded) hitting brand/model/title/mood keeps the setup
      if (!terms.some((t) => h.includes(t))) return false;
    }
    return true;
  });
  // pinned (MY DESK) always first, then personas round-robin so 같은 톤 사진이 연달아 몰리지 않게
  const pinned = out.filter((s) => s.pinned);
  return [...pinned, ...interleaveByPersona(out.filter((s) => !s.pinned))];
}

/** 월넛 → 개발자 → 뮤지션 → 게이머 → 오타쿠 순 라운드 로빈 (그룹 내부 순서 유지, 그 외 무드는 뒤에) */
export function interleaveByPersona(setups: Setup[]): Setup[] {
  const groups = PERSONAS.map((m) => setups.filter((s) => s.mood === m));
  const rest = setups.filter((s) => !(PERSONAS as string[]).includes(s.mood));
  const out: Setup[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) for (const g of groups) if (i < g.length) out.push(g[i]);
  return [...out, ...rest];
}

export function setupTotalKrw(s: Setup): number {
  return s.pins.reduce((sum, p) => sum + p.estimatedPriceKrw, 0);
}
