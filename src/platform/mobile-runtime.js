/* Mobile-first runtime bridge for the existing Three.js game.
 * Loaded before the legacy game script by the Android build workflow.
 * It changes rendering quality only; gameplay systems remain untouched.
 */
(function () {
  "use strict";
  if (window.__NEON_MOBILE_RUNTIME__) return;

  const nav = navigator;
  const memory = Number(nav.deviceMemory || 0);
  const cores = Number(nav.hardwareConcurrency || 0);
  const mobile = /Android|iPhone|iPad|Mobile/i.test(nav.userAgent || "");
  const lowPower = mobile && ((memory && memory <= 4) || (cores && cores <= 4));
  const mediumPower = mobile && !lowPower && ((memory && memory <= 6) || (cores && cores <= 8));
  const profile = Object.freeze({
    mobile,
    tier: lowPower ? "balanced" : mediumPower ? "medium" : "high",
    pixelRatioCap: lowPower ? 1 : mediumPower ? 1.25 : mobile ? 1.5 : 2,
    targetFPS: 30
  });

  let rendererCount = 0;
  const state = {
    profile,
    renderers: rendererCount,
    adaptiveQuality: true,
    currentPixelRatio: null,
    lastAdjustment: "initial"
  };
  window.__NEON_MOBILE_RUNTIME__ = state;

  function clampRatio(renderer, requested) {
    const ratio = Math.min(Number(requested) || 1, profile.pixelRatioCap, window.devicePixelRatio || 1);
    state.currentPixelRatio = ratio;
    return ratio;
  }

  function install(THREE) {
    if (!THREE || !THREE.WebGLRenderer || THREE.WebGLRenderer.prototype.__neonPatched) return;
    const proto = THREE.WebGLRenderer.prototype;
    const originalSetPixelRatio = proto.setPixelRatio;
    const originalRender = proto.render;

    proto.setPixelRatio = function (ratio) {
      return originalSetPixelRatio.call(this, clampRatio(this, ratio));
    };

    proto.render = function (scene, camera) {
      const started = performance.now();
      const frameGap = this.__neonLastFrame ? started - this.__neonLastFrame : 0;
      this.__neonLastFrame = started;
      const result = originalRender.call(this, scene, camera);
      if (state.adaptiveQuality && frameGap > 0) {
        this.__neonSlowFrames = frameGap > 34 ? (this.__neonSlowFrames || 0) + 1 : 0;
        this.__neonFastFrames = frameGap < 17 ? (this.__neonFastFrames || 0) + 1 : 0;
        if (this.__neonSlowFrames >= 90 && state.currentPixelRatio > 0.75) {
          const next = Math.max(0.75, state.currentPixelRatio - 0.125);
          originalSetPixelRatio.call(this, next);
          state.currentPixelRatio = next;
          state.lastAdjustment = "reduced-after-sustained-slow-frames";
          this.__neonSlowFrames = 0;
          this.__neonFastFrames = 0;
        } else if (this.__neonFastFrames >= 600 && state.currentPixelRatio < profile.pixelRatioCap) {
          const next = Math.min(profile.pixelRatioCap, state.currentPixelRatio + 0.125);
          originalSetPixelRatio.call(this, next);
          state.currentPixelRatio = next;
          state.lastAdjustment = "increased-after-sustained-fast-frames";
          this.__neonFastFrames = 0;
          this.__neonSlowFrames = 0;
        }
      }
      return result;
    };
    proto.__neonPatched = true;
  }

  // The legacy entry point loads Three.js immediately before creating its renderer.
  // Hook the global setter so the patch is installed as soon as THREE becomes available.
  let threeValue;
  try {
    Object.defineProperty(window, "THREE", {
      configurable: true,
      get: function () { return threeValue; },
      set: function (value) { threeValue = value; install(value); }
    });
  } catch (_) {
    // Older embedded WebViews can reject the accessor; the game remains playable.
  }

  document.addEventListener("visibilitychange", function () {
    state.pageHidden = document.hidden;
  });

  state.install = install;
  state.status = "ready";
})();