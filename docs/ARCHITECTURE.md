# Architecture · v0.1

React manages screens, dialogue and controls. Canvas 2D renders the world. The simulation is a deterministic TypeScript module; UI events become input vectors and interaction commands. The renderer cannot mutate simulation state.

## Modules
- src/game/engine.ts: pure movement, interaction, collection and scene transitions.
- src/game/render.ts: procedural pixel-art backgrounds, terrain and characters.
- src/App.tsx: React lifecycle, fixed-step update, keyboard and pointer controls.
- src/styles.css: responsive shell and touch targets.
- tests/engine.test.ts: deterministic gameplay tests.
- docs/: decisions, chapter design and acceptance gates.

## Decisions
- Use a 480 × 270 logical canvas scaled by CSS; no external art dependencies for this slice.
- Simulation uses a fixed 1/60 second time step. Reset accumulated time on visibility loss or a new game.
- Movement is clamped and land movement collides with a river boundary; the pier is an explicit scene transition. Underwater movement has bounded drift and a current field.
- Collectibles are unique IDs. Interactions are explicit, not triggered just by moving past a character.
- Persistence and audio are deferred until scene and interaction contracts stabilize. Future saves must have schema versions and never store private media.
- Static hosting uses relative Vite assets; no Pages deployment runs until a release is explicitly authorized.

## Milestones
v0.1 design + mechanics prototype; v0.2 detailed overworld and land interaction; v0.3 underwater levels and canoe; v0.4 puzzles and abilities; v0.5 six chapters; v0.6 audio and animation; v0.7 private media integration; v1.0 qualified release.

## Verification
Run npm install, npm test, npm run build. CI performs these checks on pushes and PRs. Browser/device qualification is separate from unit tests.
