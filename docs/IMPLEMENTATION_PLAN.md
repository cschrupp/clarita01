# Implementation plan — Revision 1

Status: proposed development plan; not implementation authorization or release approval.
Baseline: main at 3177e122c0b3311cea3a2adbde95601cbcbe8053; GitHub CI run 48184812607 completed successfully.

## Product contract
An original 16-bit-inspired exploration adventure in six connected chapters. The river, restoration of color, and a recurring Bolivian musical motif connect the story. No combat, lives, death penalties, or countdowns. Target 35–50 minutes for a first playthrough, subject to playtesting. Desktop keyboard and mobile touch are first-class. English is the initial UI language; keep text externalizable for Spanish if requested. No copyrighted game assets or recordings. Do not publish original personal reference photos, poem, family media or identifiable personalized artwork before the family's release decision.

## Baseline and constraints
React + TypeScript + Vite + Canvas 2D; 480×270 logical viewport, fixed 60 Hz simulation. Existing prototype includes bounded land movement, text/color bird sequence, pier transition, underwater drift and pearl collection. It does not yet implement obstacle collision, scrolling levels, canoe traversal, actual musical puzzle playback, animated personalized sprites, pencils, a journal or saves. Retain working tests and keep rendering independent of simulation. Initial CI is green; no device or human browser playthrough has been qualified. Keep original source and assets private/local until explicitly approved; the repository itself is public.

## Vertical slices and acceptance criteria

### S01 — Engine contracts and visual foundation (v0.2)
- Introduce typed scene/chapter IDs, entities, tile map/collision layers, interaction triggers, camera, event queue and content schema; preserve prototype behavior while moving to data-driven scenes.
- Separate input handling from world simulation; normalize diagonals, prevent stuck pointer/keyboard input, clamp time consistently and pause on visibility loss.
- Develop original pixel-art sprite atlas and directional idle/walk cycles based on the approved character concept (wavy brown hair, glasses, olive shirt, denim shorts, bracelets, backpack; generic rock motif rather than copied branding). Keep the photo reference out of Git.
- Use placeholder/generic sprites in public development until personalized artwork is approved for publication.
- Establish jungle tiles, foliage, lighting, water animation, layered foreground/background and pixel-perfect camera.
Acceptance: old tests remain green; camera and collision fixtures; reachable entrance/exit; movement and pointer cancellation tests; sprite poses render without clipping; desktop and mobile preview reviewed. No need to complete all chapters yet.

### S02 — Singing Jungle: complete first chapter (v0.3)
- Implement coconut grove, jungle clearing, tropical house exterior and river pier; friendly monkeys and birds; environmental signs and interactions.
- Introduce magical pencils, initial green restoration puzzle, visible before/after world states and optional discoveries.
- Add original Bolivian-inspired title and jungle themes plus audible bird-note sequence and visual/text equivalent for muted players. Use a simple synthesizer with flute-like voices, charango-like plucks and percussion.
- First journal page, chapter completion, reward placeholder, transition to the river.
Acceptance: one polished start-to-exit playable chapter; sequence puzzle works with audio on/off; wrong attempts are recoverable; restored objects visibly change and unlock intended path; no soft locks; first chapter feels satisfying independently. Human approval of character, art, sound and difficulty before expanding production.

### S03 — River travel and Emerald Waters (v0.4)
- Connected river world map: move canoe between docks, navigate mild currents, optional riverbank discoveries, return to unlocked docks.
- Side-view swimming with directional sprites, gentle acceleration, drag, bounded currents and collision; underwater plants, fish and bubbles.
- Freshwater cavern puzzle: restore coral-like aquatic plants/colored stones, gather pearls, follow fish or shell melody to unlock the arch.
- No drowning or lethal hazards; if breathing is added, automatic safe recovery without loss of earned progress.
- Add river and underwater arrangements of main theme and crossfade music during transitions.
Acceptance: jungle -> canoe -> dive -> exit -> canoe loop, no blocked paths, no repeated reward farming, keyboard and touch movement, readable currents, deterministic movement/collection tests, recovery from wrong paths.

### S04 — Rain Garden and Festival of Flavors (v0.5)
- Rain Garden: garden, home, coconut tree, rain ambience, water-routing and color restoration; changes to water channels are persistent.
- Festival: Bolivian-inspired village, gather ingredients and prepare salteñas/patasca through approachable sequencing; optional family barbecue interactions.
- Tamborita-inspired rhythm puzzle with a visual alternative and generous timing windows; lowland-inspired music and instrument approximations.
- Journal records memories and unlocks the next dock.
Acceptance: each chapter has distinct puzzle, progression and optional discovery; no hard timing requirement; hints and reset available; correct and incorrect puzzle states tested; all paths connect and can be revisited.

