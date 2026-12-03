const KRW = new Intl.NumberFormat('ko-KR');

export const formatKrw = (n: number) => `${KRW.format(Math.round(n))}원`;

/** 1,234,000 → "123.4만" (compact KPI) */
export function formatManwon(n: number): string {
  const man = n / 10000;
  return man >= 100 ? `${KRW.format(Math.round(man))}만` : `${man.toFixed(1)}만`;
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

export function formatTimestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${pad2(s)}`;
}

export const KREAM_SEARCH = (kw: string) => `https://kream.co.kr/search?keyword=${encodeURIComponent(kw)}`;
export const DELTA_URL = (q: string) => `https://delta-versus.rlawlstjr346.workers.dev/?q=${encodeURIComponent(q)}`;
