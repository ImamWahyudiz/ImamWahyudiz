// Passing cars: three flat silhouettes (sedan, pickup, box truck) facing right, flipped for the other lane.
// Each has a warm headlight cone and red taillights. Defined once in a hidden <defs>; lights use shared gradients.
const BODY = 'fill="#05060f" stroke="rgba(150,170,255,.3)" stroke-width="1" vector-effect="non-scaling-stroke"';
const GLASS = 'fill="#0f1534"';
const WHEEL = (x) => `<circle cx="${x}" cy="52" r="11" fill="#020309" stroke="rgba(150,170,255,.3)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
const LIGHTS = (headY, tail) => `
  <path d="M196 ${headY} L330 ${headY - 20} L330 ${headY + 24} Z" fill="url(#car-cone)"/>
  <rect x="190" y="${headY - 3}" width="7" height="5" rx="2" fill="#fff3cf"/>
  <circle cx="${tail}" cy="${headY}" r="12" fill="url(#car-tail)"/>
  <rect x="${tail - 2}" y="${headY - 3}" width="6" height="5" rx="1.5" fill="#ff4a3d"/>`;

const TYPES = [
  { // sedan
    svg: `<path ${BODY} d="M5 50V41Q5 36 11 35L44 31 62 15Q66 11 72 11H120Q128 11 134 16L152 31 184 36Q194 38 194 44V50Z"/>
      <path ${GLASS} d="M66 17Q69 14 73 14H93V30L52 31ZM98 14H119Q125 14 129 18L143 30L98 30Z"/>${WHEEL(44)}${WHEEL(154)}${LIGHTS(41, 6)}`,
  },
  { // pickup
    svg: `<path ${BODY} d="M5 50V30H100V12Q100 9 104 9H136L158 28 188 31Q196 33 196 40V50Z"/>
      <path ${GLASS} d="M105 13H133L148 27H105Z"/>
      <path d="M10 30H98" stroke="rgba(150,170,255,.3)" stroke-width="1" vector-effect="non-scaling-stroke"/>${WHEEL(40)}${WHEEL(158)}${LIGHTS(40, 6)}`,
  },
  { // small box truck
    svg: `<path ${BODY} d="M3 50V6Q3 4 6 4H126Q129 4 129 6V14H168L190 34 196 36V50Z"/>
      <path ${GLASS} d="M134 18H165L180 32H134Z"/>
      <path d="M129 14V50" stroke="rgba(150,170,255,.3)" stroke-width="1" vector-effect="non-scaling-stroke"/>${WHEEL(36)}${WHEEL(156)}${LIGHTS(41, 4)}`,
  },
];

const DEFS = `<svg class="cars__defs" width="0" height="0" aria-hidden="true"><defs>
  <linearGradient id="car-cone" x1="0" x2="1"><stop offset="0" stop-color="#fff0c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff0c4" stop-opacity="0"/></linearGradient>
  <radialGradient id="car-tail"><stop offset="0" stop-color="#ff3b30" stop-opacity=".75"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient>
</defs></svg>`;

// Lane 0 runs left to right on the far lane, lane 1 right to left on the near lane.
const LANES = [{ cls: 'cars__lane--far', dir: 1 }, { cls: 'cars__lane--near', dir: -1 }];

export function mountCars(layer, { reduced }) {
  if (reduced) return { setActive() {}, destroy() {} };
  layer.insertAdjacentHTML('beforeend', DEFS + LANES.map((l) => `<div class="cars__lane ${l.cls}"></div>`).join(''));
  const lanes = [...layer.querySelectorAll('.cars__lane')];
  const running = new Set();
  let timer = 0, active = false, first = true;

  function spawn() {
    const i = Math.floor(Math.random() * LANES.length);
    const lane = lanes[i], dir = LANES[i].dir;
    const el = document.createElement('div');
    el.className = 'car';
    el.innerHTML = `<svg viewBox="0 0 200 64" width="100%" height="100%" overflow="visible" aria-hidden="true" style="transform:scaleX(${dir})">${TYPES[Math.floor(Math.random() * TYPES.length)].svg}</svg>`;
    lane.append(el);
    const w = lane.clientWidth, cw = el.offsetWidth;
    const speed = 150 + Math.random() * 120; // px per second
    const from = dir > 0 ? -cw * 1.8 : w + cw * 0.8, to = dir > 0 ? w + cw * 0.8 : -cw * 1.8;
    const anim = el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
      { duration: (Math.abs(to - from) / speed) * 1000, easing: 'linear', fill: 'forwards' });
    running.add(anim);
    anim.onfinish = () => { running.delete(anim); el.remove(); };
  }

  function schedule() {
    clearTimeout(timer);
    if (!active || document.hidden) return;
    const gap = first ? 1800 : 4000 + Math.random() * 6000; // 4 to 10 s between cars
    first = false;
    timer = setTimeout(() => { spawn(); schedule(); }, gap);
  }

  function onVisibility() {
    running.forEach((a) => (document.hidden ? a.pause() : active && a.play()));
    if (document.hidden) clearTimeout(timer); else schedule();
  }
  document.addEventListener('visibilitychange', onVisibility);

  function setActive(on) {
    if (on === active) return;
    active = on;
    if (on) { running.forEach((a) => a.play()); schedule(); }
    else { clearTimeout(timer); running.forEach((a) => a.pause()); }
  }

  return {
    setActive,
    destroy() {
      setActive(false);
      document.removeEventListener('visibilitychange', onVisibility);
      running.forEach((a) => a.cancel());
    },
  };
}
