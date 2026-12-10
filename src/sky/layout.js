import { SHAPES } from './shapes.js';

const PAD = 24; // box padding around the outermost stars
const GAP = 6; // min gap between text and stars/other text
const MARGIN = 12; // min gap to the viewport edge
// Text metrics (JetBrains Mono): 12px label advance 7.2 + 0.22em tracking; 11px sub advance 6.6 + 0.06em tracking.
const LABEL_CH = 7.2 + 0.22 * 12;
const SUB_CH = 6.6 + 0.06 * 11;
const ROW_EXTRA = PAD + 50; // per row: top padding + gap under the stars (18) + label/subtitle block (32)

const textW = (c) => ({ l: c.name.length * LABEL_CH, s: c.subText.length * SUB_CH });
const overlap = (a, b, gap = 0) =>
  a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

function bounds(stars) {
  const xs = stars.map((s) => s.x), ys = stars.map((s) => s.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x: x0 - PAD, y: y0 - PAD, w: x1 - x0 + 2 * PAD, h: y1 - y0 + 2 * PAD };
}

const shapeSize = (shape) => {
  const b = bounds(shape.stars.map(([x, y]) => ({ x, y })));
  return { w: b.w - 2 * PAD, h: b.h - 2 * PAD };
};

function portraitRows() {
  const sorted = [...SHAPES].sort((a, b) => a.portrait[1] - b.portrait[1]);
  const rows = [];
  for (const s of sorted) {
    const last = rows[rows.length - 1];
    if (last && s.portrait[1] - last[last.length - 1].portrait[1] < 150) last.push(s);
    else rows.push([s]);
  }
  return rows.map((r) => r.sort((a, b) => a.portrait[0] - b.portrait[0]));
}

// Largest scale at which every row fits the width and the stack fits cleanly between top margin and bottom chevron.
function packPortrait(W, H, subs) {
  const rows = portraitRows();
  const top = 28, bottom = H - 56, minGap = 18;
  const slotW = (shape, k) => {
    const t = textW({ name: shape.name, subText: subs[shape.id] ?? shape.sub });
    return Math.max(shapeSize(shape).w * k + 2 * PAD, t.l, t.s);
  };
  let k = 1.0;
  for (; k > 0.1; k -= 0.005) {
    const widthOk = rows.every((r) => r.reduce((a, s) => a + slotW(s, k), 0) + 12 * (r.length - 1) <= W - 2 * MARGIN);
    const heights = rows.map((r) => Math.max(...r.map((s) => shapeSize(s).h)) * k + ROW_EXTRA);
    const heightOk = heights.reduce((a, b) => a + b, 0) + minGap * (rows.length - 1) <= bottom - top;
    if (widthOk && heightOk) break;
  }
  const heights = rows.map((r) => Math.max(...r.map((s) => shapeSize(s).h)) * k + ROW_EXTRA);
  const free = bottom - top - heights.reduce((a, b) => a + b, 0);
  const gap = Math.min(free / (rows.length - 1), 90);
  let y = top + (free - gap * (rows.length - 1)) / 2;
  const centers = {};
  rows.forEach((r, ri) => {
    const rowH = heights[ri] - ROW_EXTRA; // tallest shape in the row
    const slots = r.map((s) => slotW(s, k));
    const spare = W - slots.reduce((a, b) => a + b, 0);
    const g = spare / (r.length + 1);
    let x = g;
    r.forEach((s, i) => {
      centers[s.id] = { x: x + slots[i] / 2, y: y + PAD + rowH / 2 };
      x += slots[i] + g;
    });
    y += heights[ri] + gap;
  });
  return { k, centers };
}

