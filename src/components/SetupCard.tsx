'use client';

import { memo } from 'react';
import type { Pin, Setup } from '@/lib/types';
import type { Rect } from '@/lib/placement';
import Hotspot from './Hotspot';

interface Props {
  setup: Setup;
  index: number;
  activePinId: string | null;
  onOpen: (id: string) => void;
  onPinEnter: (setup: Setup, pin: Pin, rect: Rect) => void;
  onPinLeave: () => void;
}

// Savee/Cosmos chromeless tile (12px radius, no caption on the image) + one KREAM user row under it.
function SetupCardImpl({ setup, index, activePinId, onOpen, onPinEnter, onPinLeave }: Props) {
  const { media } = setup;
  const pins = setup.pins.filter((p) => typeof p.x === 'number');

  return (
    <article data-testid="setup-card" data-setup-id={setup.id} className="group relative mb-2 sm:mb-4">
      <div className="relative">
        <button
          type="button"
          onClick={() => onOpen(setup.id)}
          className="relative block w-full overflow-hidden rounded-[12px] bg-surface-2"
          aria-label={`@${setup.credit.handle} 데스크 상세 보기`}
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
            referrerPolicy="no-referrer"
            className="size-full object-cover"
          />
        </button>

        {/* hotspot layer is a sibling of the clipped image, so a ring at the edge is never cut */}
        <div className="pointer-events-none absolute inset-0 [@media(hover:none)]:hidden">
          {pins.map((p) => (
            <Hotspot
              key={p.id}
              x={p.x!}
              y={p.y!}
              label={`${p.brand} ${p.modelName}`}
              state={!activePinId ? 'idle' : activePinId === p.id ? 'active' : 'dim'}
              revealOnGroupHover
              onEnter={(r) => onPinEnter(setup, p, r)}
              onLeave={onPinLeave}
              onClick={() => onOpen(setup.id)}
            />
          ))}
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 px-0.5 pt-2">
        <span className="truncate text-[13px] font-medium text-ink-soft">@{setup.credit.handle}</span>
        <span className="tnum shrink-0 text-[12px] text-ink-muted">{setup.pins.length} items</span>
      </div>
    </article>
  );
}

const SetupCard = memo(SetupCardImpl);
export default SetupCard;
