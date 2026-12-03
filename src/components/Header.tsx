'use client';

import { useEffect, useRef, useState } from 'react';
import Wordmark from './Wordmark';
import { IconClose, IconPlus, IconSearch } from './icons';
import { GEAR_CHIPS, MOOD_TABS, type MoodTab } from '@/lib/filters';

export type View = 'style' | 'map' | 'board';

interface Props {
  view: View;
  onView: (v: View) => void;
  boardCount: number;
  query: string;
  onQuery: (q: string) => void;
  mood: MoodTab;
  onMood: (m: MoodTab) => void;
  gear: string | null;
  onGear: (g: string | null) => void;
  onReset: () => void;
  onOpenStudio: () => void;
}

const NAV: { id: View; label: string }[] = [
  { id: 'style', label: 'STYLE 아카이브' },
  { id: 'map', label: '브랜드 확장 맵' },
  { id: 'board', label: '내 보드' },
];

export default function Header(p: Props) {
  const [mobileSearch, setMobileSearch] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40">
      {/* 1단 GNB — KREAM header_main 64px */}
      <div className="border-b border-line bg-[#09090B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center gap-4 px-[var(--gutter)]">
          <button type="button" onClick={p.onReset} className="shrink-0 rounded-sm" aria-label="KREAM TECH 홈 · 필터 초기화">
            <Wordmark />
          </button>

          <nav aria-label="주요 메뉴" className="hidden h-full flex-1 items-center justify-center gap-7 md:flex">
            {NAV.map((n) => {
              const active = p.view === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => p.onView(n.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative flex h-full items-center whitespace-nowrap text-[clamp(15px,1.05vw,19px)] tracking-[-0.3px] transition-colors duration-150 ${active ? 'font-bold text-ink-strong' : 'text-ink-meta hover:text-ink'}`}
                >
                  {n.label}
                  {n.id === 'board' && <span className="tnum ml-1">({p.boardCount})</span>}
                  <span className={`absolute inset-x-0 bottom-0 h-[2px] origin-center bg-white transition-transform duration-[330ms] [transition-timing-function:var(--ease-kream-tab)] ${active ? 'scale-x-100' : 'scale-x-0'}`} />
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <label className="relative hidden lg:block">
              <span className="sr-only">기기 · 브랜드 검색</span>
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-meta" />
              <input
                ref={inputRef}
                value={p.query}
                onChange={(e) => p.onQuery(e.target.value)}
                placeholder="HHKB, Studio Display, 월넛, Herman Miller..."
                className="h-9 w-[clamp(240px,20vw,420px)] rounded-full border border-line bg-surface-2 pl-9 pr-8 text-[13px] text-ink placeholder:text-ink-meta transition-colors duration-150 hover:border-line-hover focus:border-line-hover focus:outline-none"
              />
              {p.query && (
                <button type="button" onClick={() => p.onQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-meta hover:text-ink" aria-label="검색어 지우기">
                  <IconClose size={14} />
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={() => setMobileSearch((v) => !v)}
              className="grid size-9 place-items-center rounded-full border border-line text-ink lg:hidden"
              aria-label="검색 열기"
              aria-expanded={mobileSearch}
            >
              <IconSearch />
            </button>
            <button
              type="button"
              onClick={p.onOpenStudio}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 text-[13px] font-bold text-[#09090B] transition-transform duration-150 [transition-timing-function:var(--ease-tactile-out)] hover:bg-[#E4E4E7] active:scale-[0.975] sm:px-4"
            >
              <IconPlus size={15} />
              <span>내 데스크 등록</span>
            </button>
          </div>
        </div>

        {mobileSearch && (
          <div className="kt-pop border-t border-line px-[var(--gutter)] py-2 lg:hidden">
            <label className="relative block">
              <span className="sr-only">기기 · 브랜드 검색</span>
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-meta" />
              <input
                autoFocus
                value={p.query}
                onChange={(e) => p.onQuery(e.target.value)}
                placeholder="HHKB, Studio Display, 월넛..."
                className="h-10 w-full rounded-full border border-line bg-surface-2 pl-9 pr-3 text-[14px] text-ink placeholder:text-ink-meta focus:border-line-hover focus:outline-none"
              />
            </label>
          </div>
        )}

        {/* mobile view tabs (KREAM sub-tab spec: 16px, pad 15/0/6, 2px active bar) */}
        <nav aria-label="주요 메뉴" className="no-scrollbar flex gap-6 overflow-x-auto border-t border-line px-[var(--gutter)] md:hidden">
          {NAV.map((n) => {
            const active = p.view === n.id;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => p.onView(n.id)}
                className={`shrink-0 border-b-2 pb-[6px] pt-[11px] text-[15px] leading-5 ${active ? 'border-white font-bold text-ink-strong' : 'border-transparent text-ink-meta'}`}
              >
                {n.label}
                {n.id === 'board' && <span className="tnum ml-1">({p.boardCount})</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 2단 슬림 필터 바 — STYLE sub-tab row (46px) + SHOP pill chips (30px / r30 / 13px / gap 8) */}
      {p.view === 'style' && (
        <div className="border-b border-line bg-[#09090B]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[var(--content-max)] flex-col gap-0 px-[var(--gutter)]">
            <div className="no-scrollbar -mx-[var(--gutter)] flex min-w-0 gap-6 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0" role="tablist" aria-label="무드 · 포맷">
              {MOOD_TABS.map((t) => {
                const active = p.mood === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => p.onMood(t.id)}
                    className={`h-[46px] shrink-0 border-b-2 pb-[6px] pt-[15px] text-[15px] leading-5 tracking-[-0.2px] transition-colors duration-150 lg:text-[16px] ${active ? 'border-white font-bold text-ink-strong' : 'border-transparent text-ink-meta hover:text-ink'}`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
            <div className="no-scrollbar -mx-[var(--gutter)] flex min-w-0 items-center gap-2 overflow-x-auto border-t border-line px-[var(--gutter)] py-2 lg:mx-0 lg:px-0" aria-label="인기 기기 역검색">
              <span className="mr-1 shrink-0 text-[11px] font-semibold tracking-[0.08em] text-ink-meta">기기 역검색</span>
              {GEAR_CHIPS.map((c) => {
                const active = p.gear === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => p.onGear(active ? null : c.id)}
                    className={`h-[30px] shrink-0 rounded-[30px] px-3 text-[13px] transition-[background-color,color,transform] duration-150 [transition-timing-function:var(--ease-tactile-out)] active:scale-[0.975] ${active ? 'bg-white font-semibold text-[#09090B]' : 'bg-surface-2 text-chip-ink hover:bg-[#232327] hover:text-ink'}`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
