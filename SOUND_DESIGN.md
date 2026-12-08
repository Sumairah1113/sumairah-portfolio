# Sound design

The current score uses original Web Audio plucks, bass, percussion, and interface accents. The prelude also uses [“Female Gasp.wav” by nicklas3799](https://freesound.org/people/nicklas3799/sounds/467348/), licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The project bundles the published compressed preview, adjusts its playback gain, and places it at 4.08 seconds in the mix.

The 6.25-second prelude has no backing music. Eye pops and short searching phrases give way to silence from 3.80 to 4.08 seconds. The recorded gasp lands with the opening mouth. The zoom whoosh begins separately at 5.10 seconds. The table below is relative to the start of the existing 48-second typography sequence, which follows at 6.25 seconds.

| Time | Direction and cues |
| --- | --- |
| 0:00–0:04.25 | Isolated tap, bass impact, visitor notification |
| 0:04.25–0:08.5 | Plucked groove, headline accents, brief rest |
| 0:08.5–0:12.75 | Rising flourish, name arrival, dry annotation |
| 0:12.75–0:17 | Four separately timed title hits and application pop |
| 0:17–0:21 | Repeated bass hits, stutter, flowchart tick |
| 0:21–0:26 | Full groove and seven editorial accents |
| 0:26–0:31.5 | Staggered high accents and reading room for the punchline |
| 0:31.5–0:36 | Warm, sparse melodic figure with a heart accent |
| 0:36–0:40 | Rapid tab clicks, a rest, and a system notification |
| 0:40–0:44 | Three tonal folder landings and a punctuation hit |
| 0:44–0:48 | Brand impact, asterisk flourish, desktop resolution |

The 48-second score is newly arranged at the original 120 BPM. Scene-relative accents live beside visual cues in `js/intro-storyboard.js`. The score is mixed to one buffer with conservative levels. When permitted, the audio clock drives the picture. Until then, the visual clock tracks elapsed time. Pause and visibility changes hold the position. Skip and completion stop the active source. Replay starts from the beginning.
