export type Track = 'curated' | 'creator';
/** 정적 데스크테리어 3무드 */
export type Mood = 'apple' | 'walnut' | 'mono';
export const MOODS: Mood[] = ['apple', 'walnut', 'mono'];
export type CatalogType = 'kream_tech' | 'brand_expansion';
export type GearCategory = '키보드' | '모니터' | '맥·PC' | '오디오' | '악기·신디' | '게이밍' | '피규어·토이' | '조명' | '데스크·선반' | '체어' | '카메라·기어';
export const GEAR_CATEGORIES: GearCategory[] = ['키보드', '모니터', '맥·PC', '오디오', '악기·신디', '게이밍', '피규어·토이', '조명', '데스크·선반', '체어', '카메라·기어'];

export interface Pin {
  id: string;
  /** % from left (0–100) */
  x?: number;
  /** % from top (0–100). */
  y?: number;
  /** exact = 사진 속 실물과 동일 모델, similar = 사진 속 사물과 같은 계열의 KREAM 연결 추천 */
  match: 'exact' | 'similar';
  brand: string;
  modelName: string;
  category: GearCategory;
  /** KREAM 판매 품목만 보유 (호버 전용 핀은 가격 미표기) */
  estimatedPriceKrw?: number;
  priceBasis?: string;
  catalogType: CatalogType;
  /** 없으면 KREAM 미판매 → 클릭 불가 순수 정보 호버 캡슐 */
  kreamKeyword?: string;
  kreamUrl?: string;
  deltaQuery?: string;
  deltaUrl?: string;
  officialUrl?: string;
  switchType?: 'topre' | 'linear';
}

export interface ImageMedia { kind: 'image'; src: string; width: number; height: number }

/** 상세 모달 2~5장째: 같은 책상의 기기 마크로 · 디테일 컷 */
export interface DetailImage {
  url: string;
  caption?: string;
  /** 이 컷이 보여주는 핀 id (상세 모달에서 해당 기기 행을 하이라이트) */
  linkedGearId?: string;
}

export interface Setup {
  id: string;
  track: Track;
  mood: Mood;
  pinned?: boolean;
  /** alt text only — never rendered as a caption */
  title: string;
  media: ImageMedia;
  /** handle = photographer's Unsplash username (shown as @handle under the tile) */
  credit: { author: string; handle: string; license: string; sourceUrl: string };
  palette: string[];
  /** measured photo brightness (seed builder) — light tiles are spread evenly through the feed */
  tone?: 'light' | 'dark';
  luma?: number;
  pins: Pin[];
  detailImages?: DetailImage[];
  /** true when the entry comes from the browser's IndexedDB (내 데스크 등록) */
  local?: boolean;
}

export interface SeedFile {
  generatedAt: string;
  verification: { images: number; detailImages: number; officialLinks: number };
  count: number;
  setups: Setup[];
}
