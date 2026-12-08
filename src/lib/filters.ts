import type { Setup, StyleCategory, SubTag } from './types';
import { STYLE_CATEGORIES } from './types';

export type CategoryTab = 'all' | StyleCategory;
export type SubTagTab = 'all' | SubTag;

export const CATEGORY_LABEL: Record<StyleCategory, string> = {
  desk: '데스크테리어',
  audio: '오디오',
  camera: '카메라',
  edc: 'EDC',
};

export const CATEGORY_TABS: { id: CategoryTab; label: string }[] = [
  { id: 'all', label: '전체' },
  ...STYLE_CATEGORIES.map((c) => ({ id: c, label: CATEGORY_LABEL[c] })),
];

export const SUB_CHIPS: Record<StyleCategory, { id: SubTag; label: string }[]> = {
  desk: [
    { id: 'sff', label: '미니PC · SFF' },
    { id: 'keyboard', label: '커스텀 키보드' },
    { id: 'work-monitor', label: '워크 · 모니터' },
  ],
  audio: [
    { id: 'speaker', label: '스피커 · 리스닝' },
    { id: 'turntable', label: '턴테이블 · 바이닐' },
    { id: 'headphone', label: '헤드폰 · 작업' },
  ],
  camera: [
    { id: 'snap', label: '스냅 · 컴팩트' },
    { id: 'mirrorless', label: '미러리스 · 리그' },
  ],
  edc: [
    { id: 'handheld', label: 'UMPC · 핸드헬드' },
    { id: 'pocket', label: '데일리 포켓' },
  ],
};

export const SUB_TAG_LABEL: Record<SubTag, string> = Object.fromEntries(
  Object.values(SUB_CHIPS).flat().map((c) => [c.id, c.label]),
) as Record<SubTag, string>;

const SYNONYMS: [RegExp, string][] = [
  [/월넛|호두|우드|원목/, 'walnut'],
  [/맥\s*미니/, 'mac mini'],
  [/맥\s*스튜디오/, 'mac studio'],
  [/애플/, 'apple'],
  [/허먼\s*밀러|허먼밀러/, 'herman miller'],
  [/해피\s*해킹/, 'hhkb'],
  [/스튜디오\s*디스플레이/, 'studio display'],
  [/맥북/, 'macbook'],
  [/스크린바/, 'screenbar'],
  [/키크론/, 'keychron'],
  [/에어팟/, 'airpods'],
  [/아이폰/, 'iphone'],
  [/아이패드/, 'ipad'],
  [/애플\s*워치/, 'apple watch'],
  [/스팀\s*덱|스팀덱/, 'steam deck'],
  [/스위치|닌텐도/, 'switch'],
  [/턴테이블|바이닐|레코드/, 'turntable'],
  [/스피커/, 'speaker'],
  [/헤드폰/, 'headphone'],
  [/마샬/, 'marshall'],
  [/라이카/, 'leica'],
  [/후지\s*필름|후지/, 'fujifilm'],
  [/리코/, 'ricoh'],
  [/소니/, 'sony'],
  [/미러리스/, 'mirrorless'],
  [/키보드/, 'keyboard'],
];

export function normalizeQuery(q: string): string[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const expanded = SYNONYMS.filter(([re]) => re.test(s)).map(([, en]) => en);
  return [...s.split(/[\s,]+/).filter(Boolean), ...expanded];
}

function haystack(s: Setup): string {
  return [
    s.title,
    s.credit.handle,
    s.mood ?? '',
    ...s.categories,
    ...s.categories.map((c) => CATEGORY_LABEL[c]),
    ...s.subTags,
    ...s.subTags.map((t) => SUB_TAG_LABEL[t]),
    ...s.pins.flatMap((p) => [p.brand, p.modelName, p.category, p.kreamKeyword ?? '']),
  ].join(' ').toLowerCase();
}

export interface FilterState {
  category: CategoryTab;
  subTag?: SubTagTab;
  query: string;
}

export function primaryCategory(s: Setup): StyleCategory {
  return s.categories[0] ?? 'desk';
}

export function isValidSubTag(category: StyleCategory, sub: string | null): sub is SubTag {
  if (!sub) return false;
  return SUB_CHIPS[category].some((c) => c.id === sub);
}

export function filterSetups(setups: Setup[], { category, subTag = 'all', query }: FilterState): Setup[] {
  const terms = normalizeQuery(query);
  const out = setups.filter((s) => {
    if (category !== 'all' && !s.categories.includes(category)) return false;
    if (category !== 'all' && subTag !== 'all' && !s.subTags.includes(subTag)) return false;
    if (terms.length && !terms.some((t) => haystack(s).includes(t))) return false;
    return true;
  });
  const pinned = out.filter((s) => s.pinned);
  const rest = out.filter((s) => !s.pinned);
  return [...pinned, ...interleaveByTone(interleaveByCategory(rest), pinned.at(-1))];
}

