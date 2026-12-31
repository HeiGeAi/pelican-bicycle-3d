import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Vector3 } from 'three';
import { createIsland } from '../src/world/island.js';
import { createRider } from '../src/rider/rider.js';
import { BIKE } from '../src/rider/bicycle.js';

// Texture painting alone needs a DOM. Use real Three.js geometry, road samples and rider state.
function withCanvas(build) {
  const original = globalThis.document;
  const pixels = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
  const gradient = () => ({ addColorStop() {} });
  const ctx = {
    createImageData: pixels, getImageData: (x, y, w, h) => pixels(w, h),
    createLinearGradient: gradient, createRadialGradient: gradient,
    measureText: text => ({ width: text.length * 10 }),
    fillRect() {}, fillText() {}, clearRect() {}, putImageData() {}, strokeRect() {},
    beginPath() {}, moveTo() {}, lineTo() {}, bezierCurveTo() {}, ellipse() {}, roundRect() {}, stroke() {}, fill() {},
  };
  globalThis.document = { createElement(tag) {
    assert.equal(tag, 'canvas');
    return { getContext: () => ctx };
  } };
  try {
    return build();
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
}

const { road } = withCanvas(() => createIsland());
const sample = s => road.sample(s, { pos: new Vector3(), tangent: new Vector3(), right: new Vector3() });
function makeRider() {
  const rider = withCanvas(() => createRider(new Scene(), road));
  const cameraPos = new Vector3(9, 7, 4);
  let frame = 0;
  const advance = (count) => {
    for (let i = 0; i < count; i++) rider.update(1 / 60, ++frame / 60, { cameraPos });
  };
  return { rider, state: rider.state, advance };
}

test('the generated loop wraps both ways and has continuous position and direction', () => {
  assert.ok(Number.isFinite(road.length) && road.length > 0);
  const start = sample(0);
  for (const s of [-road.length, road.length, 2 * road.length]) {
    const wrapped = sample(s);
    assert.ok(start.pos.distanceTo(wrapped.pos) < 1e-6);
    assert.ok(start.tangent.distanceTo(wrapped.tangent) < 1e-6);
  }
  assert.ok(sample(-0.01).pos.distanceTo(sample(0.01).pos) < 0.03);
  assert.ok(sample(-0.01).tangent.dot(sample(0.01).tangent) > 0.99);
});

test('sampled rider frames stay finite, normalized and orthogonal around the island', () => {
  for (let i = 0; i < 256; i++) {
    const { pos, tangent, right, curvature, slope } = sample(road.length * i / 256);
    assert.ok([...pos.toArray(), curvature, slope].every(Number.isFinite));
    assert.ok(Math.abs(tangent.length() - 1) < 1e-6);
    assert.ok(Math.abs(right.length() - 1) < 1e-6);
    assert.ok(Math.abs(tangent.dot(right)) < 1e-6);
  }
});

test('acceleration and braking clamp speed and roll the wheels the distance travelled', () => {
  const { rider, state, advance } = makeRider();
  rider.setTargetSpeed(50);
  assert.equal(state.targetSpeed, 12);
  advance(45);
  assert.ok(state.speed > 0 && state.speed < state.targetSpeed);
  assert.ok(state.distance > 0);
  assert.ok(Math.abs(state.distance - state.wheelAngle * BIKE.wheelR) < 1e-6);
  rider.setTargetSpeed(-10);
  advance(60);
  assert.equal(state.speed, 0);
  assert.equal(state.pedaling, false);
  const stopped = state.distance;
  advance(10);
  assert.equal(state.distance, stopped);
});

test('crossing the seam emits one lap without counting teleport distance', () => {
  const { rider, state, advance } = makeRider();
  const laps = [];
  rider.on('lap', n => laps.push(n));
  rider.teleport(road.length - 0.1);
  assert.equal(state.distance, 0);
  advance(60);
  assert.deepEqual(laps, [1]);
  assert.equal(state.laps, 1);
  assert.ok(state.distance > 0 && state.distance < 2);
});

test('one hop per landing and one fish per feed', () => {
  const { rider, state, advance } = makeRider();
  assert.equal(rider.hop(), true);
  assert.equal(rider.hop(), false);
  advance(10);
  assert.ok(state.hopY > 0);
  advance(60);
  assert.equal(state.airborne, false);
  assert.equal(state.hopY, 0);
  const before = state.basketLeft;
  assert.equal(rider.feed(), true);
  assert.equal(rider.feed(), false);
  assert.equal(state.basketLeft, before - 1);
  advance(240);
  assert.equal(state.fishEaten, 1);
  assert.equal(rider.hop(), true);
});
