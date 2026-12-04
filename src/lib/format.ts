const KRW = new Intl.NumberFormat('ko-KR');

export const formatKrw = (n: number) => `${KRW.format(Math.round(n))}원`;

export const pad2 = (n: number) => String(n).padStart(2, '0');

export function formatTimestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${pad2(s)}`;
}

export const KREAM_SEARCH = (kw: string) => `https://kream.co.kr/search?keyword=${encodeURIComponent(kw)}`;
export const DELTA_URL = (q: string) => `https://delta-versus.rlawlstjr346.workers.dev/?q=${encodeURIComponent(q)}`;
