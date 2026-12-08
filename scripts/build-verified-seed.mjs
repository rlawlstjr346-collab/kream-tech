#!/usr/bin/env node
// Builds public/data/setups-seed.json from scripts/seed-source.json + scripts/catalog.mjs.
// Every media URL (and every detail cut) is fetched for real (HTTP 200 + image/*), every brand official URL
// a pin uses must answer 2xx/3xx, and the 5-colour
// palette is extracted from the actual image pixels (k-means in headless Chromium).
// Any failure aborts the build — no unverified entry is ever written.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CATALOG, KREAM_SEARCH, DELTA_URL } from './catalog.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'kream-tech-seed-builder/1.0 (portfolio build script; verifies open-license media)';
const LIGHT_LUMA = 120;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchWithRetry(url, init = {}, tries = 5) {
  let last;
  for (let t = 0; t < tries; t++) {
    try {
      const res = await fetch(url, { redirect: 'follow', ...init, headers: { 'User-Agent': UA, ...(init.headers || {}) } });
      if (res.status === 429 || res.status >= 500) { last = new Error(`HTTP ${res.status}`); await sleep(2000 * (t + 1)); continue; }
      return res;
    } catch (e) { last = e; await sleep(1500 * (t + 1)); }
  }
  throw new Error(`${url} → ${last?.message}`);
}

async function verifyImage(url) {
  // own photos shipped in public/ (e.g. /images/my-desk.jpg) are read from disk
  if (url.startsWith('/')) {
    const buf = await fs.readFile(path.join(ROOT, 'public', url));
    const type = /\.png$/i.test(url) ? 'image/png' : /\.webp$/i.test(url) ? 'image/webp' : 'image/jpeg';
    return { status: 200, type, bytes: buf.length, dataUrl: `data:${type};base64,${buf.toString('base64')}` };
  }
  const res = await fetchWithRetry(url);
  const type = res.headers.get('content-type') || '';
  const buf = Buffer.from(await res.arrayBuffer());
  if (res.status !== 200 || !type.startsWith('image/')) throw new Error(`image check failed ${url} (${res.status} ${type})`);
  return { status: res.status, type, bytes: buf.length, dataUrl: `data:${type};base64,${buf.toString('base64')}` };
}

async function verifyLink(url) {
  let res = await fetchWithRetry(url, { method: 'HEAD' });
  if (res.status >= 400) res = await fetchWithRetry(url, { method: 'GET' });
  if (res.status >= 400) throw new Error(`official link ${url} → ${res.status}`);
  return res.status;
}

