const MARGIN = 8;
const OFFSET = 14;

const overlaps = (x, y, w, h, r) => x < r.x + r.w && r.x < x + w && y < r.y + r.h && r.y < y + h;

// Where to put a window of `size` next to `star`: right-above first, then flipped, always inside the
// viewport (8px margin) and clear of `avoid` (the open panel).
export function placeTooltip(star, size, { W, H }, avoid) {
  const { w, h } = size;
  const cands = [
    ['right-above', star.x + OFFSET, star.y - OFFSET - h],
    ['right-below', star.x + OFFSET, star.y + OFFSET],
    ['left-above', star.x - OFFSET - w, star.y - OFFSET - h],
    ['left-below', star.x - OFFSET - w, star.y + OFFSET],
  ];
  const fits = (x, y) =>
    x >= MARGIN && y >= MARGIN && x + w <= W - MARGIN && y + h <= H - MARGIN && !(avoid && overlaps(x, y, w, h, avoid));
  for (const [side, x, y] of cands) if (fits(x, y)) return { x, y, side };

  // Nothing fits cleanly: clamp into the viewport, then slide out of `avoid` sideways.
  const clamp = (x, y) => [Math.min(Math.max(x, MARGIN), W - MARGIN - w), Math.min(Math.max(y, MARGIN), H - MARGIN - h)];
  let [x, y] = clamp(cands[0][1], cands[0][2]);
  if (avoid && overlaps(x, y, w, h, avoid)) {
    const left = avoid.x - w - MARGIN;
    const right = avoid.x + avoid.w + MARGIN;
    [x, y] = clamp(star.x < avoid.x + avoid.w / 2 && left >= MARGIN ? left : right, y);
    if (overlaps(x, y, w, h, avoid)) {
      y = avoid.y - h - MARGIN >= MARGIN ? avoid.y - h - MARGIN : avoid.y + avoid.h + MARGIN;
      y = Math.min(Math.max(y, MARGIN), H - MARGIN - h); // last resort: stay on screen even if it overlaps
    }
  }
  return { x, y, side: 'clamped' };
}
