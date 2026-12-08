import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { SeedFile, Setup } from '@/lib/types';
import { GEAR_CATEGORIES, STYLE_CATEGORIES } from '@/lib/types';
import {
  CATEGORY_TABS,
  SUB_CHIPS,
  categoryCounts,
  filterSetups,
  interleaveByCategory,
  interleaveByTone,
  primaryCategory,
  subTagCounts,
} from '@/lib/filters';
import { GAP, placeTag, isInsideViewport, TAG_W } from '@/lib/placement';
import { draftToPin, toSeedJson, buildMyDeskSetup } from '@/lib/myDesk';
import { kmeansPalette } from '@/lib/palette';

const ROOT = path.resolve(__dirname, '..');
const seed: SeedFile = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/setups-seed.json'), 'utf8'));
const setups: Setup[] = seed.setups;
const allPins = setups.flatMap((s) => s.pins.map((p) => ({ s, p })));

describe('① seed schema (4대 카테고리 × 하위 하드웨어 칩)', () => {
  it('contains 34 real setups (MY DESK + 33 local Reddit setups), MY DESK pinned first, every tile credited by @handle', () => {
    expect(setups).toHaveLength(34);
    expect(seed.count).toBe(34);
    expect(setups.every((s) => s.media.kind === 'image')).toBe(true);
    for (const s of setups) {
      expect(s.credit.handle, s.id).toMatch(/^[a-z0-9._-]+$/i);
      expect(s.categories.length, s.id).toBeGreaterThanOrEqual(1);
      expect(s.subTags.length, s.id).toBeGreaterThanOrEqual(1);
      for (const c of s.categories) expect(STYLE_CATEGORIES).toContain(c);
    }
    expect(setups.filter((s) => s.pinned).map((s) => s.id)).toEqual(['my-desk-001']);
  });

  it('every main category and every sub-hardware chip has at least 3 setups', () => {
    const counts = categoryCounts(setups);
    for (const cat of STYLE_CATEGORIES) {
      expect(counts[cat], cat).toBeGreaterThanOrEqual(5);
      const subs = subTagCounts(setups, cat);
      for (const chip of SUB_CHIPS[cat]) {
        expect(subs[chip.id], `${cat}/${chip.id}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('preserves MY DESK untouched and cross-maps multi-genre real setups cleanly', () => {
    expect(setups.some((s) => s.id === 'my-desk-001')).toBe(true);
    const musicDesk = setups.find((x) => x.id === 'audio-10')!;
    expect(musicDesk.categories).toContain('audio');
    expect(musicDesk.categories).toContain('desk');
    expect(musicDesk.subTags).toContain('headphone');
    const switchDesk = setups.find((x) => x.id === 'desk-09')!;
    expect(switchDesk.categories).toContain('desk');
    expect(switchDesk.categories).toContain('edc');
    expect(switchDesk.subTags).toContain('handheld');
  });

  it('has zero duplicate setup ids and zero duplicate pin ids', () => {
    const ids = setups.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    const pinIds = allPins.map(({ p }) => p.id);
    expect(new Set(pinIds).size).toBe(pinIds.length);
  });

  it('every setup carries a 5-colour HEX palette, credit and verified local media', () => {
    for (const s of setups) {
      expect(s.palette).toHaveLength(5);
      s.palette.forEach((h) => expect(h).toMatch(/^#[0-9A-F]{6}$/));
      expect(s.credit.author.length).toBeGreaterThan(0);
      if (s.id === 'my-desk-001') {
        expect(s.credit.license).toBe('본인 촬영');
      } else {
        expect(s.credit.license, s.id).toMatch(/^Reddit 커뮤니티 실사용 \(r\/[A-Za-z0-9_]+\)$/);
        expect(s.credit.sourceUrl, s.id).toMatch(/^https:\/\/www\.reddit\.com\/r\//);
      }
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
      if (p.kreamUrl) {
        expect(Number.isInteger(p.estimatedPriceKrw)).toBe(true);
        expect(p.estimatedPriceKrw!).toBeGreaterThan(0);
        expect(p.priceBasis!.length).toBeGreaterThan(0);
      } else {
        expect(p.kreamKeyword, p.id).toBeUndefined();
        expect(p.estimatedPriceKrw, p.id).toBeUndefined();
      }
    }
  });

  it('every setup has 2–5 pins (no 1-item studio closeups), at most one BRAND EXPANSION pin, and ≥80% KREAM TECH overall', () => {
    for (const s of setups) {
      expect(s.pins.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.pins.length, s.id).toBeLessThanOrEqual(5);
      expect(s.pins.filter((p) => p.catalogType === 'brand_expansion').length, s.id).toBeLessThanOrEqual(1);
    }
    const tech = allPins.filter(({ p }) => p.catalogType === 'kream_tech').length;
    expect(tech / allPins.length).toBeGreaterThanOrEqual(0.8);
  });

  it('none of the evicted studio/review handles survive in the seed', () => {
    const evicted = [
      'internethillary', 'sorasagano', 'imkirk', 'lovelle',
      'syinq', 'quangvy', 'michsole',
      'ohmycamera', 'yanli247', 'insungpandora', 'onemorephoto', 'original_glb',
      'empedokle', 'amanz', '8bitspell', 'supply', 'weista', 'henryascroft',
    ];
    for (const h of evicted) {
      expect(setups.some((s) => s.credit.handle === h), `evicted handle ${h}`).toBe(false);
    }
  });

  it('zero images.unsplash.com stock URLs survive anywhere in seed, source, or src/', () => {
    const filesToCheck = [
      'public/data/setups-seed.json',
      'scripts/seed-source.json',
      'src/app/layout.tsx',
      'src/app/page.tsx',
      ...fs.readdirSync(path.join(ROOT, 'src/components')).map((f) => `src/components/${f}`),
      ...fs.readdirSync(path.join(ROOT, 'src/lib')).map((f) => `src/lib/${f}`),
    ];
    for (const rel of filesToCheck) {
      const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(text, rel).not.toContain('images.unsplash.com');
    }
    const appSrc = fs.readFileSync(path.join(ROOT, 'src/components/KreamTechApp.tsx'), 'utf8');
    expect(appSrc).toContain('KREAM과 제휴되지 않은 개인 기획 프로토타입 · 커뮤니티 실사용 아카이브');
    expect(appSrc).not.toMatch(/Unsplash/i);
  });
});

describe('② URL integrity', () => {
  it('all media are locally stored in public/images/ (my-desk.jpg + /images/reddit/*.jpg) with zero external hotlinks', () => {
    for (const s of setups) {
      if (s.id === 'my-desk-001') {
        expect(s.media.src).toBe('/images/my-desk.jpg');
      } else {
        expect(s.media.src, s.id).toMatch(/^\/images\/reddit\/[a-z0-9-]+\.jpg$/);
      }
      expect(fs.existsSync(path.join(ROOT, 'public', s.media.src)), s.media.src).toBe(true);
      expect(s.media.width).toBeGreaterThan(0);
      expect(s.media.height).toBeGreaterThan(0);
    }
  });

  it('KREAM links are verified /products/<id> (community setups) or preserved search URLs (my-desk-001)', () => {
    for (const s of setups.filter((x) => x.id !== 'my-desk-001')) {
      for (const p of s.pins) {
        if (!p.kreamUrl) continue;
        expect(p.kreamUrl, `${s.id} ${p.id}`).toMatch(/^https:\/\/kream\.co\.kr\/products\/\d+$/);
      }
    }
    for (const { p } of allPins.filter(({ p }) => p.kreamUrl)) {
      const u = new URL(p.kreamUrl!);
      expect(u.origin).toBe('https://kream.co.kr');
      const okProduct = /^\/products\/\d+$/.test(u.pathname);
      const okSearch = u.pathname === '/search' && u.searchParams.get('keyword') === p.kreamKeyword;
      expect(okProduct || okSearch, p.kreamUrl).toBe(true);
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
    for (const { p } of allPins.filter(({ p }) => p.catalogType === 'brand_expansion')) {
      expect(p.officialUrl).toMatch(/^https:\/\/[^/]+/);
    }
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

describe('④ pin coordinates, 2-tier filter & tone+category interleave', () => {
  it('all image pins are inside 0 ≤ x, y ≤ 100', () => {
    for (const { s, p } of allPins) {
      expect(typeof p.x, s.id).toBe('number');
      expect(p.x!).toBeGreaterThanOrEqual(0);
      expect(p.x!).toBeLessThanOrEqual(100);
      expect(p.y!).toBeGreaterThanOrEqual(0);
      expect(p.y!).toBeLessThanOrEqual(100);
    }
  });

  it('전체 feed: MY DESK pinned first, first row spans all 4 categories, categories & light tiles never clump', () => {
    const all = filterSetups(setups, { category: 'all', subTag: 'all', query: '' });
    expect(all).toHaveLength(34);
    expect(all[0].id).toBe('my-desk-001');
    // First 4 tiles showcase all 4 genres (desk, audio, camera, edc)
    expect(new Set(all.slice(0, 4).map(primaryCategory)).size).toBe(4);
    // No two adjacent tiles share the same primary category in the top 20 items
    for (let i = 1; i < 20; i++) {
      expect(primaryCategory(all[i]), `index ${i}`).not.toBe(primaryCategory(all[i - 1]));
    }
    // No two adjacent tiles are both light
    for (let i = 1; i < all.length; i++) {
      expect(all[i].tone === 'light' && all[i - 1].tone === 'light', `light clump at ${i}`).toBe(false);
    }
    expect(interleaveByCategory([])).toEqual([]);
    expect(interleaveByTone([])).toEqual([]);
  });

  it('4 main tabs + sub-hardware chips + search compose accurately', () => {
    expect(CATEGORY_TABS.map((t) => t.id)).toEqual(['all', 'desk', 'audio', 'camera', 'edc']);
    expect(CATEGORY_TABS.map((t) => t.label)).toEqual(['전체', '데스크테리어', '오디오', '카메라', 'EDC']);
    expect(SUB_CHIPS.desk.map((c) => c.label)).toEqual(['미니PC · SFF', '커스텀 키보드', '워크 · 모니터']);
    expect(SUB_CHIPS.audio.map((c) => c.label)).toEqual(['스피커 · 리스닝', '턴테이블 · 바이닐', '헤드폰 · 작업']);
    expect(SUB_CHIPS.camera.map((c) => c.label)).toEqual(['스냅 · 컴팩트', '미러리스 · 리그']);
    expect(SUB_CHIPS.edc.map((c) => c.label)).toEqual(['UMPC · 핸드헬드', '데일리 포켓']);

    for (const cat of STYLE_CATEGORIES) {
      const catList = filterSetups(setups, { category: cat, subTag: 'all', query: '' });
      expect(catList.every((s) => s.categories.includes(cat)), cat).toBe(true);
      for (const chip of SUB_CHIPS[cat]) {
        const subList = filterSetups(setups, { category: cat, subTag: chip.id, query: '' });
        expect(subList.length, `${cat}/${chip.id}`).toBeGreaterThanOrEqual(3);
        expect(subList.every((s) => s.categories.includes(cat) && s.subTags.includes(chip.id))).toBe(true);
      }
    }

    // my-desk-001 always pinned first across desk & all 3 desk sub-tags
    for (const sub of ['all', 'sff', 'keyboard', 'work-monitor'] as const) {
      expect(filterSetups(setups, { category: 'desk', subTag: sub, query: '' })[0].id, sub).toBe('my-desk-001');
    }

    // Korean search synonyms across genres
    expect(filterSetups(setups, { category: 'all', query: '맥미니' }).length).toBeGreaterThan(0);
    expect(filterSetups(setups, { category: 'all', query: '허먼밀러' }).every((s) => s.pins.some((p) => p.brand === 'Herman Miller'))).toBe(true);
    expect(filterSetups(setups, { category: 'all', query: '스위치' }).some((s) => s.id === 'desk-09')).toBe(true);
    expect(filterSetups(setups, { category: 'all', query: '라이카' }).some((s) => s.id === 'camera-02')).toBe(true);
    expect(filterSetups(setups, { category: 'all', query: '리코' }).some((s) => s.id === 'camera-01')).toBe(true);
    expect(filterSetups(setups, { category: 'all', query: '턴테이블' }).length).toBeGreaterThanOrEqual(3);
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
  const banned = [/PINNED #001/, /CURATED/, /내 D5 풀샷/, /합계\s*[~≈]/, /셋업 레시피 PNG/];
  it.each(sources.map((f) => [f]))('%s is clean', (f) => {
    const text = read(f as string);
    for (const re of banned) expect(text, `${f} ${re}`).not.toMatch(re);
  });

  const uiFiles = ['SetupCard.tsx', 'SetupWall.tsx', 'GearTag.tsx', 'Hotspot.tsx', 'SetupDetailModal.tsx', 'Header.tsx', 'KreamTechApp.tsx'].map((f) => `src/components/${f}`);
  const uiBanned = [/KREAM 시세/, /DELTA 스펙/, /KREAM TECH<\/span>/, /유사 추천|유사 모델/, /priceBasis/, /국내 공식 출고가/, /사진에 마우스를 올리면/, /태그 기기/, /pad2\(/, /setupTotalKrw/, /Q', 'W', 'E', 'R'/];
  it.each(uiFiles.map((f) => [f]))('%s renders none of the removed chrome', (f) => {
    const text = read(f as string);
    for (const re of uiBanned) expect(text, `${f} ${re}`).not.toMatch(re);
  });

  it('removed components stay removed', () => {
    for (const f of ['src/components/GearHoverCard.tsx', 'src/components/KeyboardSoundBar.tsx', 'src/components/PaletteBar.tsx', 'src/lib/recipeCard.ts', 'src/lib/keySound.ts']) {
      expect(fs.existsSync(path.join(ROOT, f)), f).toBe(false);
    }
  });

  it('single-row 56px slim header preserves exact structure and studio modal removes 입점 제안 copy', () => {
    const hdr = read('src/components/Header.tsx');
    expect(hdr).toContain('h-14');
    expect(hdr).toContain('기획 노트');
    expect(hdr).toContain('기기 · 브랜드 검색');
    expect(hdr).toContain('등록');
    expect(hdr).not.toMatch(/'board'|보드|boardCount/);
    expect(read('src/components/KreamTechApp.tsx')).not.toMatch(/board|BOARD_KEY/i);
    for (const re of [/STYLE 아카이브/, /내 보드/, /border-b-2/, /h-\[2px\]/, /\(\{p\.counts/, /\(\{p\.boardCount\}\)/]) {
      expect(hdr, String(re)).not.toMatch(re);
    }
    const studio = read('src/components/MyDeskStudioModal.tsx');
    expect(studio).not.toMatch(/신규 입점 제안|입점 제안/);
    expect(studio).toContain('STYLE_CATEGORIES');
  });

  it('the measured token sheet exists and records every reference', () => {
    const doc = read('docs/live-design-tokens.md');
    for (const ref of ['savee.com', 'cosmos.so', 'ikea.com', 'kream.co.kr', 'linear.app', '#08090A', 'pxmf__shoppable-image__dot', 'social-product__item']) expect(doc).toContain(ref);
  });
});

describe('내 방 (my-desk-001) · KREAM 실매물 분기 · 무애니메이션 라이트박스', () => {
  const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const mine = setups.find((s) => s.id === 'my-desk-001')!;

  it('slot 1 is the own desk photo with the 4 confirmed gear pins untouched', () => {
    expect(filterSetups(setups, { category: 'all', query: '' })[0].id).toBe('my-desk-001');
    expect(mine.media.src).toBe('/images/my-desk.jpg');
    expect(mine.detailImages).toBeUndefined();
    expect(mine.pins.map((p) => [p.brand, p.modelName, p.x, p.y])).toEqual([
      ['PFU', 'HHKB Professional HYBRID Type-S', 42.3, 53.6],
      ['Logitech', 'MX Master 4', 53, 48.7],
      ['BenQ', 'ScreenBar Halo 2', 28.5, 7.8],
      ['Herman Miller', 'New Aeron Chair', 83.5, 54],
    ]);
    expect(mine.pins.every((p) => p.match === 'exact')).toBe(true);
    expect(mine.categories).toEqual(['desk']);
    expect(mine.subTags).toEqual(['sff', 'keyboard', 'work-monitor']);
  });

  it('only gear verified on KREAM links out; the rest are hover-only', () => {
    const linked = mine.pins.filter((p) => p.kreamUrl).map((p) => p.modelName);
    expect(linked).toEqual(['MX Master 4', 'New Aeron Chair']);
    for (const p of mine.pins.filter((p) => !p.kreamUrl)) expect(p.kreamUrl).toBeUndefined();
  });

  it('BenQ ScreenBar Halo pins (v1 and 2) are hover-only brand expansion everywhere', () => {
    const halo = allPins.filter(({ p }) => /ScreenBar Halo/.test(p.modelName));
    expect(halo.length).toBeGreaterThanOrEqual(3);
    for (const { s, p } of halo) {
      expect(p.kreamUrl, `${s.id} ${p.id}`).toBeUndefined();
      expect(p.catalogType).toBe('brand_expansion');
      expect(p.officialUrl).toMatch(/^https:\/\//);
    }
  });

  it('GearTag renders a KREAM link capsule with the ↗ button, else a non-clickable info capsule', () => {
    const tag = read('src/components/GearTag.tsx');
    expect(tag).toMatch(/pin\.kreamUrl \? \(/);
    expect(tag).toContain('data-kind="info"');
    expect(tag).toContain('cursor-default');
    expect(tag).toContain('size-7');
  });

  it('detail view is a single photo lightbox: no side panel, 0ms open/close', () => {
    const modal = read('src/components/SetupDetailModal.tsx');
    for (const re of [/<aside/, /gear-list/, /PaletteBar/, /renderRecipeCard/, /IconBookmark/, /IconDownload/, /kt-sheet/, /kt-backdrop/, /kt-fade/, /animate-/, /backdrop-blur/]) {
      expect(modal, String(re)).not.toMatch(re);
    }
    expect(modal).toContain('bg-[rgba(0,0,0,0.88)]');
    expect(modal).toContain('aria-label="닫기"');
    expect(modal).toContain('@{setup.credit.handle}');
  });
});

describe('기획 노트 (CONCEPT NOTE)', () => {
  const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf8');
  const note = read('src/components/ConceptNote.tsx');

  it('renders the confirmed copy verbatim', () => {
    for (const line of [
      'CONCEPT NOTE',
      '스타일 탭이 패션을 지탱하듯, 테크의 문화는 일상의 공간 위에서 완성됩니다.',
      'KREAM이 단순한 마켓이 아닌 이유는 거래 이면에 그 문화를 소비하는 사람들의 아카이브가 살아 있기 때문입니다. 스니커즈와 의류 판매를 STYLE 탭의 착샷 문화가 자연스럽게 뒷받침하듯, 빠르게 커지고 있는 KREAM 테크 카테고리 또한 스펙표와 시세 그래프 너머의 문화적 지지 기반이 필요하다고 생각했습니다.',
      '01 · 스펙표가 설명하지 못하는 구매의 맥락',
      "스펙과 가격 비교가 해결해 주지 못하는 '취향의 영역'을 실사용 셋업 아카이브가 채워줍니다.",
      '02 · 테크가 취향으로 소비되는 네 가지 무대',
      '미니PC · SFF / 커스텀 키보드 / 워크 · 모니터',
      '스피커 · 리스닝 / 턴테이블 · 바이닐 / 헤드폰 · 작업',
      '스냅 · 컴팩트 / 미러리스 · 리그',
      'UMPC · 핸드헬드 / 데일리 포켓',
      '03 · 실사용 스냅이 만드는 단품 거래와 공간의 공생',
      '단품 구매를 주변 기기 탐색으로 이어주는 가장 자연스러운 공생 구조가 됩니다.',
      '04 · 이 프로토타입에서 구현한 탐색 경험',
      '(첫 번째 셋업은 직접 사용 중인 실제 방의 데스크 환경을 촬영해 구성했으며, 전체 피드는 실제 커뮤니티 유저들의 실사용 스냅을 기반으로 큐레이션했습니다.)',
    ]) expect(note, line).toContain(line);
    expect(note.replace(/^\s+/gm, '')).not.toMatch(/  [가-힣A-Z]/);
    expect(note).toContain('max-w-[760px]');
    expect(note).toContain('grid-cols-1 gap-3.5 sm:grid-cols-2');
    expect(note).toContain('[word-break:keep-all]');
    expect(note).not.toMatch(/<(button|a|svg|img)\b|Icon/);
  });

  it('header swaps 브랜드 맵 for 기획 노트 and the stats view is gone', () => {
    const hdr = read('src/components/Header.tsx');
    expect(hdr).toContain("{ id: 'note', label: '기획 노트' }");
    expect(hdr).not.toContain('브랜드 맵');
    for (const f of ['src/components/BrandMapView.tsx', 'src/lib/insights.ts']) expect(fs.existsSync(path.join(ROOT, f)), f).toBe(false);
  });

  it('no consulting figures or expansion badges survive in the rendered UI', () => {
    const ui = ['ConceptNote.tsx', 'Header.tsx', 'KreamTechApp.tsx', 'GearTag.tsx', 'SetupCard.tsx', 'SetupWall.tsx', 'SetupDetailModal.tsx', 'Hotspot.tsx']
      .map((f) => read(`src/components/${f}`)).join('\n');
    for (const re of [/226만원/, /입점 제안/, /동반 등장/, /시너지/, /44%/, /\+20%/, /E5A93B/, /brand_expansion/, /formatManwon/]) expect(ui, String(re)).not.toMatch(re);
  });
});

describe('MY DESK', () => {
  it('draft pins resolve to valid KREAM / DELTA links and seed JSON', () => {
    const pin = draftToPin({ id: 'a', x: 120, y: -4, brand: 'HHKB', modelName: 'Professional HYBRID Type-S', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 399000, kreamKeyword: '' });
    expect(pin.x).toBe(100);
    expect(pin.y).toBe(0);
    expect(pin.kreamUrl).toBe('https://kream.co.kr/search?keyword=' + encodeURIComponent('HHKB Professional HYBRID Type-S'));
    expect(pin.switchType).toBe('topre');
    const infoPin = draftToPin({ id: 'i', x: 50, y: 50, brand: 'BenQ', modelName: 'ScreenBar Halo 2', category: '조명', catalogType: 'brand_expansion', estimatedPriceKrw: 0, kreamKeyword: '' });
    expect(infoPin.kreamUrl).toBeUndefined();
    const mac = draftToPin({ id: 'b', x: 40, y: 40, brand: 'Apple', modelName: 'Studio Display', category: '모니터', catalogType: 'kream_tech', estimatedPriceKrw: 2090000, kreamKeyword: 'Apple Studio Display' });
    expect(mac.deltaUrl).toContain('delta-versus');
    const setup = buildMyDeskSetup({
      title: 'desk', src: 'blob:x', width: 4000, height: 3000,
      palette: ['#000000', '#111111', '#222222', '#333333', '#444444'],
      categories: ['desk', 'audio'], subTags: ['sff'],
      pins: [pin, mac],
    });
    expect(setup.categories).toEqual(['desk', 'audio']);
    expect(setup.subTags).toEqual(['sff']);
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
