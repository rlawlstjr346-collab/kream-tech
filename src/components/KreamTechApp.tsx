'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Setup } from '@/lib/types';
import {
  CATEGORY_LABEL,
  CATEGORY_TABS,
  filterSetups,
  isValidSubTag,
  SUB_CHIPS,
  type CategoryTab,
  type SubTagTab,
} from '@/lib/filters';
import { loadMyDesk, type MyDeskRecord } from '@/lib/myDeskStore';
import { buildMyDeskSetup } from '@/lib/myDesk';
import { extractPalette } from '@/lib/palette';
import Header, { type View } from './Header';
import SetupWall from './SetupWall';
import SetupDetailModal from './SetupDetailModal';
import ConceptNote from './ConceptNote';
import MyDeskStudioModal from './MyDeskStudioModal';

/** IndexedDB record → Setup with object URLs (main photo + detail cuts). Caller revokes `urls`. */
async function hydrateMyDesk(rec: MyDeskRecord): Promise<{ setup: Setup; urls: string[] }> {
  const src = URL.createObjectURL(rec.blob);
  const details = (rec.details ?? []).map((d) => ({
    url: URL.createObjectURL(d.blob),
    caption: d.caption || undefined,
    linkedGearId: d.linkedGearId,
  }));
  const img = new Image();
  img.src = src;
  let palette: string[] = [];
  try { await img.decode(); palette = extractPalette(img); } catch { /* keep empty */ }
  return {
    setup: buildMyDeskSetup({
      title: rec.title,
      src,
      width: rec.width,
      height: rec.height,
      palette,
      pins: rec.pins,
      categories: rec.categories,
      subTags: rec.subTags,
      detailImages: details,
    }),
    urls: [src, ...details.map((d) => d.url)],
  };
}

