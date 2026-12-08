# A work in progress. With documentation.

**Unexpected Company** adds a 6.25-second prelude. Blackout and searching eyes lead to a quiet eye-contact hold at 3.80 seconds, a gasp at 4.08, and a mouth zoom from 5.10 to 6.25. The table below uses times relative to the following 48-second typography film.

| Scene | Start | End | Duration | Final reading beat |
| --- | ---: | ---: | ---: | --- |
| Oh. A Visitor. | 0:00 | 0:04.25 | 4.25 s | The arrow draws into the visitor notification |
| The Introvert Paradox | 0:04.25 | 0:08.5 | 4.25 s | “The irony is not lost on me.” |
| The Name Reveal | 0:08.5 | 0:12.75 | 4.25 s | Centered calligraphy, with stars in their own rows |
| The Credentials | 0:12.75 | 0:17 | 4.25 s | Centered title stack and Overthinking.app |
| The Problems | 0:17 | 0:21 | 4 s | Repeated text settles into the flowchart |
| Professional Credibility | 0:21 | 0:26 | 5 s | Centered editorial montage, then the receipts |
| The Hobbies | 0:26 | 0:31.5 | 5.5 s | Each illustrated hobby has its own beat |
| The Human Part | 0:31.5 | 0:36 | 4.5 s | Open calligraphy and a separate heart band |
| Open Tabs | 0:36 | 0:40 | 4 s | Tab buildup gives way to a held system message |
| The Three Worlds | 0:40 | 0:44 | 4 s | Three interactive folders and a held aside |
| The Signature | 0:44 | 0:48 | 4 s | Two-line display headline, italic tagline, drawn asterisk |
| Desktop | 0:48 | | | Folder positions resolve into the desktop navigation |

Scene starts, typography entrances, and sound accents live in `js/intro-storyboard.js`. The player handles autoplay, navigation, motion preferences, and the desktop handoff in `js/intro.js`.

Open `http://127.0.0.1:5173/?intro=inspect` for the development-only inspector. It provides scene selection, completed reveal, timeline scrubbing, cue timestamps, and type and doodle guides. The inspector stays silent and loads only on loopback with the explicit query.
