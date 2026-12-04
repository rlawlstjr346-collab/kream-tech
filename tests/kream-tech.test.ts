import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { SeedFile, Setup } from '@/lib/types';
import { GEAR_CATEGORIES, MOODS } from '@/lib/types';
import { filterSetups, interleaveByMood, moodCounts, MOOD_TABS } from '@/lib/filters';
import { GAP, placeTag, isInsideViewport, TAG_W } from '@/lib/placement';
import { computeBrandInsights } from '@/lib/insights';
import { draftToPin, toSeedJson, buildMyDeskSetup } from '@/lib/myDesk';
import { kmeansPalette } from '@/lib/palette';

const ROOT = path.resolve(__dirname, '..');
const seed: SeedFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/setups-seed.json'), 'utf8'));
const setups: Setup[] = seed.setups;
const allPins = setups.flatMap((s) => s.pins.map((p) => ({ s, p })));

describe('① seed schema', () => {
  it('is exactly 12 real desk photos across the three moods, MY DESK pinned first, every tile credited by @handle', () => {
    expect(setups).toHaveLength(12);
    expect(seed.count).toBe(12);
    expect(setups.every((s) => s.media.kind === 'image')).toBe(true);
    for (const s of setups) expect(s.credit.handle, s.id).toMatch(/^[a-z0-9._]+$/i);
    for (const m of MOODS) expect(setups.filter((s) => s.mood === m).length, m).toBeGreaterThanOrEqual(3);
    expect(setups.filter((s) => s.pinned).map((s) => s.id)).toEqual(['my-desk-001']);
  });

  it('has zero duplicate setup ids and zero duplicate pin ids', () => {
    const ids = setups.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const pinIds = allPins.map(({ p }) => p.id);
    expect(new Set(pinIds).size).toBe(pinIds.length);
  });

  it('every setup carries a 5-colour HEX palette, credit and verified media', () => {
    for (const s of setups) {
      expect(s.palette).toHaveLength(5);
      s.palette.forEach((h) => expect(h).toMatch(/^#[0-9A-F]{6}$/));
      expect(s.credit.author.length).toBeGreaterThan(0);
      expect(s.credit.sourceUrl).toMatch(/^https:\/\//);
      expect((s as Setup & { verified: { status: number; contentType: string } }).verified.status).toBe(200);
      expect((s as Setup & { verified: { status: number; contentType: string } }).verified.contentType).toMatch(/^image\//);
    }
  });

  it('every pin follows the pin item schema', () => {
    for (const { s, p } of allPins) {
      expect(p.brand, `${s.id}`).toBeTruthy();
      expect(p.modelName).toBeTruthy();
      expect(GEAR_CATEGORIES).toContain(p.category);
      expect(['kream_tech', 'brand_expansion']).toContain(p.catalogType);
      expect(['exact', 'similar']).toContain(p.match);
      expect(Number.isInteger(p.estimatedPriceKrw)).toBe(true);
      expect(p.estimatedPriceKrw).toBeGreaterThan(0);
      expect(p.priceBasis.length).toBeGreaterThan(0);
    }
  });

  it('every setup has 3–5 pins, at most one BRAND EXPANSION pin, and ≥80% KREAM TECH overall', () => {
    for (const s of setups) {
      expect(s.pins.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.pins.length, s.id).toBeLessThanOrEqual(5);
      expect(s.pins.filter((p) => p.catalogType === 'brand_expansion').length, s.id).toBeLessThanOrEqual(1);
    }
    const tech = allPins.filter(({ p }) => p.catalogType === 'kream_tech').length;
    expect(tech / allPins.length).toBeGreaterThanOrEqual(0.8);
  });

  it('detail cuts: verified Unsplash URLs, max 4 per setup, links point at real pins', () => {
    const withDetails = setups.filter((s) => s.detailImages?.length);
    expect(withDetails.map((s) => s.id)).toContain('my-desk-001');
    for (const s of withDetails) {
      expect(s.detailImages!.length).toBeLessThanOrEqual(4);
      for (const d of s.detailImages!) {
        expect(new URL(d.url).hostname).toBe('images.unsplash.com');
        if (d.linkedGearId) expect(s.pins.map((p) => p.id)).toContain(d.linkedGearId);
      }
    }
  });
});

describe('② URL integrity', () => {
  it('media URLs are Unsplash 1400w/q85 photo URLs', () => {
    for (const s of setups) {
      const u = new URL(s.media.src);
      expect(u.protocol).toBe('https:');
      expect(u.hostname).toBe('images.unsplash.com');
      expect(u.pathname).toMatch(/^\/photo-[\w-]+$/);
      expect(u.searchParams.get('w')).toBe('1400');
      expect(u.searchParams.get('q')).toBe('85');
      expect(s.media.width).toBeGreaterThan(0);
      expect(s.media.height).toBeGreaterThan(0);
    }
  });

  it('KREAM search URL is exactly https://kream.co.kr/search?keyword=<encoded>', () => {
    for (const { p } of allPins) {
      expect(p.kreamUrl).toBe(`https://kream.co.kr/search?keyword=${encodeURIComponent(p.kreamKeyword)}`);
      const u = new URL(p.kreamUrl);
      expect(u.origin + u.pathname).toBe('https://kream.co.kr/search');
      expect(u.searchParams.get('keyword')).toBe(p.kreamKeyword);
    }
  });

  it('DELTA links only on KREAM-TECH compute/monitor/camera/headphone gear', () => {
    for (const { p } of allPins) {
      if (!p.deltaUrl) continue;
      expect(p.catalogType).toBe('kream_tech');
      expect(['맥·PC', '모니터', '카메라·기어', '오디오']).toContain(p.category);
      expect(p.deltaUrl).toBe(`https://delta-versus.rlawlstjr346.workers.dev/?q=${encodeURIComponent(p.deltaQuery!)}`);
    }
    expect(allPins.some(({ p }) => p.deltaUrl)).toBe(true);
  });

  it('brand-expansion gear links to an https official brand site', () => {
    for (const { p } of allPins.filter(({ p }) => p.catalogType === 'brand_expansion')) expect(p.officialUrl).toMatch(/^https:\/\/[^/]+/);
  });
});

describe('③ banned copy', () => {
  const banned = [/coming\s*soon/i, /준비\s*중/, /샘플/, /lorem/i];
  const files = [
    path.join(ROOT, 'public/data/setups-seed.json'),
    ...fs.readdirSync(path.join(ROOT, 'src/components')).map((f) => path.join(ROOT, 'src/components', f)),
    path.join(ROOT, 'src/app/page.tsx'),
    path.join(ROOT, 'src/app/layout.tsx'),
  ];
  it.each(files.map((f) => [path.relative(ROOT, f), f]))('%s has no placeholder copy', (_n, f) => {
    const text = fs.readFileSync(f as string, 'utf8');
    for (const re of banned) expect(text).not.toMatch(re);
  });
});

describe('④ pin coordinates & reverse gear filter', () => {
  it('all image pins are inside 0 ≤ x, y ≤ 100', () => {
    for (const { s, p } of allPins) {
      expect(typeof p.x, s.id).toBe('number');
      expect(p.x!).toBeGreaterThanOrEqual(0);
      expect(p.x!).toBeLessThanOrEqual(100);
      expect(p.y!).toBeGreaterThanOrEqual(0);
      expect(p.y!).toBeLessThanOrEqual(100);
    }
  });

  it('전체 feed: pinned first, then moods round-robin with no two adjacent tiles of the same mood', () => {
    const all = filterSetups(setups, { mood: 'all', query: '' });
    expect(all).toHaveLength(12);
    expect(all[0].id).toBe('my-desk-001');
    const rest = all.slice(1).map((s) => s.mood);
    for (let i = 1; i < rest.length - 1; i++) expect(rest[i]).not.toBe(rest[i - 1]);
    expect(interleaveByMood([])).toEqual([]);
  });

  it('mood tabs + counts + search compose', () => {
    expect(MOOD_TABS.map((t) => t.id)).toEqual(['all', 'apple', 'walnut', 'mono']);
    expect(MOOD_TABS.map((t) => t.label)).toEqual(['전체', '애플 데스크', '월넛 · 우드', '모노톤']);
    const counts = moodCounts(setups);
    expect(counts.all).toBe(12);
    expect(counts.apple + counts.walnut + counts.mono).toBe(12);
    for (const m of MOODS) {
      const r = filterSetups(setups, { mood: m, query: '' });
      expect(r.length, m).toBe(counts[m]);
      expect(r.every((s) => s.mood === m)).toBe(true);
    }
    const mini = filterSetups(setups, { mood: 'all', query: '맥미니' });
    expect(mini.length).toBeGreaterThan(0);
    expect(mini.every((s) => s.pins.some((p) => /Mac mini/.test(p.modelName)) || /mac mini/i.test(s.title))).toBe(true);
    const hm = filterSetups(setups, { mood: 'all', query: '허먼밀러' });
    expect(hm.length).toBeGreaterThan(0);
    expect(hm.every((s) => s.pins.some((p) => p.brand === 'Herman Miller'))).toBe(true);
  });
});

describe('IKEA product tag placement never leaves the viewport', () => {
  const tag = { width: TAG_W, height: 74 };
  const viewports = [[390, 844], [1440, 900], [2560, 1440]];
  it.each(viewports)('%ix%i — every hotspot position', (vw, vh) => {
    for (let x = 0; x <= vw - 26; x += vw / 24) {
      for (let y = 0; y <= vh - 26; y += vh / 16) {
        const pl = placeTag({ left: x, top: y, width: 26, height: 26 }, tag, vw, vh);
        expect(isInsideViewport(pl, tag, vw, vh), `${vw}x${vh} @${x},${y}`).toBe(true);
      }
    }
  });
  it('sits above the dot, left-aligned (IKEA --top-left), and flips at the edges', () => {
    const mid = placeTag({ left: 400, top: 400, width: 28, height: 28 }, tag, 1440, 900);
    expect([mid.v, mid.h, mid.left, mid.top]).toEqual(['top', 'left', 400, 400 - GAP - 74]);
    expect(placeTag({ left: 400, top: 20, width: 28, height: 28 }, tag, 1440, 900).v).toBe('bottom');
    expect(placeTag({ left: 1400, top: 400, width: 28, height: 28 }, tag, 1440, 900).h).toBe('right');
  });
});

describe('⑤ design contamination contract — no invented chrome survives', () => {
  const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const sources = [
    'public/data/setups-seed.json',
    'scripts/seed-source.json',
    ...fs.readdirSync(path.join(ROOT, 'src/components')).map((f) => `src/components/${f}`),
    ...fs.readdirSync(path.join(ROOT, 'src/lib')).map((f) => `src/lib/${f}`),
    'src/app/page.tsx',
    'src/app/layout.tsx',
  ];
  // the brief's explicit list — banned everywhere, data included
  const banned = [/PINNED #001/, /CURATED/, /내 D5 풀샷/, /합계\s*[~≈]/, /셋업 레시피 PNG/];
  it.each(sources.map((f) => [f]))('%s is clean', (f) => {
    const text = read(f as string);
    for (const re of banned) expect(text, `${f} ${re}`).not.toMatch(re);
  });
  // removed wall / tag / modal chrome — banned in the components that render the archive
  const uiFiles = ['SetupCard.tsx', 'SetupWall.tsx', 'GearTag.tsx', 'Hotspot.tsx', 'SetupDetailModal.tsx', 'Header.tsx', 'KreamTechApp.tsx', 'PaletteBar.tsx'].map((f) => `src/components/${f}`);
  const uiBanned = [/KREAM 시세/, /DELTA 스펙/, /KREAM TECH<\/span>/, /유사 추천|유사 모델/, /priceBasis/, /국내 공식 출고가/, /사진에 마우스를 올리면/, /태그 기기/, /pad2\(/, /setupTotalKrw/, /Q', 'W', 'E', 'R'/];
  it.each(uiFiles.map((f) => [f]))('%s renders none of the removed chrome', (f) => {
    const text = read(f as string);
    for (const re of uiBanned) expect(text, `${f} ${re}`).not.toMatch(re);
  });
  it('removed components stay removed', () => {
    for (const f of ['GearHoverCard.tsx', 'KeyboardSoundBar.tsx']) expect(fs.existsSync(path.join(ROOT, 'src/components', f))).toBe(false);
  });
  it('single-row slim header has no 2-tier tab bar, underline indicator, or parenthetical counts', () => {
    const hdr = read('src/components/Header.tsx');
    expect(hdr).toContain('h-14');
    expect(hdr).toContain('브랜드 맵');
    expect(hdr).toContain('보드');
    expect(hdr).toContain('기기 · 브랜드 검색');
    for (const re of [/STYLE 아카이브/, /내 보드/, /border-b-2/, /h-\[2px\]/, /\(\{p\.counts/, /\(\{p\.boardCount\}\)/]) {
      expect(hdr, String(re)).not.toMatch(re);
    }
  });
  it('the measured token sheet exists and records every reference', () => {
    const doc = read('docs/live-design-tokens.md');
    for (const ref of ['savee.com', 'cosmos.so', 'ikea.com', 'kream.co.kr', 'linear.app', '#08090A', 'pxmf__shoppable-image__dot', 'social-product__item']) expect(doc).toContain(ref);
  });
});

describe('brand expansion insights & MY DESK', () => {
  it('insights add up', () => {
    const ins = computeBrandInsights(setups);
    expect(ins.totalSetups).toBe(setups.length);
    expect(ins.setupsWithBoth).toBeLessThanOrEqual(ins.setupsWithExpansion);
    expect(ins.expansion.every((b) => b.setups > 0)).toBe(true);
    expect(ins.upliftPct).toBeGreaterThan(0);
  });

  it('draft pins resolve to valid KREAM / DELTA links and seed JSON', () => {
    const pin = draftToPin({ id: 'a', x: 120, y: -4, brand: 'HHKB', modelName: 'Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 399000, kreamKeyword: '' });
    expect(pin.x).toBe(100);
    expect(pin.y).toBe(0);
    expect(pin.kreamUrl).toBe('https://kream.co.kr/search?keyword=' + encodeURIComponent('HHKB Professional HYBRID Type-S'));
    expect(pin.switchType).toBe('topre');
    const mac = draftToPin({ id: 'b', x: 40, y: 40, brand: 'Apple', modelName: 'Studio Display', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, kreamKeyword: 'Apple Studio Display' });
    expect(mac.deltaUrl).toContain('delta-versus');
    const setup = buildMyDeskSetup({ title: 'desk', src: 'blob:x', width: 4000, height: 3000, palette: ['#000000', '#111111', '#222222', '#333333', '#444444'], pins: [pin, mac] });
    const json = JSON.parse(toSeedJson(setup, 'desk.JPG'));
    expect(json.id).toBe('my-desk-001');
    expect(json.media.src).toBe('/data/my-desk-001.jpg');
    expect(json.local).toBeUndefined();
    expect(json.detailImages).toBeUndefined();
  });

  it('MY DESK carries D5 detail cuts into the setup and seed JSON with re-mapped pin links', () => {
    const kb = draftToPin({ id: 'kb', x: 50, y: 70, brand: 'HHKB', modelName: 'Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 399000, kreamKeyword: '' });
    const mon = draftToPin({ id: 'mon', x: 50, y: 30, brand: 'Apple', modelName: 'Studio Display', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, kreamKeyword: '' });
    const setup = buildMyDeskSetup({
      title: 'D5', src: 'blob:main', width: 5568, height: 3712, palette: [], pins: [mon, kb],
      detailImages: [{ url: 'blob:d1', caption: '각인 마크로', linkedGearId: 'kb' }, { url: 'blob:d2' }],
    });
    expect(setup.detailImages).toHaveLength(2);
    const json = JSON.parse(toSeedJson(setup, 'DSC_0001.NEF.jpg'));
    expect(json.detailImages[0]).toEqual({ url: '/data/my-desk-001-detail-1.jpg', caption: '각인 마크로', linkedGearId: 'my-desk-001-p2' });
    expect(json.detailImages[1].url).toBe('/data/my-desk-001-detail-2.jpg');
    expect(buildMyDeskSetup({ title: '', src: 'blob:x', width: 1, height: 1, palette: [], pins: [] }).detailImages).toBeUndefined();
  });

  it('palette extraction is deterministic and returns 5 HEX colours', () => {
    const px = Array.from({ length: 400 }, (_, i) => [i % 255, (i * 3) % 255, (i * 7) % 255]);
    const a = kmeansPalette(px);
    expect(a).toEqual(kmeansPalette(px));
    expect(a).toHaveLength(5);
  });
});