export function layoutSky(W, H, subs = {}) {
  const portrait = W < 720 || W / H <= 0.9;
  let k, place, sz;
  if (portrait) {
    const p = packPortrait(W, H, subs);
    k = p.k;
    sz = 0.85;
    place = (shape, [x, y]) => {
      const b = shapeSize(shape);
      const c = p.centers[shape.id];
      const x0 = Math.min(...shape.stars.map((s) => s[0])), y0 = Math.min(...shape.stars.map((s) => s[1]));
      return [c.x - (b.w * k) / 2 + (x - x0) * k, c.y - (b.h * k) / 2 + (y - y0) * k];
    };
  } else {
    k = Math.min(W / 1600, (H - 80) / 1000);
    sz = Math.max(0.8, k * 1.3);
    const ox = (W - 1600 * k) / 2, oy = 40 + (H - 80 - 1000 * k) / 2;
    place = (shape, [x, y]) => [ox + x * k, oy + y * k];
  }

  const cs = SHAPES.map((shape) => {
    const stars = shape.stars.map((s) => {
      const [x, y] = place(shape, s);
      return { x, y, r: s[2] * sz };
    });
    return {
      id: shape.id, name: shape.name, key: shape.key, subText: subs[shape.id] ?? shape.sub,
      stars, lines: shape.lines, box: bounds(stars),
    };
  });

  // Labels: below the box, or above it when there is no room; fall back to side-shifted spots.
  const taken = [];
  const allStars = cs.flatMap((c) => c.stars.map((s) => ({ x: s.x - s.r, y: s.y - s.r, w: 2 * s.r, h: 2 * s.r })));
  for (const c of cs) {
    const t = textW(c), bw = Math.max(t.l, t.s);
    const cx0 = c.box.x + c.box.w / 2;
    const xs = [cx0, c.box.x + bw / 2, c.box.x + c.box.w - bw / 2];
    const cands = [];
    for (const dir of ['below', 'above']) for (const cx of xs) cands.push({ dir, cx });
    const build = ({ dir, cx }) => {
      const cl = Math.min(Math.max(cx, MARGIN + bw / 2), W - MARGIN - bw / 2);
      const base = dir === 'below' ? c.box.y + c.box.h - 6 + 11 : c.box.y + 6 - 21; // label baseline
      return { x: cl, y: base };
    };
    const rects = (p) => [
      { x: p.x - t.l / 2, y: p.y - 11, w: t.l, h: 14 },
      { x: p.x - t.s / 2, y: p.y + 8, w: t.s, h: 13 },
    ];
    const inView = (r) => r.x >= MARGIN && r.y >= MARGIN && r.x + r.w <= W - MARGIN && r.y + r.h <= H - MARGIN;
    const hard = (p) => rects(p).every((r) => inView(r) && !allStars.some((s) => overlap(r, s, GAP)) && !taken.some((o) => overlap(r, o, GAP)));
    const soft = (p) => rects(p).every((r) => !cs.some((o) => o !== c && overlap(r, o.box)));
    const ps = cands.map(build);
    const pick = ps.find((p) => hard(p) && soft(p)) ?? ps.find(hard) ?? ps[0];
    const [lr, sr] = rects(pick);
    taken.push(lr, sr);
    c.label = { x: pick.x, y: pick.y, anchor: 'middle' };
    c.sub = { x: pick.x, y: pick.y + 18 };
  }
  return { portrait, k, constellations: cs };
}

// Approximate text boxes (label + subtitle per constellation), centered on the label anchor.
export function labelBoxes(layout) {
  return layout.constellations.flatMap((c) => {
    const t = textW(c);
    return [
      { id: c.id, kind: 'label', x: c.label.x - t.l / 2, y: c.label.y - 11, w: t.l, h: 14 },
      { id: c.id, kind: 'sub', x: c.sub.x - t.s / 2, y: c.sub.y - 10, w: t.s, h: 13 },
    ];
  });
}

// Translate+scale that fits `box` (screen px) into the visible area. Apply as translate(tx,ty) scale(s), origin 0 0.
export function zoomTransform(box, W, H, { portrait, panelOpen }) {
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  let tx, ty, fw, fh;
  if (portrait) {
    if (panelOpen) [tx, ty, fw, fh] = [W / 2, 0.19 * H, 0.8 * W, 0.3 * H];
    else [tx, ty, fw, fh] = [W / 2, H / 2, 0.85 * W, 0.6 * H];
  } else if (panelOpen) {
    const area = W - Math.min(560, 0.46 * W);
    [tx, ty, fw, fh] = [area / 2, H / 2, 0.62 * area, 0.62 * H];
  } else {
    [tx, ty, fw, fh] = [W / 2, H / 2, 0.7 * W, 0.7 * H];
  }
  const s = Math.min(fw / box.w, fh / box.h, 2.8);
  return { tx: tx - cx * s, ty: ty - cy * s, s };
}