/** 4대 카테고리 라운드 로빈 (카테고리 내부 순서 유지) */
export function interleaveByCategory(setups: Setup[]): Setup[] {
  const groups = STYLE_CATEGORIES.map((c) => setups.filter((s) => primaryCategory(s) === c));
  const out: Setup[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++) {
    for (const g of groups) if (i < g.length) out.push(g[i]);
  }
  return out;
}

/**
 * 밝은(화이트·실버) 타일을 어두운 타일 사이에 고르게 분산(Bresenham 배치)하면서,
 * 4대 카테고리(데스크테리어·오디오·카메라·EDC)도 한곳에 뭉치지 않고 고르게 교차 배치.
 */
export function interleaveByTone(setups: Setup[], prev?: Setup): Setup[] {
  const light = setups.filter((s) => s.tone === 'light');
  const dark = setups.filter((s) => s.tone !== 'light');
  const n = setups.length;
  const totalLight = light.length;

  // 카테고리별 전체 수량 추적 → 남은 비율(rem/total)이 큰 카테고리를 우선 배치해 피드 끝까지 고르게 분산
  const catTotal: Record<StyleCategory, number> = { desk: 0, audio: 0, camera: 0, edc: 0 };
  const catRem: Record<StyleCategory, number> = { desk: 0, audio: 0, camera: 0, edc: 0 };
  for (const s of setups) {
    const c = primaryCategory(s);
    catTotal[c]++;
    catRem[c]++;
  }

  const pickBestIndex = (pool: Setup[], recentCats: StyleCategory[]): number => {
    if (!pool.length) return -1;
    const len = recentCats.length;
    const lastCat = recentCats[len - 1];
    const prev2 = recentCats[len - 2];
    const prev3 = recentCats[len - 3];
    let bestIdx = 0;
    let bestScore = -Infinity;
    for (let i = 0; i < pool.length; i++) {
      const cat = primaryCategory(pool[i]);
      const ratio = catTotal[cat] ? catRem[cat] / catTotal[cat] : 0;
      const diffLast = cat !== lastCat ? 20 : 0;
      const diffPrev2 = cat !== prev2 ? 6 : 0;
      const diffPrev3 = cat !== prev3 ? 2 : 0;
      const score = diffLast + diffPrev2 + diffPrev3 + ratio;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const out: Setup[] = [];
  let placedLight = 0;
  for (let i = 0; i < n; i++) {
    const history = prev ? [prev, ...out] : out;
    const recent = history.slice(-3).map(primaryCategory);
    const lastCat = recent[recent.length - 1];
    const lastWasLight = history.at(-1)?.tone === 'light';

    let wantLight =
      light.length > 0 &&
      (dark.length === 0 || Math.floor(((i + 1) * totalLight) / n + 0.5) > placedLight);

    // 밝은 타일이 연속 배치되지 않도록 보호
    if (wantLight && lastWasLight && dark.length > 0) wantLight = false;

    const primaryPool = wantLight ? light : dark;
    const altPool = wantLight ? dark : light;
    const primaryHasFresh = primaryPool.some((s) => primaryCategory(s) !== lastCat);
    const altHasFresh = altPool.some((s) => primaryCategory(s) !== lastCat);

    // 현재 톤에서 같은 카테고리만 남았을 때 반대 톤으로 전환 (단, light 연속은 방지)
    if (!primaryHasFresh && altHasFresh && !(!wantLight && lastWasLight)) {
      wantLight = !wantLight;
    }

    const pool = wantLight ? light : dark;
    const idx = pickBestIndex(pool, recent);
    const chosen = pool.splice(idx, 1)[0];
    catRem[primaryCategory(chosen)]--;
    out.push(chosen);
    if (wantLight) placedLight++;
  }
  return out;
}

export function categoryCounts(setups: Setup[]): Record<CategoryTab, number> {
  const c = { all: setups.length } as Record<CategoryTab, number>;
  for (const cat of STYLE_CATEGORIES) {
    c[cat] = setups.filter((s) => s.categories.includes(cat)).length;
  }
  return c;
}

export function subTagCounts(setups: Setup[], category: StyleCategory): Record<SubTagTab, number> {
  const inCat = setups.filter((s) => s.categories.includes(category));
  const c = { all: inCat.length } as Record<SubTagTab, number>;
  for (const chip of SUB_CHIPS[category]) {
    c[chip.id] = inCat.filter((s) => s.subTags.includes(chip.id)).length;
  }
  return c;
}

export function setupTotalKrw(s: Setup): number {
  return s.pins.reduce((sum, p) => sum + (p.estimatedPriceKrw ?? 0), 0);
}
