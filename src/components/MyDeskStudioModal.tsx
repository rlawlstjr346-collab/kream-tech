'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  GEAR_CATEGORIES,
  STYLE_CATEGORIES,
  type GearCategory,
  type Setup,
  type StyleCategory,
  type SubTag,
} from '@/lib/types';
import { CATEGORY_LABEL, SUB_CHIPS } from '@/lib/filters';
import { buildMyDeskSetup, clampPct, draftToPin, isDraftComplete, toSeedJson, type DraftPin } from '@/lib/myDesk';
import { clearMyDesk, loadMyDesk, MAX_DETAILS, saveMyDesk, type MyDeskRecord } from '@/lib/myDeskStore';
import { extractPalette } from '@/lib/palette';
import { pad2 } from '@/lib/format';
import { IconClose, IconCopy, IconTrash, IconUpload } from './icons';

interface Props {
  onClose: () => void;
  onRegistered: (rec: MyDeskRecord) => void;
  onCleared: () => void;
}

interface Photo { blob: Blob; url: string; width: number; height: number; fileName: string }
interface Detail { blob: Blob; url: string; fileName: string; caption: string; linkedGearId?: string }

const emptyDraft = (x: number, y: number, n: number): DraftPin => ({
  id: `my-pin-${Date.now().toString(36)}-${n}`,
  x, y, brand: '', modelName: '', category: '키보드', catalogType: 'kream_tech', estimatedPriceKrw: 0, kreamKeyword: '',
});

const inputCls = 'h-9 w-full rounded-[8px] border border-line bg-surface-2 px-2.5 text-[13px] text-ink placeholder:text-ink-meta focus:border-line-hover focus:outline-none';

