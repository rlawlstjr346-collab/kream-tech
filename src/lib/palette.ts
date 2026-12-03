// Client-side 5-colour palette extraction (same k-means as scripts/build-verified-seed.mjs)
export function extractPalette(img: HTMLImageElement | HTMLCanvasElement, k = 5): string[] {
  const w0 = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const h0 = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  const W = 96;
  const H = Math.max(1, Math.round((W * h0) / w0));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, W, H);
  const d = ctx.getImageData(0, 0, W, H).data;
  const px: number[][] = [];
  for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
  return kmeansPalette(px, k);
}

export function kmeansPalette(px: number[][], k = 5): string[] {
  const lum = (p: number[]) => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
  const sorted = [...px].sort((a, b) => lum(a) - lum(b));
  let cent = Array.from({ length: k }, (_, i) => [...sorted[Math.floor(((i + 0.3) / k) * (sorted.length - 1))]]);
  const assign = new Array<number>(px.length).fill(0);
  for (let it = 0; it < 14; it++) {
    for (let i = 0; i < px.length; i++) {
      let best = 0;
      let bd = Infinity;
      for (let j = 0; j < k; j++) {
        const dx = px[i][0] - cent[j][0], dy = px[i][1] - cent[j][1], dz = px[i][2] - cent[j][2];
        const dd = dx * dx + dy * dy + dz * dz;
        if (dd < bd) { bd = dd; best = j; }
      }
      assign[i] = best;
    }
    const sum = cent.map(() => [0, 0, 0, 0]);
    px.forEach((p, i) => { const s = sum[assign[i]]; s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; s[3]++; });
    cent = cent.map((c0, j) => (sum[j][3] ? [sum[j][0] / sum[j][3], sum[j][1] / sum[j][3], sum[j][2] / sum[j][3]] : c0));
  }
  const count = cent.map((_, j) => assign.filter((a) => a === j).length);
  const hex = (c1: number[]) => '#' + c1.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const out = cent.map((c1, j) => ({ hex: hex(c1), n: count[j] })).sort((a, b) => b.n - a.n).map((x) => x.hex);
  // guarantee 5 distinct entries even for flat images
  return [...new Set([...out, '#09090B', '#121317', '#3F3F46', '#A1A1AA', '#F4F4F5'])].slice(0, k);
}
