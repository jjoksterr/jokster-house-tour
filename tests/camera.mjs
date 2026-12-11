import assert from 'node:assert/strict';
import { PerspectiveCamera } from '../dist/vendor/three.module.min.js';
import { WALK_LENSES, EYE_HEIGHT, WalkCameraLens, verticalFovForFrame, smoothFov } from '../dist/walk-camera.js';

const near = (a, b) => assert(Math.abs(a - b) < 1e-8, `${a} != ${b}`);
const memory = new Map();
const storage = { getItem: k => memory.get(k), setItem: (k, v) => memory.set(k, v) };
near(EYE_HEIGHT, 1.65);
for (const aspect of [390 / 844, 844 / 390, 1363 / 936, 1, 21 / 9]) {
  for (const [preset, { fov }] of Object.entries(WALK_LENSES)) {
    const camera = new PerspectiveCamera(45, aspect, 0.04, 180);
    const lens = new WalkCameraLens(camera, storage);
    lens.enter();
    const before = camera.fov;
    lens.select(preset);
    near(camera.fov, before); // Selection starts at the current view, no jump.
    lens.tick(0.16);
    const mid = camera.fov;
    lens.tick(0.16);
    near(camera.fov, verticalFovForFrame(fov, aspect));
    const horizontal = 2 * Math.atan(Math.tan(camera.fov * Math.PI / 360) * aspect) * 180 / Math.PI;
    near(Math.max(camera.fov, horizontal), fov);
    assert(mid >= Math.min(before, camera.fov) - 1e-8 && mid <= Math.max(before, camera.fov) + 1e-8);
    assert.equal(new WalkCameraLens(camera, storage).preset, preset);
    lens.exit();
    near(camera.fov, 45); // Inspection modes retain the previous projection.
  }
}
const clean = new WalkCameraLens(new PerspectiveCamera(45, 1), { getItem: () => 'invalid' });
assert.equal(clean.preset, '0.5');
assert.equal(clean.select('bad'), false);
const denied = { getItem() { throw Error('denied'); }, setItem() { throw Error('denied'); } };
const safe = new WalkCameraLens(new PerspectiveCamera(45, 1), denied);
assert.equal(safe.preset, '0.5');
safe.enter();safe.select('1');safe.tick(1);near(safe.camera.fov, 60);
safe.camera.aspect = 844 / 390;safe.resize();near(safe.camera.fov, verticalFovForFrame(60, 844 / 390));
near(smoothFov(90, 60, 0), 90);near(smoothFov(90, 60, 1), 60);
console.log('PASS: 3 presets × 5 frame shapes; long-side angle; smooth transition; saved choice; denied storage; orientation; 1650 mm eye height.');
