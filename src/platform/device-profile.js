/** Runtime device profiling for Neon Country.
 * Conservative defaults for mobile; never assumes a device is high-end.
 */
export function detectDeviceProfile({ navigatorRef = navigator, windowRef = window } = {}) {
  const ua = navigatorRef.userAgent || "";
  const memory = Number(navigatorRef.deviceMemory || 0);
  const cores = Number(navigatorRef.hardwareConcurrency || 0);
  const mobile = /Android|iPhone|iPad|Mobile/i.test(ua);
  const smallScreen = Math.min(windowRef.innerWidth || 0, windowRef.innerHeight || 0) < 600;
  const reducedMotion = windowRef.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const tier = !mobile && (memory >= 12 || cores >= 12) ? "high"
    : memory >= 6 && cores >= 8 ? "medium"
    : "balanced";
  return Object.freeze({
    mobile, smallScreen, reducedMotion, tier,
    memoryGB: memory || null, logicalCores: cores || null,
    pixelRatioCap: tier === "high" ? 2 : tier === "medium" ? 1.5 : 1.25,
    shadowMapSize: tier === "high" ? 2048 : tier === "medium" ? 1024 : 512,
    maxDynamicLights: tier === "high" ? 12 : tier === "medium" ? 6 : 3,
    targetFPS: tier === "high" ? 60 : 30
  });
}
