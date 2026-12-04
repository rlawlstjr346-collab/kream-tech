'use client';

import { useState } from 'react';

// 6px five-colour bar (brief) — HEX tooltip on hover, click copies.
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
    <div className="flex h-[6px] rounded-full" data-testid="palette-bar" role="list" aria-label="공간 컬러 팔레트">
      {colors.map((c, i) => (
        <button
          key={c}
          type="button"
          role="listitem"
          onClick={() => copy(c)}
          aria-label={`${c} 복사`}
          className={`group/sw relative h-full flex-1 outline-offset-2 ${i === 0 ? 'rounded-l-full' : ''} ${i === colors.length - 1 ? 'rounded-r-full' : ''}`}
          style={{ background: c }}
        >
          <span className="tnum pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[6px] bg-[#1C1C1F] px-1.5 py-0.5 text-[11px] font-medium text-ink opacity-0 transition-opacity duration-150 group-hover/sw:opacity-100 group-focus-visible/sw:opacity-100">
            {copied === c ? '복사됨' : c}
          </span>
        </button>
      ))}
    </div>
  );
}
