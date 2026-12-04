'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pin, Setup } from '@/lib/types';
import type { Rect } from '@/lib/placement';
import { formatKrw } from '@/lib/format';
import { playDemo } from '@/lib/keySound';
import { renderRecipeCard } from '@/lib/recipeCard';
import Hotspot from './Hotspot';
import GearTag from './GearTag';
import PaletteBar from './PaletteBar';
import { IconArrowUpRight, IconBookmark, IconChevronLeft, IconChevronRight, IconClose, IconDownload, IconNote } from './icons';

interface Props {
  setup: Setup;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

const iconBtn = 'grid size-8 place-items-center rounded-full text-ink-meta transition-colors duration-150 [transition-timing-function:var(--ease-out-quint)] hover:bg-white/[0.06] hover:text-ink';

export default function SetupDetailModal({ setup, saved, onToggleSave, onClose, onPrev, onNext }: Props) {
  // one hover source of truth for both the photo hotspots and the product rows
  const [hoverPin, setHoverPin] = useState<string | null>(null);
  const [tag, setTag] = useState<{ pin: Pin; rect: Rect } | null>(null);
  const [png, setPng] = useState<'idle' | 'busy' | 'error'>('idle');
  // 0 = full shot with hotspots, 1..n = macro / detail cuts
  const [slide, setSlide] = useState(0);
  const tagTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { media } = setup;
  const ratio = media.width / media.height;
  const details = setup.detailImages ?? [];
  const detail = slide > 0 ? details[slide - 1] : undefined;
  const linkedPinId = detail?.linkedGearId ?? null;
  const activeId = hoverPin ?? linkedPinId;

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
    setPng('idle');
    setSlide(0);
  }, [setup.id]);

  // a detail cut tied to a pin scrolls that row into view — desktop only (own scroller there)
  useEffect(() => {
    if (!linkedPinId || !window.matchMedia('(min-width: 1024px)').matches) return;
    listRef.current?.querySelector(`[data-pin="${linkedPinId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [linkedPinId]);

  const keepTag = useCallback(() => {
    if (tagTimer.current) clearTimeout(tagTimer.current);
    tagTimer.current = null;
  }, []);
  const dropTag = useCallback(() => {
    keepTag();
    tagTimer.current = setTimeout(() => { setTag(null); setHoverPin(null); }, 140);
  }, [keepTag]);

  const downloadPng = async () => {
    setPng('busy');
    try {
      const blob = await renderRecipeCard(setup);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kream-tech-${setup.credit.handle}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setPng('idle');
    } catch {
      setPng('error');
    }
  };

  const goSlide = (i: number) => { setTag(null); setSlide(i); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label={`@${setup.credit.handle} 데스크`}>
      <div className="kt-backdrop absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />

      <div className="kt-sheet relative h-dvh w-full lg:h-[min(90vh,900px)] lg:w-[min(calc(100vw-128px),1440px)]">
        <button type="button" onClick={onPrev} aria-label="이전 셋업" className="absolute -left-[52px] top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink-meta transition-colors hover:text-ink lg:grid">
          <IconChevronLeft size={18} />
        </button>
        <button type="button" onClick={onNext} aria-label="다음 셋업" className="absolute -right-[52px] top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-ink-meta transition-colors hover:text-ink lg:grid">
          <IconChevronRight size={18} />
        </button>

        <div data-testid="detail-modal" className="relative flex size-full flex-col overflow-y-auto bg-surface lg:flex-row lg:overflow-hidden lg:rounded-[12px] lg:border lg:border-line">
          {/* ── left 68%: full-bleed photo */}
          <div className="relative flex h-[46vh] shrink-0 items-center justify-center bg-black lg:h-auto lg:w-[68%]" style={{ containerType: 'size' }}>
            {detail ? (
              <figure className="relative flex size-full items-center justify-center" data-testid="detail-slide">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img key={detail.url} src={detail.url} alt={detail.caption ?? `@${setup.credit.handle} 상세 컷 ${slide}`} referrerPolicy="no-referrer" className="kt-fade max-h-full max-w-full object-contain" />
                {detail.caption && <figcaption className="absolute left-4 top-4 text-[12px] font-medium text-white/80 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]">{detail.caption}</figcaption>}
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
                      state={!activeId ? 'idle' : activeId === p.id ? 'active' : 'dim'}
                      onEnter={(rect) => { keepTag(); setHoverPin(p.id); setTag({ pin: p, rect }); }}
                      onLeave={dropTag}
                    />
                  ) : null,
                )}
              </div>
            )}

            {details.length > 0 && (
              <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-[10px] bg-black/50 p-1 backdrop-blur-md lg:bottom-4" role="tablist" aria-label="상세 컷" data-testid="detail-thumbs">
                {[media.src, ...details.map((d) => d.url)].map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    role="tab"
                    aria-selected={slide === i}
                    aria-label={i === 0 ? '전체 사진' : details[i - 1].caption ?? `상세 컷 ${i}`}
                    onClick={() => goSlide(i)}
                    className={`size-10 overflow-hidden rounded-[6px] transition-[opacity,box-shadow] duration-150 ${slide === i ? 'opacity-100 shadow-[0_0_0_1.5px_#fff]' : 'opacity-50 hover:opacity-100'}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="absolute bottom-3 right-3 flex gap-1.5 lg:hidden">
              <button type="button" onClick={onPrev} aria-label="이전 셋업" className="grid size-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm"><IconChevronLeft size={16} /></button>
              <button type="button" onClick={onNext} aria-label="다음 셋업" className="grid size-9 place-items-center rounded-full bg-black/60 text-white backdrop-blur-sm"><IconChevronRight size={16} /></button>
            </div>
          </div>

          {/* ── right 32%: KREAM tagged-product sheet on Linear surface */}
          <aside className="scroll-thin relative flex min-h-0 flex-1 flex-col border-white/[0.08] p-5 lg:w-[32%] lg:overflow-y-auto lg:border-l lg:p-7">
            <div className="flex items-center gap-2">
              <span className="min-w-0 truncate text-[14px] font-medium text-ink-soft">@{setup.credit.handle}</span>
              {setup.credit.sourceUrl.startsWith('https://') && (
                <a href={setup.credit.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`원본 사진 (${setup.credit.license})`} title={`${setup.credit.author} · ${setup.credit.license}`} className="grid size-6 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:text-ink">
                  <IconArrowUpRight size={14} />
                </a>
              )}
              <div className="ml-auto flex shrink-0 items-center gap-0.5">
                <button type="button" onClick={() => onToggleSave(setup.id)} aria-pressed={saved} aria-label={saved ? '보드에서 빼기' : '보드에 저장'} className={`${iconBtn} ${saved ? 'text-ink' : ''}`}>
                  <IconBookmark size={17} filled={saved} />
                </button>
                <button type="button" onClick={downloadPng} disabled={png === 'busy'} aria-busy={png === 'busy'} aria-label={png === 'error' ? '레시피 카드 다시 저장' : '레시피 카드 PNG 저장'} className={`${iconBtn} disabled:opacity-40`}>
                  <IconDownload size={17} />
                </button>
                <button ref={closeRef} type="button" onClick={onClose} aria-label="닫기" className={iconBtn}>
                  <IconClose size={17} />
                </button>
              </div>
            </div>

            <div className="mt-6">
              <PaletteBar colors={setup.palette} />
            </div>

            <h3 className="mt-8 text-[13px] font-semibold text-ink-meta">
              태그 상품 <span className="tnum">({setup.pins.length})</span>
            </h3>
            <ul ref={listRef} className="mt-2 divide-y divide-white/[0.06]" data-testid="gear-list">
              {setup.pins.map((p) => {
                const on = activeId === p.id;
                return (
                  <li key={p.id} data-pin={p.id} className="py-1 first:pt-0" onMouseEnter={() => { setTag(null); setHoverPin(p.id); }} onMouseLeave={() => setHoverPin(null)}>
                    <div
                      className={`group/row relative -mx-2.5 flex cursor-pointer items-center gap-3 rounded-[14px] px-3 py-3 transition-[background-color,box-shadow] duration-200 [transition-timing-function:var(--ease-ios-glide)] hover:bg-white/[0.055] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] ${
                        on ? 'bg-white/[0.055] shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]' : ''
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium leading-[14px] tracking-[0.02em] text-white/55">
                          <span className="truncate">{p.brand}</span>
                          {p.catalogType === 'brand_expansion' && <span aria-label="입점 제안 브랜드" className="size-[5px] shrink-0 rounded-full bg-[#E5A93B]" />}
                          <span aria-hidden className="text-white/25">·</span>
                          <span className="shrink-0 text-white/40">{p.category}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[13.5px] font-semibold leading-[1.3] tracking-[-0.015em] text-white">{p.modelName}</span>
                        <span className="tnum mt-0.5 block text-[12.5px] font-medium leading-[16px] text-white/80">{formatKrw(p.estimatedPriceKrw)}</span>
                      </span>
                      {(p.category === '키보드' || p.deltaUrl) && (
                        <span className="relative z-10 flex shrink-0 items-center gap-2">
                          {p.category === '키보드' && (
                            <button type="button" onClick={() => playDemo(p.switchType ?? 'topre')} aria-label={`${p.brand} ${p.modelName} 타건음 듣기`} className="inline-flex h-7 items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 text-[11.5px] font-medium text-white/75 transition-colors hover:border-white/25 hover:text-white">
                              <IconNote size={12} /> 타건음
                            </button>
                          )}
                          {p.deltaUrl && (
                            <a href={p.deltaUrl} target="_blank" rel="noopener noreferrer" className="text-[11.5px] text-white/45 underline-offset-2 transition-colors hover:text-white hover:underline">
                              스펙 비교
                            </a>
                          )}
                        </span>
                      )}
                      {/* stretched link: the whole row opens KREAM */}
                      <a href={p.kreamUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.brand} ${p.modelName} KREAM에서 보기`} className="grid size-7 shrink-0 place-items-center rounded-full bg-white/[0.08] text-white/75 transition-all duration-200 [transition-timing-function:var(--ease-ios-glide)] after:absolute after:inset-0 after:rounded-[14px] after:content-[''] group-hover/row:bg-white group-hover/row:text-[#09090B]">
                        <IconArrowUpRight size={12} />
                      </a>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>
      </div>

      {tag && !detail && <GearTag key={tag.pin.id} pin={tag.pin} anchor={tag.rect} onEnter={keepTag} onLeave={dropTag} />}
    </div>
  );
}
