'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Setup } from '@/lib/types';
import { filterSetups, moodCounts, MOOD_TABS, type MoodTab } from '@/lib/filters';
import { loadMyDesk, type MyDeskRecord } from '@/lib/myDeskStore';
import { buildMyDeskSetup } from '@/lib/myDesk';
import { extractPalette } from '@/lib/palette';
import Header, { type View } from './Header';
import SetupWall from './SetupWall';
import SetupDetailModal from './SetupDetailModal';
import BrandMapView from './BrandMapView';
import MyDeskStudioModal from './MyDeskStudioModal';

const BOARD_KEY = 'kream-tech:board';

/** IndexedDB record → Setup with object URLs (main photo + detail cuts). Caller revokes `urls`. */
async function hydrateMyDesk(rec: MyDeskRecord): Promise<{ setup: Setup; urls: string[] }> {
  const src = URL.createObjectURL(rec.blob);
  const details = (rec.details ?? []).map((d) => ({ url: URL.createObjectURL(d.blob), caption: d.caption || undefined, linkedGearId: d.linkedGearId }));
  const img = new Image();
  img.src = src;
  let palette: string[] = [];
  try { await img.decode(); palette = extractPalette(img); } catch { /* keep empty */ }
  return {
    setup: buildMyDeskSetup({ title: rec.title, src, width: rec.width, height: rec.height, palette, pins: rec.pins, detailImages: details }),
    urls: [src, ...details.map((d) => d.url)],
  };
}

function readBoard(): string[] {
  try {
    const raw = window.localStorage.getItem(BOARD_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function KreamTechApp({ setups: seedSetups }: { setups: Setup[] }) {
  const params = useSearchParams();
  const initialMood = (MOOD_TABS.find((t) => t.id === params.get('mood'))?.id ?? 'all') as MoodTab;
  const initialView = (['style', 'map', 'board'] as const).find((v) => v === params.get('view')) ?? 'style';

  const [mood, setMood] = useState<MoodTab>(initialMood);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [view, setView] = useState<View>(initialView);
  const [openId, setOpenId] = useState<string | null>(params.get('setup'));
  const [studioOpen, setStudioOpen] = useState(false);
  const [board, setBoard] = useState<string[]>([]);
  const [myDesk, setMyDesk] = useState<{ setup: Setup; urls: string[] } | null>(null);

  // per-viewer conveniences
  useEffect(() => setBoard(readBoard()), []);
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
    if (mood !== 'all') sp.set('mood', mood);
    if (query) sp.set('q', query);
    if (view !== 'style') sp.set('view', view);
    if (openId) sp.set('setup', openId);
    const qs = sp.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, [mood, query, view, openId]);

  const allSetups = useMemo(() => (myDesk ? [myDesk.setup, ...seedSetups.filter((s) => !s.pinned)] : seedSetups), [myDesk, seedSetups]);
  const visible = useMemo(() => filterSetups(allSetups, { mood, query }), [allSetups, mood, query]);
  const counts = useMemo(() => moodCounts(allSetups), [allSetups]);
  const boardSetups = useMemo(() => board.map((id) => allSetups.find((s) => s.id === id)).filter((s): s is Setup => !!s), [board, allSetups]);
  const list = view === 'board' ? boardSetups : visible;

  const openIndex = openId ? list.findIndex((s) => s.id === openId) : -1;
  const openSetup = openIndex >= 0 ? list[openIndex] : openId ? allSetups.find((s) => s.id === openId) ?? null : null;

  const reset = useCallback(() => {
    setMood('all');
    setQuery('');
    setView('style');
    setOpenId(null);
    window.scrollTo({ top: 0 });
  }, []);

  const toggleSave = useCallback((id: string) => {
    setBoard((b) => {
      const next = b.includes(id) ? b.filter((x) => x !== id) : [id, ...b];
      try { window.localStorage.setItem(BOARD_KEY, JSON.stringify(next)); } catch { /* storage blocked */ }
      return next;
    });
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    if (!list.length) return;
    const i = openIndex >= 0 ? openIndex : 0;
    setOpenId(list[(i + dir + list.length) % list.length].id);
  }, [list, openIndex]);

  const onRegistered = useCallback(async (rec: MyDeskRecord) => {
    setMyDesk(await hydrateMyDesk(rec));
    setStudioOpen(false);
    setMood('all');
    setQuery('');
    setView('style');
    window.scrollTo({ top: 0 });
  }, []);

  const gearCount = useMemo(() => visible.reduce((a, s) => a + s.pins.length, 0), [visible]);

  return (
    <div className="min-h-dvh bg-canvas">
      <Header
        view={view}
        onView={(v) => { setView(v); window.scrollTo({ top: 0 }); }}
        boardCount={board.length}
        query={query}
        onQuery={(q) => { setQuery(q); if (view !== 'style') setView('style'); }}
        mood={mood}
        onMood={setMood}
        counts={counts}
        onReset={reset}
        onOpenStudio={() => setStudioOpen(true)}
      />

      <main className="mx-auto max-w-[var(--content-max)] px-[var(--gutter)]">
        {view === 'map' ? (
          <BrandMapView setups={allSetups} />
        ) : (
          <>
            <div className="flex h-12 items-center justify-between text-[13px] text-ink-meta">
              <h1 className="text-[13px] font-normal">
                {view === 'board' ? (
                  <>내 보드 <span className="tnum font-bold text-ink">{boardSetups.length}</span></>
                ) : (
                  <>
                    셋업 <span className="tnum font-bold text-ink">{visible.length}</span>
                    <span className="mx-2 text-white/20">|</span>
                    태그 기기 <span className="tnum font-bold text-ink">{gearCount}</span>
                  </>
                )}
              </h1>
              <span className="hidden sm:inline">사진에 마우스를 올리면 기기 핀이 켜집니다</span>
            </div>
            <SetupWall
              setups={list}
              onOpen={setOpenId}
              emptyText={view === 'board' ? '보드에 저장한 셋업이 없습니다. 상세 화면에서 [보드 저장]을 눌러 모아보세요.' : '조건에 맞는 셋업이 없습니다.'}
              emptyAction={view === 'board' ? { label: 'STYLE 아카이브 보기', onClick: () => setView('style') } : { label: '필터 초기화', onClick: reset }}
            />
          </>
        )}
      </main>

      <footer className="mx-auto mt-10 max-w-[var(--content-max)] border-t border-line px-[var(--gutter)] py-8 text-[12px] leading-5 text-ink-meta">
        <p>KREAM TECH STYLE ARCHIVE — kream.co.kr STYLE 탭 실측 구조 기반 블랙 에디션 포트폴리오. KREAM과 제휴되지 않은 개인 프로젝트입니다.</p>
        <p>사진: Unsplash License(각 상세 화면에 작가 표기). 사진 속 기기와 같은 계열의 KREAM 품목을 연결하며, 예상가는 기기별 가격 기준에 따른 추정치입니다.</p>
      </footer>

      {openSetup && (
        <SetupDetailModal
          setup={openSetup}
          position={{ index: Math.max(0, openIndex), total: list.length || 1 }}
          saved={board.includes(openSetup.id)}
          onToggleSave={toggleSave}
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
