# Design system

| Role | Color |
| --- | --- |
| Signature | Midnight navy `#101D38` |
| Research and motion | Oxford blue `#304E80`, powder blue `#C8DDF1` |
| Builder | Bottle green `#193F35`, sage `#A8B8A0` |
| Human | Chocolate brown `#51382D`, butter yellow `#F8E6A0` |
| Reading surfaces | Warm ivory `#FAF6ED`, ink `#24282D` |

| Role | Family | Use |
| --- | --- | --- |
| Display | System sans-serif, bold | Main headings, folder titles, and statements |
| Expressive | Instrument Serif Italic | Tagline, asides, and expressive headings |
| Body and controls | System sans-serif | Paragraphs, navigation, and buttons |
| Technical | System monospace | System labels, notifications, and document labels |

The shared typography tokens are in `css/typography.css`. Instrument Serif Italic is served under the SIL Open Font License. The cinematic intro retains its existing typography and timing.

Desktop folders expose illustrative document layers at rest. Hover and keyboard focus fan the documents in place. A regular activation expands the lead document from its rendered rectangle into the linked world's opening color. Standard link modifiers and reduced-motion navigation are preserved. The sequence includes quiet paper cues on activation, with the intro's mute preference respected.

The prelude's exact eye paths also appear as decorative, brief reactions on the desktop, the three world pages, and the 404 page. The eye motif never blocks a link or carries essential information.

The Thinker uses a navy editorial opening and notebook disclosures. The Builder uses a green work log and an experience timeline. The Human uses warm paper and an expandable collection of offline interests.

Keep decoration out of the accessibility tree. Use visible focus rings, static text equivalents, and responsive type. Motion uses masking, translation, scale, and spring overshoot. Honor reduced motion with a direct desktop and an optional static introduction.
