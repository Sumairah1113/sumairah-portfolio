# Sound design

The current soundtrack is an **original, provisional** Web Audio composition. It uses synthesized plucks, bass, percussion, and interface accents. It contains no third-party samples or tracks.

| Time | Direction and cues |
| --- | --- |
| 0–3 | Isolated tap, bass impact, notification |
| 3–7 | Plucked groove, scale accent, pencil-like ticks, punchline rest |
| 7–11 | Rising flourish, name arrival, dry annotation |
| 11–15 | Four escalating impacts, application pop |
| 15–19 | Repeated bass hits, stutter, flowchart ticks |
| 19–23 | Full groove and editorial accents |
| 23–28 | Playful high accents and a brief rest |
| 28–32 | Warm melodic figure and heart accent |
| 32–36 | Accelerating tab clicks and a pause |
| 36–39 | Three tonal folder landings and a punctuation hit |
| 39–42 | Brand impact, calligraphic flourish, desktop resolution |

Scene-relative accents are defined beside visuals in `js/intro-storyboard.js`. The score is mixed to one buffer with conservative levels. Once playback is permitted, the audio clock drives the picture. Until then, animation uses a visual clock. Pause and hidden tabs stop playback, and resume starts at the held position. Skip, completion, and replay clean up the active source.