// k-means palette in the browser (decodes any image format the browser supports)
async function makePaletteExtractor() {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<canvas id="c"></canvas>');
  const extract = (dataUrl) => page.evaluate(async (src) => {
    const img = new Image(); img.src = src; await img.decode();
    const W = 96, H = Math.max(1, Math.round((96 * img.naturalHeight) / img.naturalWidth));
    const c = document.getElementById('c'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, W, H);
    const d = ctx.getImageData(0, 0, W, H).data; const px = [];
    for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
    // deterministic k-means++ style init: spread seeds across luminance-sorted pixels
    const lum = (p) => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
    const sorted = [...px].sort((a, b) => lum(a) - lum(b));
    let cent = [0.06, 0.28, 0.5, 0.72, 0.94].map((q) => [...sorted[Math.floor(q * (sorted.length - 1))]]);
    let assign = new Array(px.length).fill(0);
    for (let it = 0; it < 14; it++) {
      for (let i = 0; i < px.length; i++) {
        let best = 0, bd = Infinity;
        for (let k = 0; k < 5; k++) { const dx = px[i][0] - cent[k][0], dy = px[i][1] - cent[k][1], dz = px[i][2] - cent[k][2]; const dd = dx * dx + dy * dy + dz * dz; if (dd < bd) { bd = dd; best = k; } }
        assign[i] = best;
      }
      const sum = cent.map(() => [0, 0, 0, 0]);
      px.forEach((p, i) => { const s = sum[assign[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
      cent = cent.map((c0, k) => (sum[k][3] ? [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]] : c0));
    }
    const count = cent.map((_, k) => assign.filter((a) => a === k).length);
    const hex = (c1) => '#' + c1.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
    const luma = px.reduce((a, q) => a + lum(q), 0) / px.length;
    return { colors: cent.map((c1, k) => ({ hex: hex(c1), n: count[k] })).sort((a, b) => b.n - a.n).map((x) => x.hex), luma: Math.round(luma), width: img.naturalWidth, height: img.naturalHeight };
  }, dataUrl);
  return { extract, close: () => browser.close() };
}

function resolvePin(setupId, pin) {
  const item = CATALOG[pin.item];
  if (!item) throw new Error(`${setupId}: unknown catalog item ${pin.item}`);
  const out = {
    id: pin.id,
    ...(typeof pin.x === 'number' ? { x: pin.x, y: pin.y } : {}),
    match: pin.match,
    brand: item.brand,
    modelName: item.modelName,
    category: item.category,
    catalogType: item.catalogType,
  };
  // KREAM 미판매 품목은 kreamProductId/kreamKeyword가 없음 → kreamUrl·가격 없이 호버 전용
  // pin.hoverOnly: KREAM 매물이 확인되지 않은 핀 → 링크·가격 미표기
  if (item.kreamProductId && !pin.hoverOnly) {
    Object.assign(out, {
      estimatedPriceKrw: item.estimatedPriceKrw,
      priceBasis: item.priceBasis,
      ...(item.kreamKeyword ? { kreamKeyword: item.kreamKeyword } : {}),
      kreamUrl: `https://kream.co.kr/products/${item.kreamProductId}`,
    });
  } else if (item.kreamKeyword && !pin.hoverOnly) {
    Object.assign(out, {
      estimatedPriceKrw: item.estimatedPriceKrw,
      priceBasis: item.priceBasis,
      kreamKeyword: item.kreamKeyword,
      kreamUrl: KREAM_SEARCH(item.kreamKeyword),
    });
  }
  if (item.deltaQuery && item.catalogType === 'kream_tech') { out.deltaQuery = item.deltaQuery; out.deltaUrl = DELTA_URL(item.deltaQuery); }
  if (item.officialUrl) out.officialUrl = item.officialUrl;
  if (item.switchType) out.switchType = item.switchType;
  return out;
}

async function main() {
  const source = JSON.parse(await fs.readFile(path.join(ROOT, 'scripts/seed-source.json'), 'utf8'));
  const palette = await makePaletteExtractor();
  const report = { images: 0, detailImages: 0, officialLinks: 0 };
  const setups = [];
  try {
    // only brand links that a pin actually resolves to are published, so only those are verified
    const used = new Set(source.flatMap((s) => s.pins.map((p) => p.item)));
    const links = [...new Set([...used].map((k) => CATALOG[k]?.officialUrl).filter(Boolean))];
    for (const l of links) { const s = await verifyLink(l); report.officialLinks++; console.log(`  link ${s} ${l}`); await sleep(300); }

    for (const s of source) {
      const img = await verifyImage(s.media.src);
      report.images++;
      for (const d of s.detailImages ?? []) {
        const di = await verifyImage(d.url);
        if (d.linkedGearId && !s.pins.some((p) => p.id === d.linkedGearId)) throw new Error(`${s.id}: detail links unknown pin ${d.linkedGearId}`);
        report.detailImages++;
        console.log(`    detail ${di.status} ${di.type} ${(di.bytes / 1024).toFixed(0)}KB`);
        await sleep(300);
      }
      const { colors, luma, width, height } = await palette.extract(img.dataUrl);
      const media = s.media.src.startsWith('/') ? s.media : { ...s.media, width, height };
      // light = bright white/silver frame (mean sRGB luminance ≥ LIGHT_LUMA), used to spread bright tiles through the feed
      setups.push({ ...s, media, palette: colors, tone: luma >= LIGHT_LUMA ? 'light' : 'dark', luma, pins: s.pins.map((p) => resolvePin(s.id, p)), verified: { status: img.status, contentType: img.type, bytes: img.bytes } });
      console.log(`✓ ${s.id.padEnd(16)} L${String(luma).padStart(3)} ${img.status} ${img.type.padEnd(11)} ${(img.bytes / 1024).toFixed(0).padStart(5)}KB  ${colors.join(' ')}`);
      await sleep(700);
    }
  } finally { await palette.close(); }

  const out = { generatedAt: new Date().toISOString(), verification: report, count: setups.length, setups };
  await fs.mkdir(path.join(ROOT, 'public/data'), { recursive: true });
  await fs.writeFile(path.join(ROOT, 'public/data/setups-seed.json'), JSON.stringify(out, null, 1));
  console.log(`\nwrote public/data/setups-seed.json — ${setups.length} setups`, report);
}

main().catch((e) => { console.error('✗ seed build aborted:', e.message); process.exit(1); });
