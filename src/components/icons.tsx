// Precision inline SVG icons (1.6px stroke, currentColor)
import type { GearCategory } from '@/lib/types';

type P = { className?: string; size?: number };
const base = (size = 16) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true });

export const IconSearch = ({ className, size }: P) => (<svg {...base(size)} className={className}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>);
export const IconPlus = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M12 5v14M5 12h14" /></svg>);
export const IconClose = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconChevronLeft = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="m15 5-7 7 7 7" /></svg>);
export const IconChevronRight = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="m9 5 7 7-7 7" /></svg>);
export const IconArrowUpRight = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M7 17 17 7M8 7h9v9" /></svg>);
export const IconBookmark = ({ className, size, filled }: P & { filled?: boolean }) => (<svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}><path d="M6 4h12v16l-6-4-6 4z" /></svg>);
export const IconDownload = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" /></svg>);
export const IconPlay = ({ className, size }: P) => (<svg {...base(size)} className={className} fill="currentColor" stroke="none"><path d="M8 5.5v13l10.5-6.5z" /></svg>);
export const IconNote = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>);
export const IconUpload = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M12 16V5m0 0L7.5 9.5M12 5l4.5 4.5M5 19h14" /></svg>);
export const IconCopy = ({ className, size }: P) => (<svg {...base(size)} className={className}><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>);
export const IconTrash = ({ className, size }: P) => (<svg {...base(size)} className={className}><path d="M5 7h14M10 7V5h4v2m-7 0 1 12h8l1-12" /></svg>);

export function CategoryIcon({ category, className, size = 22 }: P & { category: GearCategory }) {
  const b = base(size);
  switch (category) {
    case '키보드':
      return (<svg {...b} className={className}><rect x="2.5" y="7" width="19" height="10" rx="1.8" /><path d="M6 10.5h.01M9 10.5h.01M12 10.5h.01M15 10.5h.01M18 10.5h.01M7.5 13.8h9" /></svg>);
    case '모니터':
      return (<svg {...b} className={className}><rect x="3" y="4" width="18" height="12" rx="1.5" /><path d="M9 20h6M12 16v4" /></svg>);
    case '맥·PC':
      return (<svg {...b} className={className}><rect x="4" y="5" width="16" height="10" rx="1.5" /><path d="M2.5 18.5h19" /></svg>);
    case '오디오':
      return (<svg {...b} className={className}><rect x="6" y="3" width="12" height="18" rx="2.5" /><circle cx="12" cy="14.5" r="3.2" /><circle cx="12" cy="7.3" r="1.3" /></svg>);
    case '악기·신디':
      return (<svg {...b} className={className}><rect x="2.5" y="6" width="19" height="12" rx="1.5" /><path d="M7 6v7M12 6v7M17 6v7M2.5 13h19" /></svg>);
    case '게이밍':
      return (<svg {...b} className={className}><path d="M7.5 8h9a4.5 4.5 0 0 1 4.3 5.8l-.9 3a2 2 0 0 1-3.3.8L14.5 15h-5l-2.1 2.6a2 2 0 0 1-3.3-.8l-.9-3A4.5 4.5 0 0 1 7.5 8z" /><path d="M8 10.5v3M6.5 12h3M16 11.5h.01M17.5 13h.01" /></svg>);
    case '피규어·토이':
      return (<svg {...b} className={className}><circle cx="12" cy="6.5" r="3" /><path d="M8 21v-5.5a4 4 0 0 1 8 0V21M6 21h12" /></svg>);
    case '조명':
      return (<svg {...b} className={className}><path d="M4 6h16l-1.5 3h-13zM12 9v11M8.5 20h7" /></svg>);
    case '데스크·선반':
      return (<svg {...b} className={className}><path d="M3 8h18M3 15h18M6 8v11M18 8v11" /></svg>);
    case '체어':
      return (<svg {...b} className={className}><path d="M7 4h10v8H7zM6 12h12M12 12v5M8 21l4-4 4 4" /></svg>);
    default:
      return (<svg {...b} className={className}><rect x="3" y="7" width="18" height="12" rx="2" /><circle cx="12" cy="13" r="3.4" /><path d="M8.5 7 10 4.5h4L15.5 7" /></svg>);
  }
}
