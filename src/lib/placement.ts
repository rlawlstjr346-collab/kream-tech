// IKEA shoppable-image tag placement (LIVE: .pxmf__shoppable-image__tag--top-left etc.).
// The tag sits ABOVE the hotspot, left edge aligned to the hotspot, 8px gap; it flips vertically
// (below) and horizontally (right-aligned) whenever the viewport edge would clip it.
// Viewport coordinates only, so the tag can be portalled to <body> and never gets cut by overflow.

export interface Rect { left: number; top: number; width: number; height: number }
export type VSide = 'top' | 'bottom';
export type HAlign = 'left' | 'right';
export interface Placement { v: VSide; h: HAlign; left: number; top: number }

export const TAG_W = 268;
export const GAP = 10; // pin ↔ capsule distance (covered by transparent hover bridge)
export const MARGIN = 10; // minimum distance to the viewport edge

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

export function placeTag(dot: Rect, tag: { width: number; height: number }, vw: number, vh: number): Placement {
  const v: VSide = dot.top - GAP - tag.height >= MARGIN || dot.top - MARGIN >= vh - (dot.top + dot.height) - MARGIN ? 'top' : 'bottom';
  const h: HAlign = dot.left + tag.width <= vw - MARGIN ? 'left' : 'right';
  const rawLeft = h === 'left' ? dot.left : dot.left + dot.width - tag.width;
  const rawTop = v === 'top' ? dot.top - GAP - tag.height : dot.top + dot.height + GAP;
  return {
    v,
    h,
    left: clamp(rawLeft, MARGIN, vw - MARGIN - tag.width),
    top: clamp(rawTop, MARGIN, vh - MARGIN - tag.height),
  };
}

export function isInsideViewport(p: Placement, tag: { width: number; height: number }, vw: number, vh: number): boolean {
  return p.left >= 0 && p.top >= 0 && p.left + tag.width <= vw && p.top + tag.height <= vh;
}
