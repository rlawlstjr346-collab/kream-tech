'use client';

import { useEffect, useRef, useState } from 'react';
import { playKey, type SwitchProfile } from '@/lib/keySound';

const KEYS = ['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Space'];

export default function KeyboardSoundBar({ defaultProfile = 'topre', model }: { defaultProfile?: SwitchProfile; model: string }) {
  const [profile, setProfile] = useState<SwitchProfile>(defaultProfile);
  const [live, setLive] = useState(true);
  const [lit, setLit] = useState<string | null>(null);
  const [count, setCount] = useState(0);
  const litTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const profileRef = useRef(profile);
  profileRef.current = profile;

  const strike = (label: string, seed: number) => {
    playKey(profileRef.current, seed, label === 'Space');
    setLit(label);
    setCount((c) => c + 1);
    if (litTimer.current) clearTimeout(litTimer.current);
    litTimer.current = setTimeout(() => setLit(null), 90);
  };

  // physical keyboard → sound, synthesised in the same keydown frame
  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.key === 'Escape' || e.key.startsWith('Arrow') || e.key === 'Tab') return;
      if (e.key === ' ') e.preventDefault();
      const label = e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
      strike(label, e.keyCode || label.charCodeAt(0));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live]);

  return (
    <div className="mt-2.5 rounded-[10px] border border-line bg-[#0E0F12] p-2.5" data-testid="keyboard-sound-bar">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold tracking-[0.06em] text-ink-meta">타건음 체험</span>
        <div className="flex rounded-full bg-surface-2 p-0.5" role="radiogroup" aria-label="스위치 프로파일">
          {([['topre', '토프레 (보글/Thock)'], ['linear', '기계식 리니어']] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={profile === id}
              onClick={() => { setProfile(id); playKey(id, 5); }}
              className={`h-6 rounded-full px-2.5 text-[11.5px] font-semibold transition-colors duration-150 ${profile === id ? 'bg-white text-[#09090B]' : 'text-chip-ink hover:text-ink'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-[11px] text-ink-meta">
          <input type="checkbox" checked={live} onChange={(e) => setLive(e.target.checked)} className="accent-white" />
          내 키보드로 치기
        </label>
      </div>
      <div className="mt-2 flex gap-1">
        {KEYS.map((k, i) => (
          <button
            key={k}
            type="button"
            onPointerDown={() => strike(k, i * 7 + 3)}
            aria-label={`${model} ${k} 키 타건`}
            className={`h-8 rounded-[6px] border text-[11px] font-semibold transition-[transform,background-color,border-color] duration-75 ${k === 'Space' ? 'flex-[2.4]' : 'flex-1'} ${lit === k ? 'translate-y-[1px] border-white bg-white text-[#09090B]' : 'border-line-hover bg-surface-2 text-ink'}`}
          >
            {k === 'Space' ? '' : k}
          </button>
        ))}
      </div>
      <p className="tnum mt-1.5 text-[10.5px] text-ink-meta">Web Audio 실시간 합성 · 타건 {count}회 · {model}</p>
    </div>
  );
}
