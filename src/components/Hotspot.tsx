'use client';

import type { Rect } from '@/lib/placement';

// IKEA shoppable-image dot, dark-glass edition (docs/live-design-tokens.md §2):
// 44px transparent hit box › 26px frosted ring › 7px white core. No numbers.
interface Props {
  x: number;
  y: number;
  label: string;
  state: 'idle' | 'active' | 'dim';
  /** hotspots fade in only while their tile is hovered (grid); always on in the modal */
  revealOnGroupHover?: boolean;
  onEnter: (ring: Rect) => void;
  onLeave: () => void;
  onClick?: () => void;
}

const ringRect = (btn: HTMLElement): Rect => {
  const r = (btn.firstElementChild as HTMLElement).getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

export default function Hotspot({ x, y, label, state, revealOnGroupHover, onEnter, onLeave, onClick }: Props) {
  const vis = revealOnGroupHover
    ? state === 'idle'
      ? 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100'
      : 'pointer-events-auto'
    : 'pointer-events-auto';
  return (
    <button
      type="button"
      data-testid="hotspot"
      data-state={state}
      aria-label={label}
      onMouseEnter={(e) => onEnter(ringRect(e.currentTarget))}
      onFocus={(e) => onEnter(ringRect(e.currentTarget))}
      onMouseLeave={onLeave}
      onBlur={onLeave}
      onClick={onClick}
      className={`hotspot absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ${vis} ${state === 'dim' ? 'opacity-[0.22]' : ''}`}
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      <span className={`hotspot-ring grid size-[26px] place-items-center rounded-full ${state === 'active' ? 'is-active' : ''}`}>
        <span className="hotspot-core block size-[7px] rounded-full bg-white" />
      </span>
    </button>
  );
}
