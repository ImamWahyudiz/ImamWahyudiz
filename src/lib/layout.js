// Evenly spaced node positions on two concentric rings, centered at (0, 0).
// Ring 0 holds up to RING0_MAX nodes; overflow goes to ring 1, phase-shifted by 45 degrees
// so ring 1 nodes never line up with ring 0 nodes (ring 0 sits on multiples of 90 degrees).
const RING0_MAX = 4;

function ringPoints(n, r, ring, offset, phase = 0) {
  const step = (Math.PI * 2) / n;
  return Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + phase + offset * step + i * step;
    return { x: r * Math.cos(a), y: r * Math.sin(a), ring };
  });
}

export function layoutNodes(count, { radius: [inner, outer] }) {
  if (count <= 0) return [];
  const n0 = Math.min(count, RING0_MAX);
  return [
    ...ringPoints(n0, inner, 0, 0),
    ...(count > n0 ? ringPoints(count - n0, outer, 1, 0, Math.PI / 4) : [])
  ];
}
