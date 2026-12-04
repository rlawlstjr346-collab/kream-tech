'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Pin, Setup } from '@/lib/types';
import { MOOD_LABEL, TRACK_BADGE, setupTotalKrw } from '@/lib/filters';
import { formatKrw, formatTimestamp, pad2 } from '@/lib/format';
import { renderRecipeCard } from '@/lib/recipeCard';
import { CatalogBadge } from './GearHoverCard';
import KeyboardSoundBar from './KeyboardSoundBar';
import PaletteBar from './PaletteBar';
import { CategoryIcon, IconArrowUpRight, IconBookmark, IconChevronLeft, IconChevronRight, IconClose, IconDownload } from './icons';

interface Props {
  setup: Setup;
  position: { index: number; total: number };
  saved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

type YTInfo = { event?: string; info?: { currentTime?: number } };

export default function SetupDetailModal({ setup, position, saved, onToggleSave, onClose, onPrev, onNext }: Props) {
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [videoTime, setVideoTime] = useState<number | null>(null);
  const [pngState, setPngState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  // 0 = 핀이 꽂힌 전체 풀샷, 1..n = 기기 마크로 · 디테일 컷
  const [slide, setSlide] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { media } = setup;
  const ratio = media.width / media.height;
  const firstKeyboard = setup.pins.find((p) => p.category === '키보드');
  const details = setup.detailImages ?? [];
  const detail = slide > 0 ? details[slide - 1] : undefined;
  const linkedPin = detail?.linkedGearId ? setup.pins.find((p) => p.id === detail.linkedGearId) : undefined;
  const slideCount = details.length + 1;
  const goSlide = (i: number) => setSlide((i + slideCount) % slideCount);

  // ESC / ← → + scroll lock + focus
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
    setVideoTime(null);
    setPngState('idle');
    setSlide(0);
  }, [setup.id]);

