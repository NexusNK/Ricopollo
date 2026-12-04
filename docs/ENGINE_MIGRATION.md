# Ricopollo / Neon Country — JavaScript engine migration

## Baseline
The current default branch is a single, very large `index.html` (about 23 MB) with inline application code and a Three.js WebGL renderer. The repository already has an Android APK workflow using Capacitor. Preserve the existing game and its gameplay systems while migrating incrementally.

## Target architecture
- `src/platform/`: device capability detection, input, persistence, lifecycle.
- `src/render/`: renderer setup, adaptive quality, lighting, post-processing.
- `src/world/`: city streaming, buildings, roads, interiors, LOD and culling.
- `src/gameplay/`: player, vehicles, NPCs, missions, interactions.
- `src/ui/`: HUD, menus and touch controls.
- `public/assets/`: optimized GLB, textures, audio and fonts.

## Mobile-first requirements
1. Profile actual device capabilities; do not assume a flagship phone.
2. Use adaptive pixel ratio and frame-time monitoring.
3. Use GLB/glTF assets, compressed textures (KTX2/Basis), meshopt where supported.
4. Use instancing for repeated props and buildings; merge static geometry by material.
5. Stream city blocks and interiors by distance; use LOD and frustum/occlusion culling.
6. Pool NPCs, traffic and effects; pause expensive simulation outside the active area.
7. Keep touch controls, safe areas, offline loading and the Capacitor Android export working.
8. Keep a stable fallback quality preset and never remove existing game features to gain FPS.

## Migration sequence
- Phase 1: establish modular JavaScript boundaries and device-aware rendering.
- Phase 2: extract systems from the inline script in small, testable groups.
- Phase 3: migrate city/building generation and asset loading without changing world coordinates or save data.
- Phase 4: add streaming, LOD, interior scene transitions and mobile asset budgets.
- Phase 5: validate browser/PWA and Android APK builds on low-, mid- and high-tier devices.

## Safety rule for refactors
Never replace the production entry point until the extracted implementation passes a feature-parity checklist. Keep each phase on a separate branch and retain a rollback path.
