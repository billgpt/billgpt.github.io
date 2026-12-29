import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../freestyle.js', import.meta.url), 'utf8');

// Control the frame clock independently of the script's initialization time.
function swimmer(reducedMotion = false) {
  const context = new Proxy({}, { get: () => () => {} });
  const canvas = { clientWidth: 90, style: {}, getContext: () => context };
  const lane = new EventTarget();
  lane.clientWidth = 300;
  lane.querySelector = () => canvas;
  lane.toggleAttribute = () => {};
  lane.setAttribute = () => {};
  const document = new EventTarget();
  document.querySelector = () => lane;
  const window = new EventTarget();
  const frames = new Map();
  let id = 0;
  runInNewContext(script, {
    window, document, location: { hostname: 'billgpt.github.io' },
    matchMedia: () => Object.assign(new EventTarget(), { matches: reducedMotion }),
    Path2D: class {}, ResizeObserver: class { observe() {} },
    performance: { now: () => 1000 },
    requestAnimationFrame: callback => { frames.set(++id, callback); return id; },
    cancelAnimationFrame: key => frames.delete(key)
  });
  function tick(time) {
    assert.equal(frames.size, 1);
    const callback = frames.values().next().value;
    frames.clear();
    callback(time);
    return canvas.style.transform;
  }
  return { lane, document, window, frames, tick };
}

test('an early first frame does not stall the swimmer on load or resume', () => {
  const { lane, tick, frames } = swimmer();
  const start = tick(995);
  assert.notEqual(tick(1011), start);
  lane.dispatchEvent(new Event('click'));
  assert.equal(frames.size, 0);
  lane.dispatchEvent(new Event('click'));
  const resumed = tick(990);
  assert.notEqual(tick(1006), resumed);
});

test('restoring a page restarts only active playback', () => {
  for (const reduced of [false, true]) {
    const { lane, document, window, frames, tick } = swimmer(reduced);
    if (!reduced) tick(1000);
    document.hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    assert.equal(frames.size, 0);
    document.hidden = false;
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('pageshow'));
    assert.equal(frames.size, reduced ? 0 : 1);
    if (!reduced) lane.dispatchEvent(new Event('click'));
    window.dispatchEvent(new Event('pageshow'));
    assert.equal(frames.size, 0);
  }
});
