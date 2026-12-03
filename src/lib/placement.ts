// Collision-free placement for the 260px gear hover card.
// Works purely in viewport coordinates so the card can be portalled to <body>
// (no ancestor overflow can clip it) and always stays fully on screen.

export interface Rect { left: number; top: number; width: number; height: number }
export type Side = 'right' | 'left' | 'bottom' | 'top';
export interface Placement { side: Side; left: number; top: number }

export const CARD_W = 260;
export const GAP = 12; // distance between pin edge and card (bridged by an invisible hover strip)
export const MARGIN = 8; // minimum distance to viewport edge

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), Math.max(min, max));

/**
 * @param pin   viewport rect of the pin dot
 * @param card  measured size of the hover card
 * @param vw/vh viewport size
 * @param xPct  pin x% inside the image — used as the preferred direction (left half → open right)
 */
export function computePlacement(pin: Rect, card: { width: number; height: number }, vw: number, vh: number, xPct = 50): Placement {
  const cx = pin.left + pin.width / 2;
  const cy = pin.top + pin.height / 2;
  const roomRight = vw - (pin.left + pin.width) - GAP - MARGIN;
  const roomLeft = pin.left - GAP - MARGIN;
  const roomBelow = vh - (pin.top + pin.height) - GAP - MARGIN;
  const roomAbove = pin.top - GAP - MARGIN;

  const order: Side[] = xPct > 55 ? ['left', 'right'] : ['right', 'left'];
  for (const side of order) {
    const fits = side === 'right' ? roomRight >= card.width : roomLeft >= card.width;
    if (!fits) continue;
    const left = side === 'right' ? pin.left + pin.width + GAP : pin.left - GAP - card.width;
    const top = clamp(cy - card.height / 2, MARGIN, vh - MARGIN - card.height);
    return { side, left, top };
  }
  // narrow screens: stack vertically, prefer the side with more room
  const side: Side = roomBelow >= card.height || roomBelow >= roomAbove ? 'bottom' : 'top';
  const left = clamp(cx - card.width / 2, MARGIN, vw - MARGIN - card.width);
  const top = side === 'bottom'
    ? clamp(pin.top + pin.height + GAP, MARGIN, vh - MARGIN - card.height)
    : clamp(pin.top - GAP - card.height, MARGIN, vh - MARGIN - card.height);
  return { side, left, top };
}

export function isInsideViewport(p: Placement, card: { width: number; height: number }, vw: number, vh: number): boolean {
  return p.left >= 0 && p.top >= 0 && p.left + card.width <= vw && p.top + card.height <= vh;
}