  // a detail cut tied to a pin scrolls that gear row into view — desktop only, where the gear list
  // is its own scroller; on mobile the sheet is one column and scrolling would hide the photo
  useEffect(() => {
    if (!linkedPin || !window.matchMedia('(min-width: 1024px)').matches) return;
    listRef.current?.querySelector(`[data-pin="${linkedPin.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [linkedPin]);

  // YouTube IFrame API over postMessage: listen for currentTime to sync the gear list
  useEffect(() => {
    if (media.kind !== 'youtube') return;
    const onMsg = (e: MessageEvent) => {
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      try {
        const d: YTInfo = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (d?.info && typeof d.info.currentTime === 'number') setVideoTime(d.info.currentTime);
      } catch { /* non-JSON message */ }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, [media.kind, setup.id]);

  const ytCommand = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }, []);

  const onIframeLoad = () => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: setup.id, channel: 'widget' }), '*');
  };

  const activeByTime = useMemo(() => {
    if (media.kind !== 'youtube' || videoTime == null) return null;
    const timed = setup.pins.filter((p) => typeof p.atSec === 'number' && (p.atSec as number) <= videoTime + 0.5);
    if (!timed.length) return null;
    const maxSec = Math.max(...timed.map((p) => p.atSec as number));
    return new Set(timed.filter((p) => p.atSec === maxSec).map((p) => p.id));
  }, [media.kind, videoTime, setup.pins]);

  const highlight = (p: Pin) => hoverPin === p.id || !!activeByTime?.has(p.id) || linkedPin?.id === p.id;

  const focusRow = (id: string) => {
    listRef.current?.querySelector(`[data-pin="${id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const downloadPng = async () => {
    setPngState('busy');
    try {
      const blob = await renderRecipeCard(setup);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kream-tech-recipe-${setup.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setPngState('done');
    } catch {
      setPngState('error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label={setup.title}>
      <div className="kt-backdrop absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="kt-sheet relative h-dvh w-full lg:h-[min(90vh,900px)] lg:w-[min(calc(100vw-128px),1440px)]">
        {/* prev / next — anchored to the sheet edge (no vw math, safe under 4K root zoom) */}
        <button type="button" onClick={onPrev} aria-label="이전 셋업" className="absolute -left-[52px] top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line-hover bg-[rgba(18,19,23,0.94)] text-ink transition-colors hover:bg-[#232327] lg:grid">
          <IconChevronLeft size={18} />
        </button>
        <button type="button" onClick={onNext} aria-label="다음 셋업" className="absolute -right-[52px] top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line-hover bg-[rgba(18,19,23,0.94)] text-ink transition-colors hover:bg-[#232327] lg:grid">
          <IconChevronRight size={18} />
        </button>
      <div
        data-testid="detail-modal"
        className="relative flex size-full flex-col overflow-y-auto bg-surface lg:flex-row lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-line"
      >
        {/* ── left stage 68% */}
        <div className="relative flex h-[46vh] shrink-0 items-center justify-center bg-black lg:h-auto lg:w-[68%]" style={{ containerType: 'size' }}>
          {media.kind === 'youtube' ? (
            <div className="relative w-full" style={{ aspectRatio: '16 / 9', maxHeight: '100%' }}>
              <iframe
                ref={iframeRef}
                key={media.videoId}
                onLoad={onIframeLoad}
                className="absolute inset-0 size-full"
                src={`https://www.youtube-nocookie.com/embed/${media.videoId}?start=${media.startSec}&end=${media.endSec}&autoplay=1&mute=1&playsinline=1&rel=0&enablejsapi=1`}
                title={media.oembedTitle ?? setup.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>
          ) : detail ? (
            <figure className="relative flex size-full items-center justify-center" data-testid="detail-slide">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={detail.url} src={detail.url} alt={detail.caption ?? `${setup.title} 상세 컷 ${slide}`} className="kt-fade max-h-full max-w-full object-contain" />
              {(detail.caption || linkedPin) && (
                <figcaption className="absolute left-3 top-3 max-w-[70%] rounded-[8px] bg-black/70 px-2.5 py-1.5 text-[12px] leading-4 text-white backdrop-blur-sm">
                  {detail.caption}
                  {linkedPin && <span className="mt-0.5 block text-[11px] text-chip-ink">{pad2(setup.pins.indexOf(linkedPin) + 1)} · {linkedPin.brand} {linkedPin.modelName}</span>}
                </figcaption>
              )}
            </figure>
          ) : (
            <div className="relative" style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: `${media.width} / ${media.height}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={media.src} alt={setup.title} className="size-full object-contain" />
              {setup.pins.map((p, i) =>
                typeof p.x === 'number' ? (
                  <button
                    key={p.id}
                    type="button"
                    data-testid="stage-pin"
                    onMouseEnter={() => setHoverPin(p.id)}
                    onMouseLeave={() => setHoverPin(null)}
                    onFocus={() => setHoverPin(p.id)}
                    onClick={() => focusRow(p.id)}
                    aria-label={`${pad2(i + 1)} ${p.brand} ${p.modelName}`}
                    className={`tnum absolute grid size-[26px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[11px] font-extrabold transition-[transform,background-color,color,box-shadow] duration-150 [transition-timing-function:var(--ease-tactile-out)] ${hoverPin === p.id ? 'scale-[1.04] bg-white text-[#09090B] shadow-[0_0_0_5px_rgba(255,255,255,0.3)]' : 'bg-[rgba(9,9,11,0.78)] text-white shadow-[0_0_0_1.5px_rgba(255,255,255,0.85),0_2px_8px_rgba(0,0,0,0.6)]'}`}
                    style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  >
                    {pad2(i + 1)}
                  </button>
                ) : null,
              )}
            </div>
          )}
          <span className="tnum absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white">
            {pad2(position.index + 1)} / {pad2(position.total)}
          </span>
          {details.length > 0 && (
            <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-[10px] bg-black/60 p-1.5 backdrop-blur-sm lg:bottom-3" role="tablist" aria-label="상세 컷" data-testid="detail-thumbs">
              {[media.src, ...details.map((d) => d.url)].map((src, i) => (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={slide === i}
                  aria-label={i === 0 ? '전체 풀샷 (핀)' : `상세 컷 ${i}${details[i - 1].caption ? ` · ${details[i - 1].caption}` : ''}`}
                  onClick={() => goSlide(i)}
                  className={`relative size-11 overflow-hidden rounded-[6px] transition-[box-shadow,opacity] duration-150 lg:size-12 ${slide === i ? 'opacity-100 shadow-[0_0_0_2px_#fff]' : 'opacity-60 hover:opacity-100'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="size-full object-cover" />
                  {i === 0 && <span className="absolute inset-x-0 bottom-0 bg-black/70 text-[9px] font-bold leading-[14px] text-white">PIN</span>}
                </button>
              ))}
            </div>
          )}
          {/* mobile prev/next */}
          <div className="absolute bottom-3 right-3 flex gap-1.5 lg:hidden">
            <button type="button" onClick={onPrev} aria-label="이전 셋업" className="grid size-9 place-items-center rounded-full bg-black/70 text-white"><IconChevronLeft size={16} /></button>
            <button type="button" onClick={onNext} aria-label="다음 셋업" className="grid size-9 place-items-center rounded-full bg-black/70 text-white"><IconChevronRight size={16} /></button>
          </div>
        </div>

        {/* ── right STYLE gear sheet 32% */}
        <aside className="scroll-thin relative flex min-h-0 flex-1 flex-col lg:w-[32%] lg:overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/95 px-5 py-3 backdrop-blur-md">
            <div className="flex items-center gap-1.5">
              <span className="rounded-[3px] bg-white px-1.5 py-[2px] text-[10px] font-extrabold tracking-[0.08em] text-[#09090B]">{TRACK_BADGE[setup.track]}</span>
              <span className="rounded-[3px] border border-line-hover px-1.5 py-[1px] text-[10.5px] font-semibold text-chip-ink">{MOOD_LABEL[setup.mood]}</span>
            </div>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="닫기 (ESC)" className="grid size-8 place-items-center rounded-full text-ink transition-colors hover:bg-white/10">
              <IconClose size={18} />
            </button>
          </div>

          <div className="px-5 pb-6 pt-4">
            <h2 className="text-[clamp(20px,1.5vw,26px)] font-bold leading-tight tracking-[-0.4px] text-ink-strong">{setup.title}</h2>
            <p className="mt-1.5 text-[14px] leading-5 text-ink-meta">{setup.subtitle}</p>
            <p className="mt-2 text-[11.5px] leading-4 text-ink-meta">
              {setup.credit.author} · {setup.credit.license}
              {setup.credit.sourceUrl.startsWith('https://') && (
                <>
                  {' · '}
                  <a href={setup.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-ink">
                    원본 출처
                  </a>
                </>
              )}
              {setup.credit.note && <span className="mt-1 block text-chip-ink">{setup.credit.note}</span>}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(setup.id)}
                aria-pressed={saved}
                className={`flex h-10 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-bold transition-[background-color,transform] duration-150 active:scale-[0.975] ${saved ? 'bg-white text-[#09090B]' : 'border border-line-hover text-ink hover:bg-white/5'}`}
              >
                <IconBookmark size={15} filled={saved} /> {saved ? '보드에 저장됨' : '보드 저장'}
              </button>
              <button
                type="button"
                onClick={downloadPng}
                disabled={pngState === 'busy'}
                className="flex h-10 items-center justify-center gap-1.5 rounded-[8px] border border-line-hover text-[13px] font-bold text-ink transition-[background-color,transform] duration-150 hover:bg-white/5 active:scale-[0.975] disabled:opacity-60"
              >
                <IconDownload size={15} />
                {pngState === 'busy' ? '합성 중…' : pngState === 'done' ? 'PNG 저장 완료' : pngState === 'error' ? '다시 시도' : '셋업 레시피 PNG'}
              </button>
            </div>

            <div className="mt-5">
              <PaletteBar colors={setup.palette} />
            </div>

            <div className="mt-6 flex items-baseline justify-between">
              <h3 className="text-[15px] font-bold text-ink-strong">
                장착된 테크 & 데스크 기어 <span className="tnum">({setup.pins.length})</span>
              </h3>
              <span className="tnum text-[12px] text-ink-meta">합계 ≈ {formatKrw(setupTotalKrw(setup))}</span>
            </div>
            {media.kind === 'youtube' && (
              <p className="mt-1 text-[11.5px] text-ink-meta">타임스탬프를 누르면 해당 장면으로 이동하고, 재생 위치에 맞춰 장비가 하이라이트됩니다.</p>
            )}

            <ol ref={listRef} className="mt-2" data-testid="gear-list">
              {setup.pins.map((p, i) => (
                <li
                  key={p.id}
                  data-pin={p.id}
                  onMouseEnter={() => setHoverPin(p.id)}
                  onMouseLeave={() => setHoverPin(null)}
                  className={`rounded-[10px] px-1 py-2 transition-colors duration-150 ${highlight(p) ? 'bg-white/[0.06]' : ''}`}
                >
                  <div className="flex gap-3">
                    <div className={`relative grid size-16 shrink-0 place-items-center rounded-[8px] transition-colors duration-150 ${highlight(p) ? 'bg-white text-[#09090B]' : 'bg-surface-2 text-ink'}`}>
                      <CategoryIcon category={p.category} size={24} />
                      <span className="tnum absolute left-1.5 top-1 text-[10px] font-extrabold">{pad2(i + 1)}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <CatalogBadge type={p.catalogType} />
                        <span className="text-[11px] text-ink-meta">{p.category}</span>
                        {p.match === 'similar' && <span className="text-[11px] text-ink-meta">· 유사 추천</span>}
                        {media.kind === 'youtube' && (
                          typeof p.atSec === 'number' ? (
                            <button type="button" onClick={() => { ytCommand('seekTo', [p.atSec, true]); ytCommand('playVideo'); }} className="tnum ml-auto rounded-full bg-surface-2 px-2 py-[2px] text-[11px] font-semibold text-ink hover:bg-white hover:text-[#09090B]">
                              {formatTimestamp(p.atSec)}
                            </button>
                          ) : (
                            <span className="ml-auto text-[10.5px] text-ink-meta">설명란 기재</span>
                          )
                        )}
                      </div>
                      <p className="mt-1 truncate text-[12px] font-bold text-ink-strong">{p.brand}</p>
                      <p className="line-clamp-2 text-[13px] leading-[18px] text-ink">{p.modelName}</p>
                      <div className="mt-1 flex items-baseline justify-between gap-2">
                        <span className="tnum text-[13px] font-bold text-ink-strong">{formatKrw(p.estimatedPriceKrw)}</span>
                        <span className="truncate text-[10.5px] text-ink-meta" title={p.priceBasis}>{p.priceBasis}</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <a href={p.kreamUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-0.5 rounded-[6px] bg-white px-2.5 text-[12px] font-bold text-[#09090B] hover:bg-[#E4E4E7]">
                          KREAM 시세 <IconArrowUpRight size={12} />
                        </a>
                        {p.deltaUrl && (
                          <a href={p.deltaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-0.5 rounded-[6px] border border-line-hover px-2.5 text-[12px] font-semibold text-ink hover:bg-white/5">
                            DELTA 스펙 <IconArrowUpRight size={12} />
                          </a>
                        )}
                        {p.officialUrl && (
                          <a href={p.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-0.5 rounded-[6px] border border-walnut/50 px-2.5 text-[12px] font-semibold text-walnut hover:bg-walnut/10">
                            공식 브랜드 <IconArrowUpRight size={12} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  {firstKeyboard?.id === p.id && <KeyboardSoundBar defaultProfile={p.switchType ?? 'topre'} model={`${p.brand} ${p.modelName}`} />}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}
