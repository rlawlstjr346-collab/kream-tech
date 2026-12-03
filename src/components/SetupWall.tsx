'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pin, Setup } from '@/lib/types';
import type { Rect } from '@/lib/placement';
import SetupCard from './SetupCard';
import GearHoverCard from './GearHoverCard';

interface Props {
  setups: Setup[];
  onOpen: (id: string) => void;
  emptyAction?: { label: string; onClick: () => void };
  emptyText?: string;
}

interface Active { setupId: string; pin: Pin; index: number; rect: Rect }

export default function SetupWall({ setups, onOpen, emptyAction, emptyText }: Props) {
  const [active, setActive] = useState<Active | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);
  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setActive(null), 140);
  }, [cancelClose]);

  const onPinEnter = useCallback((setup: Setup, pin: Pin, index: number, rect: Rect) => {
    cancelClose();
    setActive({ setupId: setup.id, pin, index, rect });
  }, [cancelClose]);

  useEffect(() => {
    if (!active) return;
    const close = () => setActive(null);
    window.addEventListener('scroll', close, { passive: true });
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close);
      window.removeEventListener('resize', close);
    };
  }, [active]);

  if (!setups.length) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <p className="text-[15px] text-ink">{emptyText ?? '조건에 맞는 셋업이 없습니다.'}</p>
        {emptyAction && (
          <button type="button" onClick={emptyAction.onClick} className="h-[30px] rounded-[30px] bg-white px-3 text-[13px] font-semibold text-[#09090B]">
            {emptyAction.label}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="masonry" data-testid="setup-wall">
        {setups.map((s, i) => (
          <SetupCard
            key={s.id}
            setup={s}
            index={i}
            activePinId={active?.setupId === s.id ? active.pin.id : null}
            onOpen={onOpen}
            onPinEnter={onPinEnter}
            onPinLeave={scheduleClose}
          />
        ))}
      </div>
      {active && (
        <GearHoverCard
          key={active.pin.id}
          pin={active.pin}
          index={active.index}
          anchor={active.rect}
          onEnter={cancelClose}
          onLeave={scheduleClose}
        />
      )}
    </>
  );
}
