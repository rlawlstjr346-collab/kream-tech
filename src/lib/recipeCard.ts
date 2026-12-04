// Canvas API: setup photo + 5-colour palette + gear list → one editorial spec card PNG.
import type { Setup } from './types';
import { MOOD_LABEL } from './filters';
import { formatKrw } from './format';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('blob:') && !src.startsWith('data:')) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다'));
    img.src = src;
  });
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t + '…';
}

export async function renderRecipeCard(setup: Setup): Promise<Blob> {
  const W = 1600;
  const PAD = 72;
  const photoW = W - PAD * 2;
  const img = await loadImage(setup.media.src);
  const photoH = Math.round(photoW * (img.naturalHeight / img.naturalWidth));
  const gear = setup.pins.slice(0, 8);
  const H = PAD + 64 + 24 + photoH + 40 + 72 + 48 + gear.length * 64 + 56 + PAD;

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  await document.fonts?.ready;
  const font = (w: number, s: number) => `${w} ${s}px "Pretendard Variable", Pretendard, system-ui, sans-serif`;

  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, W, H);

  // header
  let y = PAD;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `italic ${font(900, 34)}`;
  ctx.textBaseline = 'top';
  ctx.fillText('KREAM TECH', PAD, y);
  ctx.font = font(600, 16);
  ctx.fillStyle = '#A1A1AA';
  const meta = `@${setup.credit.handle} · ${MOOD_LABEL[setup.mood]} · SETUP RECIPE`;
  ctx.fillText(meta, W - PAD - ctx.measureText(meta).width, y + 12);
  y += 64;
  ctx.fillStyle = '#F4F4F5';
  ctx.font = font(700, 30);
  ctx.fillText(ellipsize(ctx, setup.title, photoW), PAD, y - 8);
  y += 24 + 16;

  // photo (rounded 10px — KREAM feed radius)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(PAD, y, photoW, photoH, 10);
  ctx.clip();
  ctx.drawImage(img, PAD, y, photoW, photoH);
  ctx.restore();
  // numbered pins
  gear.forEach((p, i) => {
    if (typeof p.x !== 'number' || typeof p.y !== 'number') return;
    const px = PAD + (p.x / 100) * photoW;
    const py = y + (p.y / 100) * photoH;
    ctx.beginPath();
    ctx.arc(px, py, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = '#09090B';
    ctx.font = font(800, 15);
    const label = String(i + 1).padStart(2, '0');
    ctx.fillText(label, px - ctx.measureText(label).width / 2, py - 8);
  });
  y += photoH + 40;

  // palette
  const sw = photoW / setup.palette.length;
  setup.palette.forEach((hex, i) => {
    ctx.fillStyle = hex;
    ctx.fillRect(PAD + i * sw, y, sw, 44);
    ctx.fillStyle = '#A1A1AA';
    ctx.font = font(600, 14);
    ctx.fillText(hex, PAD + i * sw, y + 52);
  });
  y += 72 + 48;

  // gear list
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  gear.forEach((p, i) => {
    ctx.beginPath();
    ctx.moveTo(PAD, y - 12);
    ctx.lineTo(W - PAD, y - 12);
    ctx.stroke();
    ctx.fillStyle = '#A1A1AA';
    ctx.font = font(700, 15);
    ctx.fillText(String(i + 1).padStart(2, '0'), PAD, y + 4);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = font(700, 18);
    ctx.fillText(p.brand, PAD + 48, y);
    const bw = ctx.measureText(p.brand).width;
    ctx.fillStyle = '#F4F4F5';
    ctx.font = font(400, 18);
    ctx.fillText(ellipsize(ctx, p.modelName, 720 - bw), PAD + 48 + bw + 12, y);
    ctx.fillStyle = p.catalogType === 'kream_tech' ? '#FFFFFF' : '#D99B52';
    ctx.font = font(700, 13);
    ctx.fillText(p.catalogType === 'kream_tech' ? 'KREAM TECH' : 'BRAND EXPANSION', PAD + 900, y + 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = font(700, 18);
    const price = p.estimatedPriceKrw ? formatKrw(p.estimatedPriceKrw) : '';
    ctx.fillText(price, W - PAD - ctx.measureText(price).width, y);
    y += 64;
  });

  ctx.fillStyle = '#A1A1AA';
  ctx.font = font(400, 13);
  ctx.fillText(ellipsize(ctx, `Photo: ${setup.credit.author} · ${setup.credit.license} · 예상가는 priceBasis 기준 추정치`, photoW), PAD, y + 8);

  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG 생성 실패'))), 'image/png'));
}
