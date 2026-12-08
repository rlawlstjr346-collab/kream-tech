import type { CatalogType, DetailImage, GearCategory, Pin, Setup, StyleCategory, SubTag } from './types';
import { DELTA_URL, KREAM_SEARCH } from './format';

export const MY_DESK_ID = 'my-desk-local';

export interface DraftPin {
  id: string;
  x: number;
  y: number;
  brand: string;
  modelName: string;
  category: GearCategory;
  catalogType: CatalogType;
  estimatedPriceKrw: number;
  kreamKeyword: string;
}

const DELTA_CATEGORIES: GearCategory[] = ['맥·PC', '모니터', '카메라·기어'];
const HEADPHONE = /(헤드폰|headphone|WH-|XM\d|AirPods|HD ?\d|Bose QC)/i;
const TOPRE = /(HHKB|Realforce|Topre|리얼포스)/i;

export function clampPct(v: number): number {
  return Math.min(100, Math.max(0, Math.round(v * 10) / 10));
}

export function draftToPin(d: DraftPin): Pin {
  const isKream = d.catalogType === 'kream_tech';
  const keyword = d.kreamKeyword.trim() || `${d.brand} ${d.modelName}`.trim();
  const deltaOk = isKream && (DELTA_CATEGORIES.includes(d.category) || (d.category === '오디오' && HEADPHONE.test(`${d.brand} ${d.modelName}`)));
  const deltaQuery = `${d.brand} ${d.modelName}`.trim();
  return {
    id: d.id,
    x: clampPct(d.x),
    y: clampPct(d.y),
    match: 'exact',
    brand: d.brand.trim(),
    modelName: d.modelName.trim(),
    category: d.category,
    catalogType: d.catalogType,
    ...(isKream
      ? {
          estimatedPriceKrw: Math.max(0, Math.round(d.estimatedPriceKrw)),
          priceBasis: '등록자 입력가',
          kreamKeyword: keyword,
          kreamUrl: KREAM_SEARCH(keyword),
        }
      : {}),
    ...(deltaOk ? { deltaQuery, deltaUrl: DELTA_URL(deltaQuery) } : {}),
    ...(d.category === '키보드' ? { switchType: TOPRE.test(`${d.brand} ${d.modelName}`) ? ('topre' as const) : ('linear' as const) } : {}),
  };
}

export function isDraftComplete(d: DraftPin): boolean {
  return d.brand.trim().length > 0 && d.modelName.trim().length > 0;
}

export function buildMyDeskSetup(args: {
  title: string;
  src: string;
  width: number;
  height: number;
  palette: string[];
  pins: Pin[];
  categories?: StyleCategory[];
  subTags?: SubTag[];
  detailImages?: DetailImage[];
}): Setup {
  const categories: StyleCategory[] = args.categories?.length ? args.categories : ['desk'];
  const subTags: SubTag[] = args.subTags ?? [];
  return {
    id: MY_DESK_ID,
    track: 'creator',
    categories,
    subTags,
    mood: 'walnut',
    pinned: true,
    local: true,
    title: args.title.trim() || 'MY DESK',
    media: { kind: 'image', src: args.src, width: args.width, height: args.height },
    credit: { author: 'MY DESK', handle: 'my.desk', license: '등록자 소유 사진', sourceUrl: '' },
    palette: args.palette,
    pins: args.pins,
    ...(args.detailImages?.length ? { detailImages: args.detailImages } : {}),
  };
}

/** seed-ready JSON (drop the photo into public/data/ and paste into scripts/seed-source.json flow) */
export function toSeedJson(setup: Setup, fileName: string): string {
  const ext = (fileName.split('.').pop() || 'jpg').toLowerCase();
  const { local: _local, ...rest } = setup;
  void _local;
  const seed = {
    ...rest,
    id: 'my-desk-001',
    media: { ...setup.media, src: `/data/my-desk-001.${ext}` },
    pins: setup.pins.map((p, i) => ({ ...p, id: `my-desk-001-p${i + 1}` })),
    ...(setup.detailImages?.length
      ? {
          detailImages: setup.detailImages.map((d, i) => ({
            ...d,
            url: `/data/my-desk-001-detail-${i + 1}.jpg`,
            ...(d.linkedGearId ? { linkedGearId: `my-desk-001-p${setup.pins.findIndex((p) => p.id === d.linkedGearId) + 1}` } : {}),
          })),
        }
      : {}),
  };
  return JSON.stringify(seed, null, 2);
}
