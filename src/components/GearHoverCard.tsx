'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Pin } from '@/lib/types';
import { computePlacement, type Placement, type Rect } from '@/lib/placement';
import { formatKrw } from '@/lib/format';
import { playKey } from '@/lib/keySound';
import { CategoryIcon, IconArrowUpRight, IconNote } from './icons';

export function CatalogBadge({ type }: { type: Pin['catalogType'] }) {
  return type === 'kream_tech' ? (
    <span className="inline-flex h-[18px] items-center rounded-[3px] bg-white px-1.5 text-[10px] font-extrabold tracking-[0.06em] text-[#09090B]">KREAM TECH</span>
  ) : (
    <span className="inline-flex h-[18px] items-center rounded-[3px] border border-walnut/60 px-1.5 text-[10px] font-extrabold tracking-[0.06em] text-walnut">BRAND EXPANSION</span>
  );
}

export function playDemoStrokes(profile: 'topre' | 'linear') {
  [0, 110, 190, 300].forEach((ms, i) => setTimeout(() => playKey(profile, i * 3 + 1, i === 3), ms));
}

interface Props {
  pin: Pin;
  index: number;
  anchor: Rect;
  onEnter: () => void;
  onLeave: () => void;
}

export default function GearHoverCard({ pin, index, anchor, onEnter, onLeave }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<Placement | null>(null);
  const [size, setSize] = useState({ width: 260, height: 220 });
  const [a, setA] = useState<Rect>(anchor);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // root CSS zoom (4K scale) → convert visual rects into the zoomed CSS-px space used by `left/top`
    const z = parseFloat(getComputedStyle(document.documentElement).zoom || '1') || 1;
    const a = { left: anchor.left / z, top: anchor.top / z, width: anchor.width / z, height: anchor.height / z };
    const s = { width: el.offsetWidth, height: el.offsetHeight };
    setSize(s);
    setA(a);
    setPlace(computePlacement(a, s, window.innerWidth / z, window.innerHeight / z, pin.x ?? 50));
  }, [anchor, pin]);

  // invisible bridge between the pin and the card so the pointer can travel without closing
  let bridge: React.CSSProperties | null = null;
  if (place) {
    if (place.side === 'right') bridge = { left: a.left, top: Math.min(place.top, a.top), width: place.left - a.left, height: Math.max(size.height, a.height) };
    else if (place.side === 'left') bridge = { left: place.left + size.width, top: Math.min(place.top, a.top), width: a.left + a.width - (place.left + size.width), height: Math.max(size.height, a.height) };
    else if (place.side === 'bottom') bridge = { left: Math.min(place.left, a.left), top: a.top, width: Math.max(size.width, a.width), height: place.top - a.top };
    else bridge = { left: Math.min(place.left, a.left), top: place.top + size.height, width: Math.max(size.width, a.width), height: a.top + a.height - (place.top + size.height) };
  }

  const isKeyboard = pin.category === '키보드';

  return createPortal(
    <>
      {bridge && <div aria-hidden className="fixed z-[60]" style={bridge} onMouseEnter={onEnter} onMouseLeave={onLeave} />}
      <div
        ref={ref}
        role="dialog"
        aria-label={`${pin.brand} ${pin.modelName}`}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        data-testid="gear-hover-card"
        data-side={place?.side}
        className={`fixed z-[61] w-[260px] rounded-[12px] border border-line-hover bg-[rgba(18,19,23,0.94)] p-3 shadow-[0_18px_48px_rgba(0,0,0,0.55)] backdrop-blur-md ${place ? 'kt-pop' : 'invisible'}`}
        style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
      >
        <div className="flex items-center gap-1.5">
          <CatalogBadge type={pin.catalogType} />
          <span className="text-[11px] text-ink-meta">{pin.category}</span>
          {pin.match === 'similar' && <span className="ml-auto text-[10.5px] text-ink-meta">유사 추천</span>}
        </div>

        {/* KREAM social-product row: square thumb + brand / name / price */}
        <div className="mt-2.5 flex gap-2.5">
          <div className="relative grid size-14 shrink-0 place-items-center rounded-[8px] bg-surface-2 text-ink">
            <CategoryIcon category={pin.category} />
            <span className="tnum absolute left-1 top-1 text-[9px] font-bold text-ink-meta">{String(index + 1).padStart(2, '0')}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] font-bold leading-[14px] text-ink-strong">{pin.brand}</p>
            <p className="mt-1 line-clamp-2 text-[13px] leading-[18px] text-ink">{pin.modelName}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-line pt-2">
          <span className="text-[11px] text-ink-meta">예상가</span>
          <span className="tnum text-[15px] font-bold text-ink-strong">{formatKrw(pin.estimatedPriceKrw)}</span>
        </div>
        <p className="mt-0.5 truncate text-right text-[10.5px] text-ink-meta" title={pin.priceBasis}>{pin.priceBasis}</p>

        <a
          href={pin.kreamUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2.5 flex h-9 items-center justify-center gap-1 rounded-[8px] bg-white text-[13px] font-bold text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#E4E4E7] active:scale-[0.975]"
        >
          {pin.catalogType === 'kream_tech' ? 'KREAM 시세 보기' : 'KREAM 통합 탐색'} <IconArrowUpRight size={14} />
        </a>
        {(pin.deltaUrl || isKeyboard || pin.officialUrl) && (
          <div className="mt-1.5 flex gap-1.5">
            {pin.deltaUrl && (
              <a href={pin.deltaUrl} target="_blank" rel="noopener noreferrer" className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[8px] border border-line-hover text-[12px] font-semibold text-ink transition-colors duration-150 hover:bg-white/5">
                DELTA 스펙 <IconArrowUpRight size={13} />
              </a>
            )}
            {pin.officialUrl && (
              <a href={pin.officialUrl} target="_blank" rel="noopener noreferrer" className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[8px] border border-walnut/50 text-[12px] font-semibold text-walnut transition-colors duration-150 hover:bg-walnut/10">
                공식 브랜드 <IconArrowUpRight size={13} />
              </a>
            )}
            {isKeyboard && (
              <button
                type="button"
                onClick={() => playDemoStrokes(pin.switchType ?? 'topre')}
                className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[8px] border border-line-hover text-[12px] font-semibold text-ink transition-colors duration-150 hover:bg-white/5"
              >
                타건음 듣기 <IconNote size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    </>,
    document.body,
  );
}
