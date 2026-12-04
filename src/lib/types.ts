export type Track = 'curated' | 'video' | 'creator';
/** 5대 페르소나 + 영상 투어 */
export type Mood = 'dev' | 'music' | 'gamer' | 'otaku' | 'minimal' | 'video';
export const PERSONAS: Exclude<Mood, 'video'>[] = ['minimal', 'dev', 'music', 'gamer', 'otaku'];
export type CatalogType = 'kream_tech' | 'brand_expansion';
export type GearCategory = '키보드' | '모니터' | '맥·PC' | '오디오' | '악기·신디' | '게이밍' | '피규어·토이' | '조명' | '데스크·선반' | '체어' | '카메라·기어';
export const GEAR_CATEGORIES: GearCategory[] = ['키보드', '모니터', '맥·PC', '오디오', '악기·신디', '게이밍', '피규어·토이', '조명', '데스크·선반', '체어', '카메라·기어'];

export interface Pin {
  id: string;
  /** % from left (0–100). Absent for video gear rows. */
  x?: number;
  /** % from top (0–100). */
  y?: number;
  /** seconds into the video where this gear is shown (video track). null = 설명란 기재, 구간 미지정 */
  atSec?: number | null;
  /** exact = 사진 속 실물과 동일 모델, similar = 사진 속 사물과 같은 계열의 KREAM 연결 추천 */
  match: 'exact' | 'similar';
  brand: string;
  modelName: string;
  category: GearCategory;
  estimatedPriceKrw: number;
  priceBasis: string;
  catalogType: CatalogType;
  kreamKeyword: string;
  kreamUrl: string;
  deltaQuery?: string;
  deltaUrl?: string;
  officialUrl?: string;
  switchType?: 'topre' | 'linear';
}

export interface ImageMedia { kind: 'image'; src: string; width: number; height: number }
export interface YoutubeMedia { kind: 'youtube'; videoId: string; startSec: number; endSec: number; src: string; width: number; height: number; oembedTitle?: string }

export interface Setup {
  id: string;
  track: Track;
  mood: Mood;
  pinned?: boolean;
  title: string;
  subtitle: string;
  media: ImageMedia | YoutubeMedia;
  credit: { author: string; license: string; sourceUrl: string; note?: string };
  palette: string[];
  pins: Pin[];
  /** true when the entry comes from the browser's IndexedDB (내 데스크 등록) */
  local?: boolean;
}

export interface SeedFile {
  generatedAt: string;
  verification: { images: number; thumbnails: number; oembed: number; officialLinks: number };
  count: number;
  setups: Setup[];
}
