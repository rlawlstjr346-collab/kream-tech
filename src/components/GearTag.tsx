'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Pin } from '@/lib/types';
import { GAP, placeTag, TAG_W, type Placement, type Rect } from '@/lib/placement';
import { formatKrw } from '@/lib/format';
import { CategoryIcon, IconChevronRight } from './icons';

// IKEA shoppable tag (one link, 0 buttons) in dark frosted glass — docs/live-design-tokens.md §2.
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

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // root CSS zoom (4K scale) → convert visual rects into the zoomed CSS-px space used by left/top
    const z = parseFloat(getComputedStyle(document.documentElement).zoom || '1') || 1;
    const d = { left: anchor.left / z, top: anchor.top / z, width: anchor.width / z, height: anchor.height / z };
    setDot(d);
    setPlace(placeTag(d, { width: el.offsetWidth, height: el.offsetHeight }, window.innerWidth / z, window.innerHeight / z));
  }, [anchor]);

  // invisible strip over the 8px gap so the pointer can travel from the dot into the tag
  const bridge: React.CSSProperties | null = place
    ? { left: Math.min(place.left, dot.left), width: Math.max(TAG_W, dot.left + dot.width - place.left), top: place.v === 'top' ? dot.top - GAP - 2 : dot.top + dot.height - 2, height: GAP + 4 }
    : null;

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
        className={`gear-tag fixed z-[61] flex w-[236px] items-center gap-2.5 rounded-[12px] px-3.5 py-3 ${place ? 'kt-tag-in' : 'invisible'}`}
        style={{ left: place?.left ?? 0, top: place?.top ?? 0 }}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-[8px] bg-white/[0.06] text-[#E4E4E7]">
          <CategoryIcon category={pin.category} size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold leading-[14px] text-[#A1A1AA]">
            <span className="truncate">{pin.brand}</span>
            {pin.catalogType === 'brand_expansion' && <span aria-label="입점 제안 브랜드" className="size-[5px] shrink-0 rounded-full bg-walnut" />}
          </span>
          <span className="mt-0.5 block truncate text-[13px] font-semibold leading-[18px] text-[#F4F4F5]">{pin.modelName}</span>
          <span className="tnum mt-0.5 block text-[13px] font-bold leading-[18px] text-white">{formatKrw(pin.estimatedPriceKrw)}</span>
        </span>
        <IconChevronRight size={16} className="shrink-0 text-[#71717A]" />
      </a>
    </>,
    document.body,
  );
}
