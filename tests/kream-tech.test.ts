import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { SeedFile, Setup } from '@/lib/types';
import { GEAR_CATEGORIES, PERSONAS } from '@/lib/types';
import { filterSetups, GEAR_CHIPS, interleaveByPersona } from '@/lib/filters';
import { computePlacement, isInsideViewport, CARD_W } from '@/lib/placement';
import { computeBrandInsights } from '@/lib/insights';
import { draftToPin, toSeedJson, buildMyDeskSetup } from '@/lib/myDesk';
import { kmeansPalette } from '@/lib/palette';

const ROOT = path.resolve(__dirname, '..');
const seed: SeedFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/setups-seed.json'), 'utf8'));
const setups: Setup[] = seed.setups;
const allPins = setups.flatMap((s) => s.pins.map((p) => ({ s, p })));

describe('① seed schema', () => {
  it('has at least 50 photo setups, 9–12 per persona, and every track is populated', () => {
    const photos = setups.filter((s) => s.track !== 'video');
    expect(photos.length).toBeGreaterThanOrEqual(50);
    expect(seed.count).toBe(setups.length);
    for (const t of ['curated', 'video', 'creator'] as const) expect(setups.some((s) => s.track === t)).toBe(true);
    for (const m of PERSONAS) {
      const n = photos.filter((s) => s.mood === m).length;
      expect(n, m).toBeGreaterThanOrEqual(9);
      expect(n, m).toBeLessThanOrEqual(12);
    }
    expect(setups.filter((s) => s.pinned).map((s) => s.id)).toEqual(['my-desk-001']);
    expect(setups.find((s) => s.pinned)!.mood).toBe('minimal');
    // video tours only live under the video mood
    for (const s of setups) expect(s.track === 'video').toBe(s.mood === 'video');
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

  it('photo setups have 3–6 pins and video tours at least one', () => {
    for (const s of setups) {
      if (s.track !== 'video') {
        expect(s.pins.length, s.id).toBeGreaterThanOrEqual(3);
        expect(s.pins.length, s.id).toBeLessThanOrEqual(6);
      } else expect(s.pins.length, s.id).toBeGreaterThanOrEqual(1);
    }
  });
});

describe('② URL integrity', () => {
  it('media URLs are https image URLs from the verified hosts (Unsplash 1400w/q85 · YouTube stills)', () => {
    for (const s of setups) {
      const u = new URL(s.media.src);
      expect(u.protocol).toBe('https:');
      expect(['images.unsplash.com', 'i.ytimg.com']).toContain(u.hostname);
      if (u.hostname === 'images.unsplash.com') {
        expect(u.pathname).toMatch(/^\/photo-[\w-]+$/);
        expect(u.searchParams.get('w')).toBe('1400');
        expect(u.searchParams.get('q')).toBe('85');
      } else expect(u.pathname).toMatch(/\.(jpe?g|png|webp)$/i);
      expect(s.media.width).toBeGreaterThan(0);
      expect(s.media.height).toBeGreaterThan(0);
    }
  });

  it('YouTube entries have 11-char ids and a valid highlight window', () => {
    const vids = setups.filter((s) => s.media.kind === 'youtube');
    expect(vids.length).toBeGreaterThanOrEqual(6);
    for (const s of vids) {
      if (s.media.kind !== 'youtube') continue;
      expect(s.media.videoId).toMatch(/^[\w-]{11}$/);
      expect(s.media.endSec).toBeGreaterThan(s.media.startSec);
      expect(s.media.oembedTitle, 'oEmbed verified').toBeTruthy();
      for (const p of s.pins) if (typeof p.atSec === 'number') expect(p.atSec).toBeGreaterThanOrEqual(0);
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
      if (s.media.kind === 'youtube') continue;
      expect(typeof p.x).toBe('number');
      expect(p.x!).toBeGreaterThanOrEqual(0);
      expect(p.x!).toBeLessThanOrEqual(100);
      expect(p.y!).toBeGreaterThanOrEqual(0);
      expect(p.y!).toBeLessThanOrEqual(100);
    }
  });

  it.each(GEAR_CHIPS.map((c) => [c.label, c.id]))('%s chip returns only setups that physically contain the gear', (_l, id) => {
    const chip = GEAR_CHIPS.find((c) => c.id === id)!;
    const res = filterSetups(setups, { mood: 'all', gear: id as string, query: '' });
    expect(res.length).toBeGreaterThan(0);
    for (const s of res) expect(s.pins.some(chip.test)).toBe(true);
    const expected = setups.filter((s) => s.pins.some(chip.test)).length;
    expect(res.length).toBe(expected);
  });

  it('전체 wall: pure photos only, pinned first, personas round-robin across the first 15 tiles', () => {
    const all = filterSetups(setups, { mood: 'all', gear: null, query: '' });
    expect(all[0].id).toBe('my-desk-001');
    expect(all.some((s) => s.track === 'video')).toBe(false);
    // query search keeps the photo-only wall too
    expect(filterSetups(setups, { mood: 'all', gear: null, query: 'studio display' }).some((s) => s.track === 'video')).toBe(false);
    const first15 = all.slice(1, 16).map((s) => s.mood);
    for (const m of PERSONAS) expect(first15.filter((x) => x === m).length, m).toBe(3);
    for (let i = 1; i < first15.length; i++) expect(first15[i]).not.toBe(first15[i - 1]);
    expect(interleaveByPersona([])).toEqual([]);
  });

  it('mood + search filters compose', () => {
    for (const m of PERSONAS) {
      const r = filterSetups(setups, { mood: m, gear: null, query: '' });
      expect(r.length, m).toBeGreaterThanOrEqual(9);
      expect(r.every((s) => s.mood === m)).toBe(true);
    }
    const video = filterSetups(setups, { mood: 'video', gear: null, query: '' });
    expect(video.every((s) => s.track === 'video')).toBe(true);
    const hm = filterSetups(setups, { mood: 'all', gear: null, query: '허먼밀러' });
    expect(hm.length).toBeGreaterThan(0);
    expect(hm.every((s) => s.pins.some((p) => p.brand === 'Herman Miller') || /herman miller/i.test(s.title))).toBe(true);
  });
});

describe('hover card placement never leaves the viewport', () => {
  const card = { width: CARD_W, height: 330 };
  const viewports = [[390, 844], [1440, 900], [2560, 1440]];
  it.each(viewports)('%ix%i — every pin position', (vw, vh) => {
    for (let x = 0; x <= vw; x += vw / 20) {
      for (let y = 60; y <= vh; y += vh / 12) {
        const pin = { left: x - 5, top: y - 5, width: 10, height: 10 };
        const pl = computePlacement(pin, card, vw, vh, (x / vw) * 100);
        expect(isInsideViewport(pl, card, vw, vh), `${vw}x${vh} @${x},${y}`).toBe(true);
      }
    }
  });
  it('opens toward the inside of the image (left half → right side)', () => {
    expect(computePlacement({ left: 200, top: 400, width: 10, height: 10 }, card, 1440, 900, 20).side).toBe('right');
    expect(computePlacement({ left: 1300, top: 400, width: 10, height: 10 }, card, 1440, 900, 90).side).toBe('left');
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
  });

  it('palette extraction is deterministic and returns 5 HEX colours', () => {
    const px = Array.from({ length: 400 }, (_, i) => [i % 255, (i * 3) % 255, (i * 7) % 255]);
    const a = kmeansPalette(px);
    expect(a).toEqual(kmeansPalette(px));
    expect(a).toHaveLength(5);
  });
});
