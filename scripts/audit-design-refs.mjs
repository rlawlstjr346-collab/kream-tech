#!/usr/bin/env node
// LIVE getComputedStyle audit of the design references (Playwright headless Chromium, 1440×900).
// Writes raw JSON to docs/benchmark-raw/live-design-refs.json and screenshots to docs/benchmark-raw/shots/.
// Usage: node scripts/audit-design-refs.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RAW = path.join(ROOT, 'docs/benchmark-raw');
const SHOTS = path.join(RAW, 'shots');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

// shared in-page helpers (serialised into every page.evaluate)
const HELPERS = `
  window.__cs = (el, keys) => { if (!el) return null; const s = getComputedStyle(el); const r = el.getBoundingClientRect();
    const o = { tag: el.tagName.toLowerCase(), cls: (el.className && el.className.baseVal === undefined ? String(el.className) : '').slice(0, 120), w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y) };
    for (const k of keys) o[k] = s.getPropertyValue(k); return o; };
  window.__bgOf = (el) => { while (el) { const b = getComputedStyle(el).backgroundColor; if (b && b !== 'rgba(0, 0, 0, 0)' && b !== 'transparent') return b; el = el.parentElement; } return null; };
`;
const BOX = ['background-color', 'border-radius', 'border', 'padding', 'gap', 'column-gap', 'row-gap', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'color', 'font-family', 'backdrop-filter', 'box-shadow', 'opacity', 'transition', 'display', 'grid-template-columns', 'column-count'];

async function grid(page) {
  return page.evaluate((BOX) => {
    const imgs = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 120 && r.height > 80 && r.top < 2400; });
    const firstImgs = imgs.slice(0, 8).map((i) => {
      // nearest clipping ancestor carries the visible radius
      let el = i; let clip = null;
      for (let k = 0; k < 6 && el; k++, el = el.parentElement) { const s = getComputedStyle(el); if (s.borderTopLeftRadius !== '0px' || s.overflow === 'hidden') { clip = el; if (s.borderTopLeftRadius !== '0px') break; } }
      return { img: window.__cs(i, ['border-radius', 'object-fit']), clip: window.__cs(clip, ['border-radius', 'overflow', 'background-color', 'border']) };
    });
    // column gap: distinct x positions of tile images in the first row band
    const xs = [...new Set(imgs.slice(0, 24).map((i) => Math.round(i.getBoundingClientRect().x)))].sort((a, b) => a - b);
    const ws = imgs.slice(0, 24).map((i) => Math.round(i.getBoundingClientRect().width));
    const containers = [...document.querySelectorAll('*')].filter((e) => { const s = getComputedStyle(e); return (s.display.includes('grid') || s.columnCount !== 'auto' || (s.display.includes('flex') && e.children.length > 6)) && e.querySelector('img') && e.getBoundingClientRect().width > 700; }).slice(0, 4).map((e) => window.__cs(e, ['display', 'gap', 'column-gap', 'row-gap', 'grid-template-columns', 'column-count']));
    const header = document.querySelector('header') || document.querySelector('nav');
    const input = document.querySelector('input[type=search], input[type=text], input:not([type])');
    return {
      bodyBg: getComputedStyle(document.body).backgroundColor, htmlBg: getComputedStyle(document.documentElement).backgroundColor, canvasUnderGrid: imgs[0] ? window.__bgOf(imgs[0].parentElement) : null,
      header: window.__cs(header, ['height', 'background-color', 'border-bottom', 'backdrop-filter', 'position']),
      input: window.__cs(input, ['border-radius', 'height', 'background-color', 'border', 'font-size', 'padding']),
      tileXs: xs, tileWidths: ws.slice(0, 8), firstImgs, containers,
      textUnderFirstTile: imgs[0] ? (() => { let el = imgs[0]; for (let k = 0; k < 5 && el; k++) el = el.parentElement; return el ? el.innerText.trim().slice(0, 140) : null; })() : null,
    };
  }, BOX);
}

