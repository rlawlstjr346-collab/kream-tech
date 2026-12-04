'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Pin } from '@/lib/types';
import { GAP, placeTag, type Placement, type Rect } from '@/lib/placement';
import { formatKrw } from '@/lib/format';
import { IconArrowUpRight } from './icons';

// Icon-free Apple visionOS Dark Smoke Liquid Glass product capsule.
interface Props {
  pin: Pin;
  anchor: Rect;
  onEnter: () => void;
  onLeave: () => void;
}

export default function GearTag({ pin, anchor, onEnter, onLeave }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [place, setPlace] = useState<Placement | null>(null);
  const [dot, setDot] = useState<Rect>(anchor);
  const [tagW, setTagW] = useState(216);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // root CSS zoom (4K scale) → convert visual rects into the zoomed CSS-px space used by left/top
    const z = parseFloat(getComputedStyle(document.documentElement).zoom || '1') || 1;
    const d = { left: anchor.left / z, top: anchor.top / z, width: anchor.width / z, height: anchor.height / z };
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    setDot(d);
    setTagW(w);
    setPlace(placeTag(d, { width: w, height: h }, window.innerWidth / z, window.innerHeight / z));
  }, [anchor]);

  // invisible strip over the 10px gap so the pointer can travel from the crystal pin into the capsule without dropping
  const bridge: React.CSSProperties | null = place
    ? {
        left: Math.min(place.left, dot.left),
        width: Math.max(place.left + tagW, dot.left + dot.width) - Math.min(place.left, dot.left),
        top: place.v === 'top' ? dot.top - GAP - 2 : dot.top + dot.height - 2,
        height: GAP + 4,
      }
    : null;

  // spring origin sits on the corner closest to the hotspot pin
  const origin = place ? `${place.v === 'top' ? 'bottom' : 'top'} ${place.h}` : 'bottom left';
  const anim = place ? (place.v === 'top' ? 'kt-tag-in-top' : 'kt-tag-in-bottom') : 'invisible';

  return createPortal(
    <>
      {bridge && <div aria-hidden className="fixed z-[60]" style={bridge} onMouseEnter={onEnter} onMouseLeave={onLeave} />}
      <a
        ref={ref}
        href={pin.kreamUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="gear-tag"
        data-v={place?.v}
        data-h={place?.h}
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        aria-label={`${pin.brand} ${pin.modelName} ${formatKrw(pin.estimatedPriceKrw)} — KREAM에서 보기`}
        className={`gear-tag group/tag fixed z-[61] flex w-max min-w-[216px] max-w-[268px] items-center rounded-[20px] py-2.5 pl-4 pr-3 ${anim}`}
        style={{ left: place?.left ?? 0, top: place?.top ?? 0, transformOrigin: origin }}
      >
        <span className="min-w-0 flex-1 pr-3">
          <span className="flex items-center gap-1.5 text-[11px] font-medium leading-[14px] tracking-[0.02em] text-white/60">
            <span className="truncate">{pin.brand}</span>
            {pin.catalogType === 'brand_expansion' && (
              <span aria-label="입점 제안 브랜드" className="size-[5px] shrink-0 rounded-full bg-[#E5A93B]" />
            )}
          </span>
          <span className="mt-0.5 block truncate text-[13.5px] font-semibold leading-[1.28] tracking-[-0.015em] text-white">
            {pin.modelName}
          </span>
          <span className="tnum mt-0.5 block text-[12.5px] font-medium leading-[16px] text-white/85">
            {formatKrw(pin.estimatedPriceKrw)}
          </span>
        </span>
        <span className="grid size-7 shrink-0 self-center place-items-center rounded-full bg-white/[0.12] text-white transition-all duration-200 [transition-timing-function:var(--ease-ios-glide)] group-hover/tag:bg-white group-hover/tag:text-[#09090B]">
          <IconArrowUpRight size={12} />
        </span>
      </a>
    </>,
    document.body,
  );
}