export default function MyDeskStudioModal({ onClose, onRegistered, onCleared }: Props) {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [title, setTitle] = useState('MY SETUP');
  const [categories, setCategories] = useState<StyleCategory[]>(['desk']);
  const [subTags, setSubTags] = useState<SubTag[]>([]);
  const [pins, setPins] = useState<DraftPin[]>([]);
  const [details, setDetails] = useState<Detail[]>([]);
  const detailUrls = useRef<string[]>([]);
  const detailRef = useRef<HTMLInputElement>(null);
  const [sel, setSel] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState<string>('');
  const stageRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dragging = useRef<{ id: string; moved: boolean } | null>(null);

  // restore previous draft from IndexedDB
  useEffect(() => {
    let url: string | null = null;
    loadMyDesk().then((rec) => {
      if (!rec) return;
      url = URL.createObjectURL(rec.blob);
      setPhoto({ blob: rec.blob, url, width: rec.width, height: rec.height, fileName: rec.fileName });
      setTitle(rec.title);
      if (rec.categories?.length) setCategories(rec.categories);
      if (rec.subTags?.length) setSubTags(rec.subTags);
      setPins(rec.pins.map((p) => ({
        id: p.id,
        x: p.x ?? 50,
        y: p.y ?? 50,
        brand: p.brand,
        modelName: p.modelName,
        category: p.category,
        catalogType: p.catalogType,
        estimatedPriceKrw: p.estimatedPriceKrw ?? 0,
        kreamKeyword: p.kreamKeyword ?? '',
      })));
      setDetails((rec.details ?? []).map((d) => {
        const u = URL.createObjectURL(d.blob);
        detailUrls.current.push(u);
        return { blob: d.blob, url: u, fileName: d.fileName, caption: d.caption, linkedGearId: d.linkedGearId };
      }));
    });
    return () => { if (url) URL.revokeObjectURL(url); };
  }, []);
  // detail object URLs live as long as the studio is open
  useEffect(() => () => detailUrls.current.forEach(URL.revokeObjectURL), []);

  const toggleCategory = (cat: StyleCategory) => {
    setCategories((prev) => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev; // keep at least one category
        const next = prev.filter((c) => c !== cat);
        const allowed = new Set(next.flatMap((c) => SUB_CHIPS[c].map((s) => s.id)));
        setSubTags((tags) => tags.filter((t) => allowed.has(t)));
        return next;
      }
      return [...prev, cat];
    });
  };

  const toggleSubTag = (tag: SubTag) => {
    setSubTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const addDetails = (files: FileList | null) => {
    const imgs = [...(files ?? [])].filter((f) => f.type.startsWith('image/'));
    const room = MAX_DETAILS - details.length;
    if (!imgs.length) return;
    if (imgs.length > room) setStatus(`상세 컷은 최대 ${MAX_DETAILS}장까지 등록할 수 있습니다.`);
    const next = imgs.slice(0, Math.max(0, room)).map((f) => {
      const u = URL.createObjectURL(f);
      detailUrls.current.push(u);
      return { blob: f as Blob, url: u, fileName: f.name, caption: '' };
    });
    setDetails((ds) => [...ds, ...next]);
  };
  const updateDetail = (i: number, patch: Partial<Detail>) => setDetails((ds) => ds.map((d, k) => (k === i ? { ...d, ...patch } : d)));
  const removeDetail = (i: number) => setDetails((ds) => ds.filter((_, k) => k !== i));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  const acceptFile = useCallback((file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) { setStatus('이미지 파일만 등록할 수 있습니다.'); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setPhoto((old) => { if (old) URL.revokeObjectURL(old.url); return { blob: file, url, width: img.naturalWidth, height: img.naturalHeight, fileName: file.name }; });
      setPins([]);
      setSel(null);
      setStatus(`${img.naturalWidth}×${img.naturalHeight} 원본을 불러왔습니다. 사진 위 장비를 클릭해 핀을 꽂으세요.`);
    };
    img.onerror = () => setStatus('이미지를 읽지 못했습니다.');
    img.src = url;
  }, []);

  const pctFromEvent = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: clampPct(((clientX - r.left) / r.width) * 100), y: clampPct(((clientY - r.top) / r.height) * 100) };
  };

  const onStageClick = (e: React.MouseEvent) => {
    if (!photo || dragging.current?.moved) return;
    if ((e.target as HTMLElement).closest('[data-pin-handle]')) return;
    if (pins.length >= 12) { setStatus('핀은 최대 12개까지 꽂을 수 있습니다.'); return; }
    const { x, y } = pctFromEvent(e.clientX, e.clientY);
    const d = emptyDraft(x, y, pins.length + 1);
    setPins((ps) => [...ps, d]);
    setSel(d.id);
  };

  const onPinPointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragging.current = { id, moved: false };
    setSel(id);
  };
  const onPinPointerMove = (e: React.PointerEvent) => {
    const dr = dragging.current;
    if (!dr) return;
    dr.moved = true;
    const { x, y } = pctFromEvent(e.clientX, e.clientY);
    setPins((ps) => ps.map((p) => (p.id === dr.id ? { ...p, x, y } : p)));
  };
  const onPinPointerUp = () => { setTimeout(() => { dragging.current = null; }, 0); };

  const update = (id: string, patch: Partial<DraftPin>) => setPins((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const remove = (id: string) => { setPins((ps) => ps.filter((p) => p.id !== id)); setSel(null); };

  const complete = pins.filter(isDraftComplete);
  const canRegister = !!photo && complete.length > 0;

  const makeSetup = useCallback(async (): Promise<Setup | null> => {
    if (!photo) return null;
    const img = new Image();
    img.src = photo.url;
    await img.decode();
    const palette = extractPalette(img);
    return buildMyDeskSetup({
      title,
      src: photo.url,
      width: photo.width,
      height: photo.height,
      palette,
      categories,
      subTags,
      pins: complete.map(draftToPin),
      detailImages: details.map((d) => ({ url: d.url, caption: d.caption || undefined, linkedGearId: d.linkedGearId })),
    });
  }, [photo, title, categories, subTags, complete, details]);

  const register = async () => {
    if (!photo || !canRegister) return;
    const pinIds = new Set(complete.map((p) => p.id));
    const rec: MyDeskRecord = {
      blob: photo.blob,
      fileName: photo.fileName,
      width: photo.width,
      height: photo.height,
      title,
      categories,
      subTags,
      pins: complete.map(draftToPin),
      details: details.map((d) => ({
        blob: d.blob,
        fileName: d.fileName,
        caption: d.caption.trim(),
        ...(d.linkedGearId && pinIds.has(d.linkedGearId) ? { linkedGearId: d.linkedGearId } : {}),
      })),
      updatedAt: new Date().toISOString(),
    };
    await saveMyDesk(rec);
    onRegistered(rec);
  };

  const copySeed = async () => {
    const setup = await makeSetup();
    if (!setup || !photo) return;
    try {
      await navigator.clipboard.writeText(toSeedJson(setup, photo.fileName));
      setStatus('시드용 JSON을 클립보드에 복사했습니다.');
    } catch {
      setStatus('클립보드 접근이 차단되었습니다.');
    }
  };

  const reset = async () => {
    await clearMyDesk();
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(null);
    setPins([]);
    setDetails([]);
    setCategories(['desk']);
    setSubTags([]);
    setSel(null);
    setStatus('저장된 내 셋업을 삭제했습니다. 대표 시드 #001이 다시 표시됩니다.');
    onCleared();
  };

  const selected = pins.find((p) => p.id === sel) ?? null;
  const ratio = photo ? photo.width / photo.height : 16 / 10;
  const availableSubChips = categories.flatMap((c) => SUB_CHIPS[c]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="내 셋업 등록">
      <div className="kt-backdrop absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div data-testid="studio-modal" className="kt-sheet relative flex h-dvh w-full flex-col overflow-y-auto bg-surface lg:h-[min(90vh,900px)] lg:w-[min(94vw,1440px)] lg:flex-row lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-line">
        {/* stage */}
        <div
          className={`relative flex h-[48vh] shrink-0 items-center justify-center bg-black lg:h-auto lg:w-[68%] ${dragOver ? 'outline-2 -outline-offset-8 outline-dashed outline-white/60' : ''}`}
          style={{ containerType: 'size' }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); acceptFile(e.dataTransfer.files?.[0]); }}
        >
          {photo ? (
            <div ref={stageRef} onClick={onStageClick} className="relative cursor-crosshair select-none" style={{ width: `min(100cqw, calc(100cqh * ${ratio}))`, aspectRatio: `${photo.width} / ${photo.height}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="내 셋업 사진" className="pointer-events-none size-full object-contain" draggable={false} />
              {pins.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  data-pin-handle
                  onPointerDown={(e) => onPinPointerDown(e, p.id)}
                  onPointerMove={onPinPointerMove}
                  onPointerUp={onPinPointerUp}
                  aria-label={`핀 ${pad2(i + 1)} 선택`}
                  className={`tnum absolute grid size-[26px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full text-[11px] font-extrabold active:cursor-grabbing ${sel === p.id ? 'bg-white text-[#09090B] shadow-[0_0_0_5px_rgba(255,255,255,0.3)]' : isDraftComplete(p) ? 'bg-[rgba(9,9,11,0.8)] text-white shadow-[0_0_0_1.5px_#fff]' : 'bg-[rgba(9,9,11,0.8)] text-walnut shadow-[0_0_0_1.5px_#D99B52]'}`}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                >
                  {pad2(i + 1)}
                </button>
              ))}
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} className="flex flex-col items-center gap-3 rounded-[12px] border border-dashed border-white/25 px-10 py-12 text-center transition-colors hover:border-white/50">
              <span className="grid size-12 place-items-center rounded-full bg-white text-[#09090B]"><IconUpload size={20} /></span>
              <span className="text-[16px] font-bold text-ink-strong">테크 셋업 사진을 끌어다 놓거나 선택하세요</span>
              <span className="text-[12.5px] text-ink-meta">4K 원본 그대로 이 브라우저의 IndexedDB에 저장됩니다 · 새로고침 후에도 유지</span>
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => acceptFile(e.target.files?.[0])} />
          {photo && (
            <div className="absolute bottom-3 left-3 flex gap-1.5">
              <button type="button" onClick={() => fileRef.current?.click()} className="h-8 rounded-full bg-black/70 px-3 text-[12px] font-semibold text-white">사진 교체</button>
              <span className="tnum flex h-8 items-center rounded-full bg-black/70 px-3 text-[12px] text-white">{photo.width}×{photo.height}</span>
            </div>
          )}
        </div>

        {/* form */}
        <aside className="scroll-thin flex min-h-0 flex-1 flex-col lg:w-[32%] lg:overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface/95 px-5 py-3 backdrop-blur-md">
            <span className="text-[13px] font-medium text-ink-meta">내 셋업 등록</span>
            <button type="button" onClick={onClose} aria-label="닫기 (ESC)" className="grid size-8 place-items-center rounded-full text-ink hover:bg-white/10"><IconClose size={18} /></button>
          </div>
          <div className="flex flex-1 flex-col gap-4 px-5 pb-4 pt-4">
            <div>
              <h2 className="text-[clamp(20px,1.5vw,26px)] font-bold tracking-[-0.4px] text-ink-strong">셋업 핀 태깅</h2>
              <p className="mt-1 text-[13px] leading-5 text-ink-meta">사진 위 장비를 클릭하면 (x%, y%) 핀이 꽂히고, 드래그로 위치를 미세 조정할 수 있습니다.</p>
            </div>
            <label className="block">
              <span className="text-[12px] font-semibold text-ink-meta">셋업 제목</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={`${inputCls} mt-1`} maxLength={40} />
            </label>

            {/* 4대 카테고리 선택 (복수 선택 가능) */}
            <div data-testid="studio-categories">
              <span className="text-[12px] font-semibold text-ink-meta">스타일 카테고리 (복수 선택 가능)</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {STYLE_CATEGORIES.map((c) => {
                  const active = categories.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleCategory(c)}
                      className={`h-8 rounded-[8px] text-[12.5px] font-semibold transition-colors ${
                        active ? 'bg-white text-[#09090B]' : 'border border-line text-chip-ink hover:border-line-hover'
                      }`}
                    >
                      {CATEGORY_LABEL[c]}
                    </button>
                  );
                })}
              </div>
              {availableSubChips.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {availableSubChips.map((chip) => {
                    const active = subTags.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleSubTag(chip.id)}
                        className={`h-7 rounded-full px-2.5 text-[11.5px] font-medium transition-colors ${
                          active
                            ? 'bg-white/90 text-[#09090B]'
                            : 'border border-line bg-surface-2 text-ink-meta hover:text-ink'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <p className="text-[12px] font-semibold text-ink-meta">핀 <span className="tnum">{pins.length}</span>개 · 입력 완료 <span className="tnum">{complete.length}</span>개</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {pins.map((p, i) => (
                  <button key={p.id} type="button" onClick={() => setSel(p.id)} className={`tnum h-[30px] rounded-[30px] px-3 text-[12.5px] ${sel === p.id ? 'bg-white font-bold text-[#09090B]' : 'bg-surface-2 text-chip-ink'}`}>
                    {pad2(i + 1)} {p.brand || '입력 필요'}
                  </button>
                ))}
                {!pins.length && <span className="text-[12.5px] text-ink-meta">{photo ? '사진 위를 클릭해 첫 핀을 꽂으세요.' : '먼저 사진을 등록하세요.'}</span>}
              </div>
            </div>

            {selected && (
              <fieldset className="kt-pop grid grid-cols-2 gap-2.5 rounded-[10px] border border-line p-3" data-testid="pin-form">
                <legend className="tnum px-1 text-[12px] font-bold text-ink">핀 {pad2(pins.indexOf(selected) + 1)} · ({selected.x}%, {selected.y}%)</legend>
                <label className="col-span-1"><span className="text-[11.5px] text-ink-meta">브랜드</span>
                  <input className={`${inputCls} mt-1`} value={selected.brand} placeholder="HHKB" onChange={(e) => update(selected.id, { brand: e.target.value })} />
                </label>
                <label className="col-span-1"><span className="text-[11.5px] text-ink-meta">카테고리</span>
                  <select className={`${inputCls} mt-1`} value={selected.category} onChange={(e) => update(selected.id, { category: e.target.value as GearCategory })}>
                    {GEAR_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="col-span-2"><span className="text-[11.5px] text-ink-meta">모델명</span>
                  <input className={`${inputCls} mt-1`} value={selected.modelName} placeholder="Professional HYBRID Type-S" onChange={(e) => update(selected.id, { modelName: e.target.value })} />
                </label>
                <div className="col-span-2">
                  <span className="text-[11.5px] text-ink-meta">연결 방식</span>
                  <div className="mt-1 grid grid-cols-2 gap-1.5">
                    {([['kream_tech', 'KREAM 등록 기기'], ['brand_expansion', '호버 정보 핀']] as const).map(([v, l]) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={selected.catalogType === v}
                        onClick={() => update(selected.id, { catalogType: v })}
                        className={`h-9 rounded-[8px] text-[12.5px] font-semibold ${
                          selected.catalogType === v ? 'bg-white text-[#09090B]' : 'border border-line text-chip-ink'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                {selected.catalogType === 'kream_tech' && (
                  <>
                    <label><span className="text-[11.5px] text-ink-meta">예상 가격 (원)</span>
                      <input className={`${inputCls} tnum mt-1`} type="number" min={0} step={1000} value={selected.estimatedPriceKrw || ''} placeholder="399000" onChange={(e) => update(selected.id, { estimatedPriceKrw: Number(e.target.value) })} />
                    </label>
                    <label><span className="text-[11.5px] text-ink-meta">KREAM 검색어</span>
                      <input className={`${inputCls} mt-1`} value={selected.kreamKeyword} placeholder={`${selected.brand} ${selected.modelName}`.trim() || 'HHKB'} onChange={(e) => update(selected.id, { kreamKeyword: e.target.value })} />
                    </label>
                  </>
                )}
                <button type="button" onClick={() => remove(selected.id)} className="col-span-2 mt-1 inline-flex h-8 items-center justify-center gap-1 rounded-[8px] border border-line text-[12px] text-ink-meta hover:text-ink">
                  <IconTrash size={14} /> 이 핀 삭제
                </button>
              </fieldset>
            )}

            <div data-testid="detail-uploader">
              <div className="flex items-baseline justify-between">
                <p className="text-[12px] font-semibold text-ink-meta">상세 디테일 컷 <span className="tnum">{details.length}/{MAX_DETAILS}</span></p>
                <span className="text-[11px] text-ink-meta">기기 마크로 · 다른 앵글</span>
              </div>
              <div className="mt-1.5 flex flex-col gap-2">
                {details.map((d, i) => (
                  <div key={d.url} className="flex gap-2.5 rounded-[10px] border border-line p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.url} alt={`상세 컷 ${i + 1}`} className="size-16 shrink-0 rounded-[6px] object-cover" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <input className={`${inputCls} h-8`} value={d.caption} maxLength={40} placeholder="예: HHKB Type-S 각인 마크로" onChange={(e) => updateDetail(i, { caption: e.target.value })} aria-label={`상세 컷 ${i + 1} 설명`} />
                      <div className="flex gap-1.5">
                        <select className={`${inputCls} h-8 flex-1`} value={d.linkedGearId ?? ''} onChange={(e) => updateDetail(i, { linkedGearId: e.target.value || undefined })} aria-label={`상세 컷 ${i + 1} 연결 기기`}>
                          <option value="">연결 기기 없음</option>
                          {complete.map((p) => <option key={p.id} value={p.id}>{pad2(pins.indexOf(p) + 1)} {p.brand} {p.modelName}</option>)}
                        </select>
                        <button type="button" onClick={() => removeDetail(i)} aria-label={`상세 컷 ${i + 1} 삭제`} className="grid size-8 shrink-0 place-items-center rounded-[8px] border border-line text-ink-meta hover:text-ink"><IconTrash size={14} /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {details.length < MAX_DETAILS && (
                  <button type="button" disabled={!photo} onClick={() => detailRef.current?.click()} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-white/25 text-[12.5px] font-semibold text-ink transition-colors hover:border-white/50 disabled:opacity-40">
                    <IconUpload size={14} /> 디테일 컷 추가 (최대 {MAX_DETAILS}장)
                  </button>
                )}
                <input ref={detailRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { addDetails(e.target.files); e.target.value = ''; }} />
              </div>
            </div>

            <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-2 border-t border-line bg-surface/95 px-5 pb-1 pt-3 backdrop-blur-md">
              {status && <p className="text-[12px] text-chip-ink" aria-live="polite">{status}</p>}
              <button type="button" disabled={!canRegister} onClick={register} className="h-11 rounded-[10px] bg-white text-[14px] font-bold text-[#09090B] transition-transform duration-150 active:scale-[0.975] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-ink-meta">
                아카이브 최상단에 등록
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" disabled={!canRegister} onClick={copySeed} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line-hover text-[12.5px] font-semibold text-ink disabled:opacity-40">
                  <IconCopy size={14} /> 시드용 JSON 코드 복사
                </button>
                <button type="button" onClick={reset} className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-line text-[12.5px] text-ink-meta hover:text-ink">
                  <IconTrash size={14} /> 저장본 삭제
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
