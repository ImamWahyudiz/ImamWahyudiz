import { test } from 'node:test';
import assert from 'node:assert/strict';

// createAscent talks to window globals; give it a fake target that records listeners.
function setup(sectionOpen = false, reduced = true) {
  const handlers = {};
  globalThis.addEventListener = (t, fn) => { handlers[t] = fn; };
  globalThis.removeEventListener = (t) => { delete handlers[t]; };
  globalThis.innerHeight = 800;
  globalThis.location = { hash: '' };
  globalThis.requestAnimationFrame = () => 1;
  globalThis.cancelAnimationFrame = () => {};
  return import('../src/earth/ascent.js').then(({ createAscent }) => {
    const log = [];
    const a = createAscent({ reduced, sectionOpen: () => sectionOpen, onChange: (p) => log.push(p), onArrive: () => log.push('arrive'), onLeave: () => log.push('leave') });
    return { a, handlers, log };
  });
}
const key = (k, extra = {}) => {
  const e = { key: k, target: { closest: () => null }, prevented: false, preventDefault() { this.prevented = true; }, ...extra };
  return e;
};

test('ArrowUp/PageUp ascend and prevent the page scroll', async () => {
  const { a, handlers } = await setup();
  const e = key('ArrowUp');
  handlers.keydown(e);
  assert.equal(e.prevented, true);
  assert.equal(a.p, 1);
  a.destroy();
});

test('ArrowDown descends and prevents default; arrows still prevent default when already at the end', async () => {
  const { a, handlers } = await setup();
  handlers.keydown(key('ArrowUp'));
  const down = key('ArrowDown');
  handlers.keydown(down);
  assert.equal(down.prevented, true);
  assert.equal(a.p, 0);
  const downAgain = key('ArrowDown'), upFromGround = key('ArrowUp');
  handlers.keydown(downAgain);
  assert.equal(downAgain.prevented, true, 'no page scroll even though there is nowhere to go');
  handlers.keydown(upFromGround);
  assert.equal(a.p, 1);
  const upAtEnd = key('ArrowUp');
  handlers.keydown(upAtEnd);
  assert.equal(upAtEnd.prevented, true);
  a.destroy();
});

test('keys are ignored when a section is open, with a modifier, or inside a form field', async () => {
  const open = await setup(true);
  const e1 = key('ArrowUp');
  open.handlers.keydown(e1);
  assert.equal(e1.prevented, false);
  assert.equal(open.a.p, 0);
  open.a.destroy();

  const { a, handlers } = await setup();
  const e2 = key('ArrowUp', { ctrlKey: true });
  handlers.keydown(e2);
  assert.equal(e2.prevented, false);
  const e3 = key('ArrowUp', { target: { closest: () => ({}) } });
  handlers.keydown(e3);
  assert.equal(e3.prevented, false);
  assert.equal(a.p, 0);
  a.destroy();
});

test('a wheel gesture downward at the end descends; the sky root leaves upward wheel alone', async () => {
  const { a, handlers } = await setup();
  a.to(1, true);
  const up = { deltaY: -120, deltaMode: 0, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; } };
  handlers.wheel(up);
  assert.equal(up.prevented, false);
  const down = { ...up, deltaY: 120, prevented: false, preventDefault() { this.prevented = true; } };
  handlers.wheel(down);
  handlers.wheel({ ...down });
  assert.equal(down.prevented, true);
  assert.equal(a.p, 0);
  a.destroy();
});

test('one downward wheel notch at the sky root does not descend; accumulated scrolling does', async () => {
  const { a, handlers } = await setup();
  a.to(1, true);
  const wheel = (deltaY) => ({ deltaY, deltaMode: 0, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; } });
  const one = wheel(100);
  handlers.wheel(one);
  assert.equal(one.prevented, true, 'gesture is still owned so the page does not scroll');
  assert.equal(a.p, 1, 'a single notch stays in the sky');
  handlers.wheel(wheel(100));
  assert.equal(a.p, 0, 'continued downward scrolling returns to Earth');
  a.destroy();
});

test('non-reduced wheel and touch commit all the way to 1 instead of stalling mid-air', async () => {
  const { a, handlers } = await setup(false, false);
  const wheel = (deltaY) => ({ deltaY, deltaMode: 0, ctrlKey: false, prevented: false, preventDefault() { this.prevented = true; } });
  handlers.wheel(wheel(-80));
  assert.equal(a.target, 1, 'a single upward wheel notch commits full ascent to sky');
  a.to(0, true);
  handlers.touchstart({ touches: [{ clientY: 360 }] });
  handlers.touchmove({ touches: [{ clientY: 400 }], cancelable: true, preventDefault() {} });
  assert.equal(a.target, 1, 'a short downward swipe (scroll up) commits full ascent to sky');
  a.destroy();
});
