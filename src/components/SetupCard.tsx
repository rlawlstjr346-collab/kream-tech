'use client';

import { memo } from 'react';
import type { Pin, Setup } from '@/lib/types';
import { TRACK_BADGE, setupTotalKrw } from '@/lib/filters';
import { formatManwon, formatTimestamp } from '@/lib/format';
import type { Rect } from '@/lib/placement';
import { IconPlay } from './icons';

interface Props {
  setup: Setup;
  index: number;
  activePinId: string | null;
  onOpen: (id: string) => void;
  onPinEnter: (setup: Setup, pin: Pin, index: number, rect: Rect) => void;
  onPinLeave: () => void;
}

function SetupCardImpl({ setup, index, activePinId, onOpen, onPinEnter, onPinLeave }: Props) {
  const { media } = setup;
  const pinned = setup.pins.filter((p) => typeof p.x === 'number');
  const hasActive = !!activePinId;
  // 정예 피드 — 첫 화면 카드가 빈 박스 없이 즉시 뜨도록 전부 eager

  return (
    <article
      data-testid="setup-card"
      data-setup-id={setup.id}
      className={`group relative mb-4 sm:mb-6 ${hasActive ? 'z-30' : 'z-0 hover:z-30'}`}
    >
      <div className="relative">
        {/* 1) clipped media layer — KREAM .social_image_box radius 10px */}
        <button
          type="button"
          onClick={() => onOpen(setup.id)}
          className="relative block w-full overflow-hidden rounded-[10px] bg-surface text-left"
          aria-label={`${setup.title} 상세 보기`}
          style={{ aspectRatio: `${media.width} / ${media.height}` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={media.src}
            alt={setup.title}
            width={media.width}
            height={media.height}
            loading="eager"
            fetchPriority={index < 4 ? 'high' : 'auto'}
            decoding="async"
            className="size-full object-cover transition-[transform,filter] duration-200 [transition-timing-function:var(--ease-kream-card)] group-hover:brightness-[0.82]"
          />
          {media.kind === 'youtube' && (
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <IconPlay size={11} />
              <span className="tnum">{formatTimestamp(media.startSec)}–{formatTimestamp(media.endSec)}</span>
            </span>
          )}
          {setup.pinned && (
            <span className="absolute left-2.5 top-2.5 rounded-[3px] bg-white px-1.5 py-[3px] text-[10px] font-extrabold tracking-[0.08em] text-[#09090B]">
              PINNED #001
            </span>
          )}
          {/* resting state: discreet capsule only */}
          <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full bg-[rgba(9,9,11,0.72)] py-1 pl-2 pr-2.5 text-[10.5px] font-semibold text-white backdrop-blur-sm">
            <span className="tnum">{setup.pins.length} GEAR</span>
            <span className="h-2.5 w-px bg-white/30" />
            <span className="tracking-[0.06em] text-[#E4E4E7]">{TRACK_BADGE[setup.track]}</span>
          </span>
        </button>

        {/* 2) unclipped pin layer (sibling of the clipped media — never cut by overflow:hidden) */}
        {pinned.length > 0 && (
          <div className="pointer-events-none absolute inset-0">
            {pinned.map((p, i) => {
              const active = activePinId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  data-testid="pin"
                  aria-label={`${p.brand} ${p.modelName}`}
                  onMouseEnter={(e) => {
                    const r = (e.currentTarget.firstElementChild as HTMLElement).getBoundingClientRect();
                    onPinEnter(setup, p, i, { left: r.left, top: r.top, width: r.width, height: r.height });
                  }}
                  onMouseLeave={onPinLeave}
                  onFocus={(e) => {
                    const r = (e.currentTarget.firstElementChild as HTMLElement).getBoundingClientRect();
                    onPinEnter(setup, p, i, { left: r.left, top: r.top, width: r.width, height: r.height });
                  }}
                  onBlur={onPinLeave}
                  onClick={() => onOpen(setup.id)}
                  className={`absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center transition-opacity duration-150 [@media(hover:none)]:hidden ${hasActive ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 focus-visible:pointer-events-auto focus-visible:opacity-100'}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  <span
                    className={`block rounded-full transition-[transform,background-color,box-shadow] duration-150 [transition-timing-function:var(--ease-tactile-out)] ${active ? 'size-[12px] bg-white shadow-[0_0_0_5px_rgba(255,255,255,0.35),0_2px_10px_rgba(0,0,0,0.6)]' : 'size-[10px] bg-white/85 shadow-[0_0_0_3px_rgba(255,255,255,0.28),0_1px_6px_rgba(0,0,0,0.65)]'}`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* KREAM .card_detail: padding 8px 4px 0 · user row 28px · text 14/20 2-line */}
      <div className="px-1 pt-2">
        <div className="flex h-7 items-center gap-2">
          <span className="flex shrink-0 overflow-hidden rounded-full ring-1 ring-line" aria-hidden>
            {setup.palette.slice(0, 3).map((c) => (
              <span key={c} className="h-5 w-[7px]" style={{ background: c }} />
            ))}
          </span>
          <span className="min-w-0 flex-1 truncate text-[12px] tracking-[-0.15px] text-ink sm:text-[15px]">{setup.title}</span>
          <span className="tnum shrink-0 text-[11px] text-ink-meta sm:text-[13px]">≈{formatManwon(setupTotalKrw(setup))}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-4 tracking-[-0.07px] text-ink-meta sm:text-[14px] sm:leading-5 sm:tracking-[-0.21px]">{setup.subtitle}</p>
      </div>
    </article>
  );
}

const SetupCard = memo(SetupCardImpl);
export default SetupCard;
