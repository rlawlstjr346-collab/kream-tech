'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pin, Setup } from '@/lib/types';
import type { Rect } from '@/lib/placement';
import SetupCard from './SetupCard';
import GearTag from './GearTag';

interface Props {
  setups: Setup[];
  onOpen: (id: string) => void;
  emptyAction?: { label: string; onClick: () => void };
  emptyText?: string;
}

interface Active { setupId: string; pin: Pin; rect: Rect }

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

  const onPinEnter = useCallback((setup: Setup, pin: Pin, rect: Rect) => {
    cancelClose();
    setActive({ setupId: setup.id, pin, rect });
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
        <p className="text-[15px] text-ink-meta">{emptyText ?? '조건에 맞는 셋업이 없습니다.'}</p>
        {emptyAction && (
          <button type="button" onClick={emptyAction.onClick} className="h-8 rounded-full border border-line-hover px-3.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-white/[0.04]">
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
        <GearTag
          key={active.pin.id}
          pin={active.pin}
          anchor={active.rect}
          onEnter={cancelClose}
          onLeave={scheduleClose}
        />
      )}
    </>
  );
}