export default function KreamTechApp({ setups: seedSetups }: { setups: Setup[] }) {
  const params = useSearchParams();
  const initialCategory = (CATEGORY_TABS.find((t) => t.id === params.get('cat'))?.id ?? 'all') as CategoryTab;
  const rawSub = params.get('sub');
  const initialSubTag: SubTagTab =
    initialCategory !== 'all' && isValidSubTag(initialCategory, rawSub) ? rawSub : 'all';
  const initialView = (['style', 'note'] as const).find((v) => v === params.get('view')) ?? 'style';

  const [category, setCategory] = useState<CategoryTab>(initialCategory);
  const [subTag, setSubTag] = useState<SubTagTab>(initialSubTag);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [view, setView] = useState<View>(initialView);
  const [openId, setOpenId] = useState<string | null>(params.get('setup'));
  const [studioOpen, setStudioOpen] = useState(false);
  const [myDesk, setMyDesk] = useState<{ setup: Setup; urls: string[] } | null>(null);

  // per-viewer conveniences
  useEffect(() => {
    let alive = true;
    loadMyDesk().then(async (rec) => {
      if (!rec) return;
      const h = await hydrateMyDesk(rec);
      if (alive) setMyDesk(h); else h.urls.forEach(URL.revokeObjectURL);
    });
    return () => { alive = false; };
  }, []);
  // revoke the previous object URLs whenever MY DESK is replaced or cleared
  useEffect(() => () => myDesk?.urls.forEach(URL.revokeObjectURL), [myDesk]);

  // mirror state to the URL without a navigation round-trip (filters must feel 0ms)
  useEffect(() => {
    const sp = new URLSearchParams();
    if (category !== 'all') sp.set('cat', category);
    if (category !== 'all' && subTag !== 'all') sp.set('sub', subTag);
    if (query) sp.set('q', query);
    if (view !== 'style') sp.set('view', view);
    if (openId) sp.set('setup', openId);
    const qs = sp.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [category, subTag, query, view, openId]);

  const allSetups = useMemo(
    () => (myDesk ? [myDesk.setup, ...seedSetups.filter((s) => !s.pinned)] : seedSetups),
    [myDesk, seedSetups],
  );
  const visible = useMemo(
    () => filterSetups(allSetups, { category, subTag, query }),
    [allSetups, category, subTag, query],
  );
  const list = visible;

  const openIndex = openId ? list.findIndex((s) => s.id === openId) : -1;
  const openSetup = openIndex >= 0 ? list[openIndex] : openId ? allSetups.find((s) => s.id === openId) ?? null : null;

  const reset = useCallback(() => {
    setCategory('all');
    setSubTag('all');
    setQuery('');
    setView('style');
    setOpenId(null);
    window.scrollTo({ top: 0 });
  }, []);

  const selectCategory = useCallback((next: CategoryTab) => {
    setCategory(next);
    setSubTag('all');
    setView('style');
    window.scrollTo({ top: 0 });
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    if (!list.length) return;
    const i = openIndex >= 0 ? openIndex : 0;
    setOpenId(list[(i + dir + list.length) % list.length].id);
  }, [list, openIndex]);

  const onRegistered = useCallback(async (rec: MyDeskRecord) => {
    setMyDesk(await hydrateMyDesk(rec));
    setStudioOpen(false);
    setCategory('all');
    setSubTag('all');
    setQuery('');
    setView('style');
    window.scrollTo({ top: 0 });
  }, []);

  const subChips = category !== 'all' ? SUB_CHIPS[category] : null;

  return (
    <div className="min-h-dvh bg-canvas">
      <Header
        view={view}
        onView={(v) => { setView(v); window.scrollTo({ top: 0 }); }}
        query={query}
        onQuery={(q) => { setQuery(q); if (view !== 'style') setView('style'); }}
        category={category}
        onCategory={selectCategory}
        onReset={reset}
        onOpenStudio={() => setStudioOpen(true)}
      />

      <main className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)]">
        {view === 'note' ? (
          <ConceptNote />
        ) : (
          <>
            <h1 className="sr-only">{`KREAM TECH 스타일 아카이브 ${visible.length}`}</h1>
            {subChips ? (
              <div
                data-testid="sub-chip-bar"
                role="tablist"
                aria-label={`${CATEGORY_LABEL[category as Exclude<CategoryTab, 'all'>]} 하위 하드웨어`}
                className="no-scrollbar flex items-center gap-2 overflow-x-auto py-4"
              >
                {([{ id: 'all' as const, label: '전체' }, ...subChips]).map((chip) => {
                  const active = subTag === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSubTag(chip.id)}
                      className={`h-8 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[12.5px] tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-150 [transition-timing-function:var(--ease-tactile-out)] active:scale-[0.975] ${
                        active
                          ? 'bg-[#F4F4F5] font-semibold text-[#09090B]'
                          : 'border border-white/[0.08] bg-white/[0.03] font-medium text-[#A1A1AA] hover:border-white/[0.16] hover:text-white'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-6" aria-hidden />
            )}
            <SetupWall
              setups={list}
              onOpen={setOpenId}
              emptyText="조건에 맞는 셋업이 없습니다."
              emptyAction={{ label: '필터 초기화', onClick: reset }}
            />
          </>
        )}
      </main>

      <footer className="mx-auto mt-16 max-w-[var(--content-max)] border-t border-line px-[var(--gutter)] py-8 text-[12px] leading-5 text-ink-muted">
        <p>KREAM과 제휴되지 않은 개인 포트폴리오 · 사진 Unsplash · Flickr CC · Wikimedia · 가격은 추정치</p>
      </footer>

      {openSetup && (
        <SetupDetailModal
          setup={openSetup}
          onClose={() => setOpenId(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
      {studioOpen && (
        <MyDeskStudioModal
          onClose={() => setStudioOpen(false)}
          onRegistered={onRegistered}
          onCleared={() => setMyDesk(null)}
        />
      )}
    </div>
  );
}
