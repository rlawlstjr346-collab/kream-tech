import type { Pin, Setup } from './types';

export interface BrandStat {
  brand: string;
  setups: number; // setups where the brand appears
  exactPins: number;
  similarPins: number;
  avgPriceKrw: number;
  categories: string[];
  topPartners: { label: string; count: number }[]; // co-occurring brands of the other catalog type
}

export interface BrandInsights {
  totalSetups: number;
  setupsWithExpansion: number;
  setupsWithBoth: number;
  avgTechBasketKrw: number; // KREAM 기입점 장비 합계 평균 (테크 장비가 있는 셋업 기준)
  avgExpansionAddOnKrw: number; // 동반 등장 확장 브랜드 장비 합계 평균 (둘 다 있는 셋업 기준)
  upliftPct: number; // (tech + expansion) / tech − 1, 둘 다 있는 셋업 평균
  tech: BrandStat[];
  expansion: BrandStat[];
  pairs: { tech: string; expansion: string; count: number }[];
}

const sum = (pins: Pin[]) => pins.reduce((a, p) => a + (p.estimatedPriceKrw ?? 0), 0);

function stats(setups: Setup[], type: Pin['catalogType']): BrandStat[] {
  type Acc = { setups: Set<string>; exact: number; similar: number; prices: number[]; cats: Set<string>; partners: Map<string, number> };
  const map = new Map<string, Acc>();
  for (const s of setups) {
    const mine = s.pins.filter((p) => p.catalogType === type);
    const others = new Set(s.pins.filter((p) => p.catalogType !== type).map((p) => p.brand));
    for (const p of mine) {
      const e: Acc = map.get(p.brand) ?? { setups: new Set<string>(), exact: 0, similar: 0, prices: [], cats: new Set<string>(), partners: new Map<string, number>() };
      if (!e.setups.has(s.id)) for (const o of others) e.partners.set(o, (e.partners.get(o) ?? 0) + 1);
      e.setups.add(s.id);
      if (p.match === 'exact') e.exact++; else e.similar++;
      if (p.estimatedPriceKrw) e.prices.push(p.estimatedPriceKrw);
      e.cats.add(p.category);
      map.set(p.brand, e);
    }
  }
  return [...map.entries()]
    .map(([brand, e]) => ({
      brand,
      setups: e.setups.size,
      exactPins: e.exact,
      similarPins: e.similar,
      avgPriceKrw: e.prices.length ? Math.round(e.prices.reduce((a, b) => a + b, 0) / e.prices.length) : 0,
      categories: [...e.cats],
      topPartners: [...e.partners.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([label, count]) => ({ label, count })),
    }))
    .sort((a, b) => b.setups - a.setups || b.avgPriceKrw - a.avgPriceKrw);
}

export function computeBrandInsights(setups: Setup[]): BrandInsights {
  const withTech = setups.filter((s) => s.pins.some((p) => p.catalogType === 'kream_tech'));
  const withExp = setups.filter((s) => s.pins.some((p) => p.catalogType === 'brand_expansion'));
  const both = setups.filter((s) => withTech.includes(s) && withExp.includes(s));

  const avgTech = withTech.length ? withTech.reduce((a, s) => a + sum(s.pins.filter((p) => p.catalogType === 'kream_tech')), 0) / withTech.length : 0;
  const avgAddOn = both.length ? both.reduce((a, s) => a + sum(s.pins.filter((p) => p.catalogType === 'brand_expansion')), 0) / both.length : 0;
  const upliftPct = both.length
    ? (both.reduce((a, s) => {
        const t = sum(s.pins.filter((p) => p.catalogType === 'kream_tech'));
        const e = sum(s.pins.filter((p) => p.catalogType === 'brand_expansion'));
        return a + (t > 0 ? e / t : 0);
      }, 0) / both.length) * 100
    : 0;

  const pairMap = new Map<string, number>();
  for (const s of both) {
    const techBrands = new Set(s.pins.filter((p) => p.catalogType === 'kream_tech').map((p) => p.brand));
    const expBrands = new Set(s.pins.filter((p) => p.catalogType === 'brand_expansion').map((p) => p.brand));
    for (const t of techBrands) for (const e of expBrands) pairMap.set(`${t}\u0000${e}`, (pairMap.get(`${t}\u0000${e}`) ?? 0) + 1);
  }
  const pairs = [...pairMap.entries()]
    .map(([k, count]) => { const [tech, expansion] = k.split('\u0000'); return { tech, expansion, count }; })
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return {
    totalSetups: setups.length,
    setupsWithExpansion: withExp.length,
    setupsWithBoth: both.length,
    avgTechBasketKrw: Math.round(avgTech),
    avgExpansionAddOnKrw: Math.round(avgAddOn),
    upliftPct: Math.round(upliftPct),
    tech: stats(setups, 'kream_tech'),
    expansion: stats(setups, 'brand_expansion'),
    pairs,
  };
}
