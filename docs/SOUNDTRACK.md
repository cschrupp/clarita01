# Soundtrack selection and rights — development revision

Artistic approval: Flute of the Andean Wind (Otomusu), and Los Siripi — Taquirari (Manuel Soruco's Sonidos del Oriente Boliviano). User selected both. Artistic approval is not distribution permission.

| Recording | Scene mapping | Source / rights |
|---|---|---|
| Flute of the Andean Wind | Title, water, chapter completion/home | https://www.otomusu.com/en/music/%E3%82%A2%E3%83%B3%E3%83%87%E3%82%B9%E3%81%AE%E9%A2%A8%E3%81%AE%E7%AC%9B/ — terms https://otomusu.com/en/license/ permit game background use and editing, prohibit standalone asset redistribution. Credit Otomusu. Seek clarification for publicly downloadable raw files in source or Pages. |
| Los Siripi — Taquirari | Jungle; planned river and festival | https://manuelsoruco.bandcamp.com/track/taquirari — recorded in San José de Chiquitos, released 2020, all rights reserved. Obtain written permission covering the composition and recording, edits/looping if needed, and public browser game hosting before shipping. |

## Audition

On title screen open Soundtrack recordings & credits, select locally obtained audio, then Enable sound. This uses object URLs only for the session; no uploads, no storage and no external streaming. Local audition is separate from permission to distribute. Each track can also be supplied in an authorized local build under public/audio/andean-wind.mp3 and public/audio/los-siripi-taquirari.mp3. Both raw assets are excluded by gitignore. No media is included in this commit; the Andean MP3 could not be downloaded from the environment, and Taquirari is not cleared. Do not add either asset to public Git history. No hotlinks. Missing recordings produce a visible status and silence rather than the rejected oscillator score. Puzzle cues remain synthesized and music ducks during them.

The initial player loops recordings, switches by scene, supports volume, mute and page visibility; seamless edited loops and crossfades are follow-up work, as are audio listening review and physical iOS testing. The existing track finishes with a fade, so simple looping is not guaranteed seamless.

Before release, retain written permissions and license evidence, approve edits and credits, and verify every distributed file against the rights manifest. No release approval or public deployment.

## S03 interim soundtrack
User supplied Flute of the Andean Wind and approved it as the sole current score. All scenes map to it, without restarting at scene changes. Taquirari remains a future candidate, not loaded or distributed. The supplied MP3 is used only in a private integrated game preview, not committed to the public repository. Credit Otomusu; the site allows game BGM use but not redistribution as a standalone material. A local file picker remains available. Public deployment needs a final license review. No crossfade needed between identical recording selections.