async function visit(browser, name, url, fn) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, userAgent: UA, locale: 'ko-KR' });
  const page = await ctx.newPage();
  await page.addInitScript(HELPERS);
  let status = null;
  try {
    const res = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    status = res?.status() ?? null;
    await page.waitForTimeout(4500);
    await page.evaluate(HELPERS);
    const data = await fn(page);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    console.log(`✓ ${name} ${status} ${page.url()}`);
    return { url, finalUrl: page.url(), status, ...data };
  } catch (e) {
    console.log(`✗ ${name} ${status} ${e.message.split('\n')[0]}`);
    try { await page.screenshot({ path: path.join(SHOTS, `${name}-error.png`) }); } catch { /* ignore */ }
    return { url, finalUrl: page.url(), status, error: e.message.split('\n')[0] };
  } finally { await ctx.close(); }
}

async function ikea(page) {
  // living-room page carries the shoppable images (pxmf__shoppable-image__dot → hover → __tag with pipf-shoppable card)
  await page.waitForSelector('.pxmf__shoppable-image__dot', { timeout: 20000 });
  await page.evaluate(() => document.querySelector('.pxmf__shoppable-image')?.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1200);
  const dot = await page.evaluate(() => {
    const d = document.querySelector('.pxmf__shoppable-image__dot');
    const pseudo = (el, w) => { const s = getComputedStyle(el, w); return { content: s.content, width: s.width, height: s.height, bg: s.backgroundColor, radius: s.borderRadius, border: s.border, boxShadow: s.boxShadow, backdrop: s.backdropFilter }; };
    const inner = [...d.querySelectorAll('*')].map((c) => window.__cs(c, ['width', 'height', 'background-color', 'border-radius', 'border', 'box-shadow']));
    return { count: document.querySelectorAll('.pxmf__shoppable-image__dot').length, dot: window.__cs(d, ['width', 'height', 'background-color', 'border', 'border-radius', 'backdrop-filter', 'box-shadow', 'transition', 'opacity']), inner, after: pseudo(d, '::after'), before: pseudo(d, '::before'), area: window.__cs(d.closest('.pxmf__shoppable-image__area') || d.parentElement, ['width', 'height', 'transition', 'opacity']) };
  });
  await page.hover('.pxmf__shoppable-image__dot', { force: true });
  await page.waitForTimeout(1000);
  const tag = await page.evaluate(() => {
    const t = [...document.querySelectorAll('.pxmf__shoppable-image__tag')].find((e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 0 && s.visibility !== 'hidden' && s.opacity !== '0'; });
    if (!t) return null;
    const inner = t.querySelector('.pxmf__shoppable-image__tag-inner') || t;
    const card = t.querySelector('.pipf-shoppable') || inner;
    const leaves = [...card.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.innerText || '').trim()).slice(0, 8).map((e) => ({ text: e.innerText.trim().slice(0, 40), ...window.__cs(e, ['font-size', 'font-weight', 'line-height', 'color', 'font-variant-numeric']) }));
    const chev = t.querySelector('.pipf-shoppable__chevron');
    return { tag: window.__cs(t, ['background-color', 'border-radius', 'padding', 'box-shadow', 'backdrop-filter', 'transition', 'opacity']), inner: window.__cs(inner, ['background-color', 'border-radius', 'padding', 'box-shadow', 'min-width', 'max-width']), card: window.__cs(card, ['display', 'gap', 'padding', 'cursor']), leaves, chevron: window.__cs(chev, ['width', 'height', 'color', 'margin-left']), position: t.className, isLink: !!t.closest('a') || !!t.querySelector('a') };
  });
  await page.screenshot({ path: path.join(SHOTS, 'ikea-hover.png') });
  return { roomUrl: page.url(), ...dot, hoverTag: tag };
}

