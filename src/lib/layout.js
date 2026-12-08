// Evenly spaced node positions on two concentric rings, centered at (0, 0).
// Ring 0 holds up to RING0_MAX nodes; overflow goes to ring 1, offset by half a step.
const RING0_MAX = 4;

function ringPoints(n, r, ring, offset) {
  const step = (Math.PI * 2) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + offset * step + i * step;
    return { x: r * Math.cos(a), y: r * Math.sin(a), ring };
  });
}

export function layoutNodes(count, { radius: [inner, outer] }) {
  if (count <= 0) return [];
  const n0 = Math.min(count, RING0_MAX);
  return [
    ...ringPoints(n0, inner, 0, 0),
    ...(count > n0 ? ringPoints(count - n0, outer, 1, 0.5) : [])
  ];
}
