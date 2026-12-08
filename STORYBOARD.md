# A work in progress. With documentation.

| Scene | Start | End | Duration | Final reading beat |
| --- | ---: | ---: | ---: | --- |
| Oh. A Visitor. | 0:00 | 0:05 | 5 s | The arrow draws into the visitor notification |
| The Introvert Paradox | 0:05 | 0:11 | 6 s | “The irony is not lost on me.” |
| The Name Reveal | 0:11 | 0:17 | 6 s | Centered calligraphy, with stars in their own rows |
| The Credentials | 0:17 | 0:23 | 6 s | Right-aligned title stack and Overthinking.app |
| The Problems | 0:23 | 0:28 | 5 s | Repeated text settles into the flowchart |
| Professional Credibility | 0:28 | 0:35 | 7 s | Left-aligned editorial montage, then the receipts |
| The Hobbies | 0:35 | 0:42 | 7 s | Each illustrated hobby has its own beat |
| The Human Part | 0:42 | 0:48 | 6 s | Open calligraphy and a separate heart band |
| Open Tabs | 0:48 | 0:54 | 6 s | Tab buildup gives way to a held system message |
| The Three Worlds | 0:54 | 0:59 | 5 s | Three interactive folders and a held aside |
| The Signature | 0:59 | 1:04 | 5 s | Two-line display headline, italic tagline, drawn asterisk |
| Desktop | 1:04 | | | Folder positions resolve into the desktop navigation |

Scene starts, typography entrances, and sound accents live in `js/intro-storyboard.js`. The player handles autoplay, navigation, motion preferences, and the desktop handoff in `js/intro.js`.

Open `http://127.0.0.1:5173/?intro=inspect` for the development-only inspector. It provides scene selection, completed reveal, timeline scrubbing, cue timestamps, and type and doodle guides. The inspector stays silent and loads only on loopback with the explicit query.
