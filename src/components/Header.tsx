'use client';

import { useEffect, useRef, useState } from 'react';
import Wordmark from './Wordmark';
import { IconClose, IconPlus, IconSearch } from './icons';
import { MOOD_TABS, type MoodTab } from '@/lib/filters';

export type View = 'style' | 'map' | 'board';

interface Props {
  view: View;
  onView: (v: View) => void;
  boardCount: number;
  query: string;
  onQuery: (q: string) => void;
  mood: MoodTab;
  onMood: (m: MoodTab) => void;
  onReset: () => void;
  onOpenStudio: () => void;
}

const SUB_VIEWS: { id: Exclude<View, 'style'>; label: string }[] = [
  { id: 'map', label: '브랜드 맵' },
  { id: 'board', label: '보드' },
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

  const renderMoodButtons = () =>
    MOOD_TABS.map((t) => {
      const active = p.view === 'style' && p.mood === t.id;
      return (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => p.onMood(t.id)}
          className={`shrink-0 whitespace-nowrap text-[13.5px] tracking-[-0.01em] transition-colors duration-150 ${
            active ? 'font-semibold text-white' : 'font-medium text-[#71717A] hover:text-[#D4D4D8]'
          }`}
        >
          {t.label}
        </button>
      );
    });

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#08090A]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[var(--content-max)] items-center justify-between gap-3 px-[var(--gutter)]">
        {/* Left cluster: Wordmark + hairline divider + 4 mood filters */}
        <div className="flex min-w-0 items-center">
          <button type="button" onClick={p.onReset} className="shrink-0 rounded-sm" aria-label="KREAM TECH 홈 · 필터 초기화">
            <Wordmark />
          </button>

          <span aria-hidden className="mx-4 hidden h-3.5 w-px shrink-0 bg-white/[0.12] md:block" />

          <div className="hidden items-center gap-5 md:flex" role="tablist" aria-label="무드">
            {renderMoodButtons()}
          </div>
        </div>

        {/* Right cluster: compact expanding search + sub-views + restrained register CTA */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-4">
          <label
            className={`relative hidden h-8 items-center rounded-full border bg-white/[0.05] transition-[width,border-color] duration-200 [transition-timing-function:var(--ease-out-quint)] focus-within:w-60 focus-within:border-white/[0.22] lg:flex ${
              p.query ? 'w-60 border-white/[0.16]' : 'w-40 border-white/[0.08] lg:w-44'
            }`}
          >
            <span className="sr-only">기기 · 브랜드 검색</span>
            <IconSearch size={14} className="pointer-events-none absolute left-3 text-[#71717A]" />
            <input
              ref={inputRef}
              value={p.query}
              onChange={(e) => p.onQuery(e.target.value)}
              placeholder="기기 · 브랜드 검색"
              className="size-full rounded-full bg-transparent pl-8 pr-7 text-[13px] text-ink placeholder:text-[#71717A] focus:outline-none focus-visible:!outline-none"
            />
            {p.query && (
              <button
                type="button"
                onClick={() => p.onQuery('')}
                className="absolute right-2 rounded-full p-0.5 text-[#71717A] transition-colors hover:text-white"
                aria-label="검색어 지우기"
              >
                <IconClose size={13} />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => setMobileSearch((v) => !v)}
            className="grid size-8 place-items-center rounded-full border border-white/[0.08] bg-white/[0.05] text-[#A1A1AA] transition-colors hover:text-white lg:hidden"
            aria-label="검색 열기"
            aria-expanded={mobileSearch}
          >
            <IconSearch size={14} />
          </button>

          <nav aria-label="보조 뷰" className="flex items-center gap-3.5 sm:gap-4">
            {SUB_VIEWS.map((n) => {
              const active = p.view === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => p.onView(active ? 'style' : n.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center whitespace-nowrap text-[13px] font-medium tracking-[-0.01em] transition-colors duration-150 ${
                    active ? 'text-white' : 'text-[#8E8E93] hover:text-white'
                  }`}
                >
                  <span>{n.label}</span>
                  {n.id === 'board' && p.boardCount > 0 && (
                    <span className="tnum ml-1 text-[11.5px] font-medium text-[#A1A1AA]">{p.boardCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={p.onOpenStudio}
            className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#F4F4F5] px-3.5 text-[12.5px] font-semibold tracking-[-0.01em] text-[#09090B] transition-[background-color,transform] duration-150 [transition-timing-function:var(--ease-tactile-out)] hover:bg-white active:scale-[0.975]"
          >
            <IconPlus size={13} />
            <span>등록</span>
          </button>
        </div>
      </div>

      {/* Collapsible search input for <lg */}
      {mobileSearch && (
        <div className="kt-pop mx-auto max-w-[var(--content-max)] px-[var(--gutter)] pb-2.5 lg:hidden">
          <label className="relative flex h-9 items-center rounded-full border border-white/[0.12] bg-white/[0.05] focus-within:border-white/[0.22]">
            <span className="sr-only">기기 · 브랜드 검색</span>
            <IconSearch size={14} className="pointer-events-none absolute left-3 text-[#71717A]" />
            <input
              autoFocus
              value={p.query}
              onChange={(e) => p.onQuery(e.target.value)}
              placeholder="기기 · 브랜드 검색"
              className="size-full rounded-full bg-transparent pl-8 pr-8 text-[13.5px] text-ink placeholder:text-[#71717A] focus:outline-none focus-visible:!outline-none"
            />
            {p.query && (
              <button
                type="button"
                onClick={() => p.onQuery('')}
                className="absolute right-2.5 rounded-full p-0.5 text-[#71717A] hover:text-white"
                aria-label="검색어 지우기"
              >
                <IconClose size={13} />
              </button>
            )}
          </label>
        </div>
      )}

      {/* Mobile (<768px) mood strip — thin horizontal scroll, no divider border or underline */}
      <div className="no-scrollbar flex h-9 items-center gap-5 overflow-x-auto px-[var(--gutter)] pb-1 md:hidden" role="tablist" aria-label="무드">
        {renderMoodButtons()}
      </div>
    </header>
  );
}