async function kream(page) {
  const g = await grid(page);
  const meta = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('[class*=social_feed], [class*=feed_card], [class*=social-card], .feed_post, li, article')].filter((e) => e.querySelector('img') && e.getBoundingClientRect().width > 150 && e.getBoundingClientRect().width < 400).slice(0, 3);
    return cards.map((c) => {
      const leaves = [...c.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.innerText || '').trim() && e.getBoundingClientRect().top > c.querySelector('img').getBoundingClientRect().bottom - 2).slice(0, 5);
      return leaves.map((e) => ({ text: e.innerText.trim().slice(0, 30), ...window.__cs(e, ['font-size', 'font-weight', 'line-height', 'color', 'letter-spacing']) }));
    });
  });
  // a post detail with tagged products (KREAM renders them as li.social-product__item)
  const post = 'https://kream.co.kr/social/posts/2012827';
  await page.goto(post, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.evaluate(HELPERS);
  const detail = await page.evaluate(() => [...document.querySelectorAll('.social-product__item, [class*="social-product"] li, [class*="product_item"]')].slice(0, 2).map((it) => {
    const img = it.querySelector('img');
    let thumb = img; while (thumb && thumb.parentElement && thumb.parentElement.getBoundingClientRect().width <= 100) thumb = thumb.parentElement;
    const leaves = [...it.querySelectorAll('*')].filter((e) => e.children.length === 0 && (e.innerText || '').trim()).slice(0, 6).map((e) => ({ text: e.innerText.trim().slice(0, 30), ...window.__cs(e, ['font-size', 'font-weight', 'line-height', 'color', 'font-variant-numeric']) }));
    return { row: window.__cs(it, ['padding', 'display', 'gap', 'border-bottom', 'cursor']), thumb: window.__cs(thumb, ['width', 'height', 'border-radius', 'background-color']), leaves, buttonsInRow: it.querySelectorAll('button').length, isLink: !!it.closest('a') || !!it.querySelector('a') };
  }));
  await page.screenshot({ path: path.join(SHOTS, 'kream-post.png') });
  return { ...g, cardMeta: meta, postUrl: post, taggedProducts: detail };
}

async function linear(page) {
  return page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const vars = {};
    for (const k of ['--color-bg-primary', '--color-bg-secondary', '--color-bg-tertiary', '--color-border-primary', '--color-border-secondary', '--color-text-primary', '--color-text-secondary', '--color-text-tertiary', '--color-text-quaternary', '--radius-8', '--radius-12', '--ease-out-quint', '--font-weight-medium', '--font-weight-semibold']) vars[k] = root.getPropertyValue(k).trim();
    const hairlines = [...document.querySelectorAll('*')].map((e) => getComputedStyle(e)).filter((s) => s.borderTopWidth === '1px' && s.borderTopStyle === 'solid').map((s) => s.borderTopColor);
    const freq = {}; hairlines.forEach((c) => { freq[c] = (freq[c] || 0) + 1; });
    const surfaces = {}; [...document.querySelectorAll('*')].map((e) => getComputedStyle(e).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)').forEach((c) => { surfaces[c] = (surfaces[c] || 0) + 1; });
    return { bodyBg: getComputedStyle(document.body).backgroundColor, vars, topHairlines: Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 6), topSurfaces: Object.entries(surfaces).sort((a, b) => b[1] - a[1]).slice(0, 8), h1: window.__cs(document.querySelector('h1'), ['font-size', 'font-weight', 'letter-spacing', 'color', 'font-family']) };
  });
}

const browser = await chromium.launch();
await fs.mkdir(SHOTS, { recursive: true });
const out = { measuredAt: new Date().toISOString(), viewport: '1440x900', ua: UA, results: {} };
out.results.savee = await visit(browser, 'savee', 'https://savee.it', grid);
out.results.cosmos = await visit(browser, 'cosmos', 'https://www.cosmos.so', grid);
out.results.cosmosDiscover = await visit(browser, 'cosmos-discover', 'https://www.cosmos.so/discover', grid);
out.results.ikea = await visit(browser, 'ikea-rooms', 'https://www.ikea.com/kr/ko/rooms/living-room/', ikea);
out.results.kream = await visit(browser, 'kream-social', 'https://kream.co.kr/social', kream);
out.results.linear = await visit(browser, 'linear', 'https://linear.app', linear);
await browser.close();
await fs.writeFile(path.join(RAW, 'live-design-refs.json'), JSON.stringify(out, null, 1));
console.log('wrote docs/benchmark-raw/live-design-refs.json');
