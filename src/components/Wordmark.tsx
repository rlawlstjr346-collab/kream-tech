// KREAM TECH wordmark — geometric bold oblique set as inline SVG (5:1 box, KREAM logo 120×24 ratio).
export default function Wordmark({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ''}`}>
      <svg viewBox="0 0 150 30" className="h-[22px] w-auto lg:h-[24px]" role="img" aria-label="KREAM TECH">
        <text
          x="0"
          y="24.5"
          fill="#FFFFFF"
          fontFamily='"Pretendard Variable", Pretendard, system-ui, sans-serif'
          fontWeight={900}
          fontSize="27"
          letterSpacing="-0.6"
          transform="skewX(-14)"
          style={{ transformOrigin: '0 30px' }}
        >
          KREAM
        </text>
        <text
          x="104"
          y="24.5"
          fill="#FFFFFF"
          fontFamily='"Pretendard Variable", Pretendard, system-ui, sans-serif'
          fontWeight={500}
          fontSize="15"
          letterSpacing="1.2"
          transform="skewX(-14)"
          style={{ transformOrigin: '0 30px' }}
        >
          TECH
        </text>
      </svg>
      <span className="hidden rounded-[3px] border border-line-hover px-[5px] py-[1px] text-[9.5px] font-semibold tracking-[0.12em] text-ink-meta sm:inline">
        STYLE ARCHIVE
      </span>
    </span>
  );
}
