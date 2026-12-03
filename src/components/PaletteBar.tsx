'use client';

import { useState } from 'react';

export default function PaletteBar({ colors }: { colors: string[] }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopied(hex);
      setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1200);
    } catch {
      setCopied(null);
    }
  };
  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-bold text-ink">공간 5색 팔레트</h3>
        <span className="text-[11px] text-ink-meta" aria-live="polite">{copied ? `${copied} 복사됨` : '클릭해 HEX 복사'}</span>
      </div>
      <div className="mt-2 flex h-11 overflow-hidden rounded-[8px] ring-1 ring-line" data-testid="palette-bar">
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => copy(c)}
            className="group/sw relative flex-1 outline-offset-[-2px] hover:shadow-[inset_0_0_0_2px_rgba(255,255,255,0.55)]"
            style={{ background: c }}
            aria-label={`${c} 복사`}
          >
            <span className="tnum absolute inset-x-0 bottom-1 mx-auto w-fit rounded-[3px] bg-black/70 px-1 text-[10px] font-semibold text-white opacity-0 transition-opacity duration-150 group-hover/sw:opacity-100 group-focus-visible/sw:opacity-100">
              {c}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
