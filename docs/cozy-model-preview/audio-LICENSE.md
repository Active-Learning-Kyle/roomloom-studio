# Soundtrack and entrance sound credits — Detail 26.28

* [Amberlight](https://www.scottbuckley.com.au/library/amberlight/) by Scott Buckley — opening / preparation and live house preview.
* [Echoes Of Home](https://www.scottbuckley.com.au/library/echoes-of-home/) by Scott Buckley — hamster habitat.
* Both full mixes are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). Downloaded directly from the composer's official pages; see [Scott Buckley Music Library](https://www.scottbuckley.com.au).
* These browser distribution files are re-encoded stereo MP3s at their original playback speed, with five gain levels (12/24/50/75/100%). No excerpts, tempo change or musical edit of the source mix. The re-encoding recipe is `tools/prepare-cozy-scene-music.py`. The game loops these complete mixes.
* B doorbell is an independent original two-note synthesized game sound, not Amberlight or an excerpt of either Buckley track.
* In Detail 26.26 the doorbell button animates without a hand model. During the bell the identical approved piano asset is prepared while paused at time zero, and playback begins only after arrival. No recording, gain variant, tempo, or licensing change.
* Inside the house the previously approved piano recording is unchanged. Its earlier authorization and render details follow.


## Current owner-recorded entrance cues (26.28)

* `entry-owner-bell-r28.wav` and `entry-owner-gate-r28.wav` are edited recordings supplied by the project owner with explicit permission to distribute the effects as part of Cozy Room. The private source videos are not distributed. No broader license to redistribute the owner's recordings is granted; they do not inherit the MIT license.
* The doorbell is the original recorded two-tone sound with the recording's chime resonances retained and unrelated handling/room noise removed. The gate contains only the actual latch and slide portions, with the gap removed, mild noise reduction, gain and edge fades. Both use compact mono PCM WAV (24 kHz). No generated substitutes or changes to the sound pitch. The doorbell camera and iron-gate slide are timed to the edited durations.
* The original 26.27 licensed wooden-door recording, its attribution and the three background music tracks are unchanged. The original 26.27 synthesized chime and CC0 gate clip remain available only in release history, not used by the 26.28 entry.

## Entrance recordings (26.27; wooden door remains in use)

* `entry-iron-gate-r27.wav`: [Iron Door](https://opengameart.org/content/iron-door), by **themightyglider** ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)), derived from [open the iron door.wav](https://freesound.org/people/forseti1121/sounds/319324/) by **forseti1121** (CC0). Downloaded the original OGA Ogg; recoded to mono PCM WAV 24 kHz, with high/low-pass filtering, gain reduction, a short tail fade and 1.24× pitch-preserving tempo to fit the gate motion.
* `entry-wood-door-r27.wav`: [Creaky light wooden door](https://opengameart.org/content/creaky-light-wooden-door) by **fractilegames**, [Creative Commons Attribution 3.0 Unported (CC BY 3.0)](https://creativecommons.org/licenses/by/3.0/). Recorded wooden cabinet door opening and closing; the opening portion (0–1.72 s) is extracted, pitch-preservingly accelerated to 2×, filtered, gain-adjusted, trimmed/faded and recoded to mono PCM WAV 24 kHz. Attribution and license links also appear in the game's music settings.
* Both sound effects are separate from the music and do not inherit the MIT code license. In 26.27 they played once at the respective leaf opening; in 26.28 the wood-door recording remains in use and the gate has been replaced by the owner recording. No third-party audio service is called during gameplay.
* The exact existing piano MP3s (including original tempo and five gain levels) remain unchanged. The piano is no longer connected to a Web Audio media-element graph; it starts unmuted and explicitly rewound in the native player only after the room camera and editor are ready. There is no additional fade-in or early silent playback.

# Piano Theme · 鋼琴配樂

The latest piano performance recording was supplied by the project owner. On 2026-12-08 the project owner explicitly confirmed authorization to publish both the composition and recording as background music in the public Cozy Room GitHub repository and website. The performer/composer has not supplied a public credit name, so no name is invented. The current published loop uses the same authorized recording, pitch-preserving 0.8x tempo, 44.1 kHz mono, 73.326825 seconds, 1.6-second overlap and 0.45-second fades at the loop edges, with five gain levels. The prior 58.752-second render remains in release history. The raw source recording is not included. This permission covers distribution in Cozy Room; it is not a grant of broader third-party redistribution or a claim that the recording inherits the MIT code license.

The prior soundtrack remains documented below for historical versions.

## Previous soundtrack: Garden Breeze · 庭院微風

Original 16-bar Cozy Room composition at 84 BPM, approved for publication by the project owner.
The music, MIDI-style note score and arrangement were independently created for this project;
no melody, recording, or asset from another game or song was used.

The executable score and rendering recipe are in [tools/compose-garden-breeze.py](../../tools/compose-garden-breeze.py).
Audio was rendered with FluidSynth and the **TimGM6mb** instrument soundfont (© 2004 Tim Brechbill,
2010 David Bolton, licensed under GPL-2; see the [Debian package copyright](https://packages.debian.org/stable/timgm6mb-soundfont)
and [upstream source](https://github.com/musescore/musescore-old/commit/90c33ef9d87b3f5ff92efd3b07d89eb455fb1fef)).
The [GPL version 2](https://www.gnu.org/licenses/old-licenses/gpl-2.0.html) terms for the soundfont are
preserved. The repository contains the rendered music and original composition script, not the
soundfont file or any private source recordings.

Five gain variants (12/24/50/75/100%) preserve the same score and cycle length;
each decodes to 2,016,000 stereo PCM samples at 44,100 Hz, exactly 64 beats / 45.714285714 s.
