export const EYE_HEIGHT = 1.65;
export const CAMERA_STORAGE_KEY = 'jokster-house-camera-lens-v1';
export const WALK_LENSES = Object.freeze({
  '0.5': Object.freeze({ label: '0,5×', fov: 90 }),
  '0.7': Object.freeze({ label: '0,7×', fov: 75 }),
  '1': Object.freeze({ label: '1×', fov: 60 }),
});

// Rectilinear perspective, with the selected angle measured along the long
// side of the frame. Landscape therefore never expands to a 135° horizontal
// field from a 90° vertical setting. No fisheye/barrel warp is introduced.
export function verticalFovForFrame(longSideFov, aspect) {
  if (!Number.isFinite(aspect) || aspect <= 0) aspect = 1;
  return aspect > 1
    ? 2 * Math.atan(Math.tan(longSideFov * Math.PI / 360) / aspect) * 180 / Math.PI
    : longSideFov;
}

export function smoothFov(from, to, progress) {
  const t = Math.max(0, Math.min(1, progress));
  const ease = t * t * (3 - 2 * t);
  const extent = Math.tan(from * Math.PI / 360) * (1 - ease)
    + Math.tan(to * Math.PI / 360) * ease;
  return 2 * Math.atan(extent) * 180 / Math.PI;
}

export class WalkCameraLens {
  constructor(camera, storage, duration = 0.32) {
    this.camera = camera;
    this.storage = storage;
    this.duration = duration;
    this.overviewFov = camera.fov;
    this.active = false;
    this.motion = null;
    this.preset = '0.5';
    try {
      const saved = storage?.getItem(CAMERA_STORAGE_KEY);
      if (Object.hasOwn(WALK_LENSES, saved)) this.preset = saved;
    } catch { /* Private mode / denied storage: retain the session selection. */ }
  }

  get targetFov() {
    return verticalFovForFrame(WALK_LENSES[this.preset].fov, this.camera.aspect);
  }

  apply(value) {
    this.camera.fov = value;
    this.camera.zoom = 1;
    this.camera.updateProjectionMatrix();
  }

  enter() {
    this.active = true;
    this.motion = null;
    this.apply(this.targetFov);
  }

  exit() {
    this.active = false;
    this.motion = null;
    this.apply(this.overviewFov);
  }

  select(preset) {
    if (!Object.hasOwn(WALK_LENSES, preset)) return false;
    this.preset = preset;
    try { this.storage?.setItem(CAMERA_STORAGE_KEY, preset); } catch { /* Session still works. */ }
    if (this.active) {
      if (this.duration <= 0) this.apply(this.targetFov);
      else this.motion = { from: this.camera.fov, to: this.targetFov, elapsed: 0 };
    }
    return true;
  }

  resize() {
    this.motion = null;
    if (this.active) this.apply(this.targetFov);
    else this.camera.updateProjectionMatrix();
  }

  tick(dt) {
    if (!this.active || !this.motion) return;
    const m = this.motion;
    m.elapsed += Math.max(0, dt);
    const t = Math.min(1, m.elapsed / this.duration);
    this.apply(t === 1 ? m.to : smoothFov(m.from, m.to, t));
    if (t === 1) this.motion = null;
  }
}
