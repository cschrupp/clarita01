# S01/S02 development candidate

Baseline: 833c3d73adc572a66b3f721e6cfa3f09366200ac.

This branch deliberately uses original generic explorer art rather than publishing the personal reference photograph or personalized concept sheet. The sprite is a procedural directional renderer, not a production sprite atlas. Jungle terrain is data-driven using world coordinates and a 16px visual tile grid; collision uses rectangle layers and axis-separated movement rather than a full tile-map editor. The expanded world changes the original boundary and pier progression fixtures; the baseline behavioral intentions are retained and extended in the tests.

S01 foundation and S02 first playable chapter are proposed together for review, not accepted separately. CI run 48355301180 passed 21 unit tests, the TypeScript/Vite build and two Chromium browser tests, including a complete first-chapter keyboard walkthrough and touch cancellation at a mobile viewport. The lockfile is captured from that run and committed; subsequent CI uses npm ci. Physical mobile tests, human audio listening, visual review and final personalized sprite approval remain acceptance gates. S03 canoe and full aquatic chapter are not implemented; the existing underwater mechanics remain as a preview. No poem or family media, no public deployment, no main merge.

Audio follow-up: selected recorded soundtrack mapped to scenes; see [soundtrack and rights](SOUNDTRACK.md). The former synthesized BGM is replaced by optional local or authorized build recordings. No third-party recording was imported.
