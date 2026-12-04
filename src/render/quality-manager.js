/** Adaptive quality controller. Pass the existing Three.js renderer and scene.
 * It adjusts pixel ratio only; it does not mutate gameplay or remove world content.
 */
export class QualityManager {
  constructor(renderer, profile, { sampleWindow = 90 } = {}) {
    this.renderer = renderer;
    this.profile = profile;
    this.sampleWindow = sampleWindow;
    this.samples = [];
    this.pixelRatio = Math.min(globalThis.devicePixelRatio || 1, profile.pixelRatioCap);
    renderer.setPixelRatio(this.pixelRatio);
  }
  sample(deltaSeconds) {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    this.samples.push(deltaSeconds);
    if (this.samples.length < this.sampleWindow) return;
    const avg = this.samples.reduce((a, b) => a + b, 0) / this.samples.length;
    this.samples.length = 0;
    const fps = 1 / avg;
    const floor = this.profile.mobile ? 0.8 : 1;
    if (fps < this.profile.targetFPS * 0.72 && this.pixelRatio > floor) {
      this.pixelRatio = Math.max(floor, this.pixelRatio - 0.1);
      this.renderer.setPixelRatio(this.pixelRatio);
    } else if (fps > this.profile.targetFPS * 0.96 &&
               this.pixelRatio < this.profile.pixelRatioCap) {
      this.pixelRatio = Math.min(this.profile.pixelRatioCap, this.pixelRatio + 0.05);
      this.renderer.setPixelRatio(this.pixelRatio);
    }
  }
  get currentPixelRatio() { return this.pixelRatio; }
}