### S05 — Brazilian Shores and Grandma's House (v0.6)
- Coastal canoe route and a second underwater zone with distinct topology, sea turtles, ocean currents, shells and optional hidden cove. Respect geographic distinction between inland Bolivia and the fictional journey to a Brazilian-inspired coast.
- Grandma's house: walkable rooms, framed photographs represented by placeholders, Christmas details, picture room and no timed challenge.
- Journal assembly, poem-fragment slots and final cinematic; recurring musical theme develops into Andean/Cruceño fusion.
Acceptance: complete six-chapter journey using placeholder rewards; no inaccessible required objects; final scene reachable exactly when required milestones completed; revisits do not duplicate rewards. Validate chapter graph and required collectibles.

### S06 — Cross-world polish and persistence (v0.7)
- Versioned local saves, schema validation and safe recovery from invalid/missing data; restart confirmation; journal, chapter replay, settings and accessible pause/continue.
- Finalize walking/swimming/canoe animations, ambient effects, palette shifts and reduced-motion options; readable text, adequate touch targets, mute/volume controls.
- Original soundtrack: title Andean flute/charango; jungle chovena-inspired; river/coconut grove taquirari-inspired; freshwater underwater quena-like; rain gentle flute/charango; festival tamborita/carnavalito-inspired; coast a new arrangement; home gentle taquirari; finale fusion. These are stylistic goals, not claims of authentic recordings. Use original melodies, reusable motif, synthesized instruments or appropriately licensed samples with attribution. Review culturally with the family.
- Audio unlocks on user gesture, pauses/suspends on page hide, and is quiet during family video playback; music/SFX separate controls if useful.
Acceptance: reload mid-chapter resumes safe checkpoint; corrupt save does not crash; settings persist; transition and mixer tests; human listening and desktop/phone playthrough.

### S07 — Personalization and release candidate (v0.9)
- Family approves exact poem, excerpts, titles and placement; use only approved content, no invented family details. Define media manifest with optional photos/videos and captions.
- Reuse the earlier gift's media-viewer principles, not its game engine: portrait/landscape containment, full-size viewing if appropriate, native MP4 controls, lazy loading, error states, no audio competing with videos.
- Final birthday message; end credits; journal/gallery that can be revisited.
- Choose delivery model: offline/private package, authenticated hosting, or public static site only with explicit family approval. Public Pages is not access control and in-game unlocks are not privacy protection. Avoid committing personal media to public Git history. Strip unnecessary image metadata and check media permissions.
Acceptance: actual approved media opens, plays and fits on real desktop and phone; poem displayed accurately; no missing assets; family review and explicit release decision.

### S08 — Release qualification (v1.0)
- Lock candidate revision, complete regression suite, build with lockfile, check asset references and content manifest, keyboard/touch end-to-end paths, small viewport, low-end device performance and audio transitions.
- Verify all six chapters from a clean save, replay from a partial save, refresh during transitions, reset, mute and recover from missing optional media.
- Deploy only to approved destination; verify live URL and actual playback if hosted. Tag release and retain rollback build.
Acceptance: CI green; real-device playthrough documented; no known blockers in required progression or reward playback; user accepts release. No release claim based on CI alone.

## Content architecture
Proposed modules: game/core (state, clock, input, events), game/world (maps, camera, collision, travel), game/mechanics (land, swim, canoe, pencils, song, puzzles), game/content (chapter manifests, dialogue, collectibles), game/render (tilemaps, sprites, effects), game/audio (sequencer, instrument voices, mixer), game/save (versioned saves), UI (title, HUD, journal, dialogue, controls, memories). Evolve existing files rather than imposing structure without need. Stable IDs for chapters/objects/rewards. Keep story/media definitions separate from rendering and mechanics. Add package-lock.json and reproducible CI install during S01.

## Dependencies and sequence
S01 -> S02 -> S03 -> S04 -> S05 -> S06 -> S07 -> S08.
Early soundtrack/animation prototyping is part of S02 rather than deferred to the end. Character and art approval gate S02 expansion. Personalization can be prepared in parallel outside the public repo. S06 integrates polish already started in earlier slices. S07 is gated by media availability and approval.

## Quality gates
Each slice: scoped design, implementation, automated regression tests, build, actual rendered screenshots, playable walkthrough of changed paths, documented known limitations, review before next scope. Use separate branches or PRs for substantial slices; do not deploy public previews with personal media. Test invariants (unique IDs, reachable required goals, no duplicate rewards, safe retries), determinism, UI interactions and save migrations. Browser/phone checks supplement unit tests. Do not mark a feature verified if the corresponding test was not run.

## Scope management
Core: six chapters, two underwater zones, canoe, restoration pencils, musical puzzles, journal, final home scene, original soundtrack and mobile controls. Optional after core: day/night, additional creatures, more secret coves, collectible outfits, Spanish localization, richer instrument samples. Avoid open-world complexity, multiplayer, combat and procedural quests for this birthday release.
