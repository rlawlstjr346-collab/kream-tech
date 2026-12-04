'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pin, Setup } from '@/lib/types';
import type { Rect } from '@/lib/placement';
import Hotspot from './Hotspot';
import GearTag from './GearTag';
import { IconClose } from './icons';

interface Props {
  setup: Setup;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

// KREAM-style lightbox: 0ms open/close, darkroom dim, one big photo whose optical hotspots raise the
// Liquid Glass capsule. Chrome is limited to the corner ✕, a quiet @handle and (multi-cut only) thumbnails.
export default function SetupDetailModal({ setup, onClose, onPrev, onNext }: Props) {
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [tag, setTag] = useState<{ pin: Pin; rect: Rect } | null>(null);
  // 0 = full shot with hotspots, 1..n = macro / detail cuts
  const [slide, setSlide] = useState(0);
  const tagTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { media } = setup;
  const ratio = media.width / media.height;
  const details = setup.detailImages ?? [];
  const detail = slide > 0 ? details[slide - 1] : undefined;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrev();
      else if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    setHoverPin(null);
    setTag(null);
    setSlide(0);
  }, [setup.id]);

  const keepTag = useCallback(() => {
    if (tagTimer.current) clearTimeout(tagTimer.current);
    tagTimer.current = null;
  }, []);
  const dropTag = useCallback(() => {
    keepTag();
    tagTimer.current = setTimeout(() => { setTag(null); setHoverPin(null); }, 140);
  }, [keepTag]);

  const goSlide = (i: number) => { setTag(null); setHoverPin(null); setSlide(i); };
  // clicks on the dim area around the photo close the lightbox
  const closeOnSelf = (e: React.MouseEvent) => { if (e.target === e.currentTarget) onClose(); };

  return (
    <div data-testid="detail-modal" className="fixed inset-0 z-50 bg-[rgba(0,0,0,0.88)]" role="dialog" aria-modal="true" aria-label={`@${setup.credit.handle} 데스크`} onClick={closeOnSelf}>
      <div
        className={`absolute inset-x-4 top-14 flex items-center justify-center lg:inset-x-20 lg:top-16 ${details.length ? 'bottom-24' : 'bottom-14 lg:bottom-16'}`}
        style={{ containerType: 'size' }}
        onClick={closeOnSelf}
      >
        {detail ? (
          <figure className="relative flex size-full items-center justify-center" data-testid="detail-slide" onClick={closeOnSelf}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={detail.url} src={detail.url} alt={detail.caption ?? `@${setup.credit.handle} 상세 컷 ${slide}`} referrerPolicy="no-referrer" className="max-h-full max-w-full object-contain" />
          </figure>
        ) : (
          <div className="relative" style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: `${media.width} / ${media.height}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={media.src} alt={setup.title} referrerPolicy="no-referrer" className="size-full object-contain" />
            {setup.pins.map((p) =>
              typeof p.x === 'number' ? (
                <Hotspot
                  key={p.id}
                  x={p.x}
                  y={p.y!}
                  label={`${p.brand} ${p.modelName}`}
                  state={!hoverPin ? 'idle' : hoverPin === p.id ? 'active' : 'dim'}
                  onEnter={(rect) => { keepTag(); setHoverPin(p.id); setTag({ pin: p, rect }); }}
                  onLeave={dropTag}
                />
              ) : null,
            )}
          </div>
        )}
      </div>

      <button ref={closeRef} type="button" onClick={onClose} aria-label="닫기" className="absolute right-3 top-3 grid size-10 place-items-center rounded-full text-white/70 transition-colors duration-150 hover:bg-white/[0.08] hover:text-white lg:right-5 lg:top-5">
        <IconClose size={20} />
      </button>

      <span className={`pointer-events-none absolute left-4 max-w-[60vw] truncate text-[13px] font-medium text-white/55 lg:bottom-6 lg:left-6 lg:top-auto lg:max-w-[30vw] ${details.length ? 'top-5' : 'bottom-4'}`}>@{setup.credit.handle}</span>

      {details.length > 0 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 lg:bottom-6" role="tablist" aria-label="상세 컷" data-testid="detail-thumbs">
          {[media.src, ...details.map((d) => d.url)].map((src, i) => (
            <button
              key={src}
              type="button"
              role="tab"
              aria-selected={slide === i}
              aria-label={i === 0 ? '전체 사진' : details[i - 1].caption ?? `상세 컷 ${i}`}
              onClick={() => goSlide(i)}
              className={`size-11 overflow-hidden rounded-[6px] transition-[opacity,box-shadow] duration-150 ${slide === i ? 'opacity-100 shadow-[0_0_0_1.5px_#fff]' : 'opacity-45 hover:opacity-100'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {tag && !detail && <GearTag key={tag.pin.id} pin={tag.pin} anchor={tag.rect} onEnter={keepTag} onLeave={dropTag} />}
    </div>
  );
}
