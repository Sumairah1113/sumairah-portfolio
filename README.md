# Sumairah Rahman’s portfolio

This is a build-free HTML, CSS, and JavaScript site. GitHub Pages serves the
repository root, and the existing CNAME specifies sumairahrahman.com.

## Local preview

Run this command from the project directory and open
[the academic page](http://127.0.0.1:5173/academic/).

```sh
python3 -m http.server 5173 --bind 127.0.0.1
```

| Route | Contents |
| --- | --- |
| `/` | Desktop, three world folders, dock, and 54.25-second cinematic intro (6.25-second prelude and 48-second typography sequence) |
| `/academic/` | Research interests, featured project, education, notebook, and CV/contact access |
| `/academic/research/mind-the-gap/` | Graduate transit equity project |
| `/professional/` | Initial experience and software project summaries |
| `/about/` | Initial personal introduction |

The portfolio shares tokens in `css/typography.css`. Instrument Serif Italic
is the expressive face, with system sans-serif for display and body text and
system monospace for technical labels. Instrument Serif is served via Google
Fonts under the SIL Open Font License. System fallbacks work offline.
The desktop keeps its window controller in `index.html`. The intro plays on fresh homepage visits and reloads. Returning from a portfolio
route or using reduced motion opens the desktop directly. The visual timeline
lives in `js/intro-storyboard.js`, `js/intro.js`, and `css/intro.css`. Its provisional original score and effects are
rendered locally by `js/intro-score.js`, so there is no audio file download.
If audible autoplay is blocked, a permitted interaction starts playback at
the current point in the film. Visitors can mute, pause, skip, or replay from the desktop.

## Add research material

Use the Mind the Gap page as the starting point for a new case study. Copy its
route directory under `academic/research/`, update the canonical URL and social
metadata, and add a link from the academic index. Use the existing overview and
materials sections to document the question, dataset, methods, experimental
design, results, limitations, individual contributions, lessons, and next
steps as evidence becomes available.

Store approved research visuals by project under `assets/academic/`. Add an
approved academic CV PDF there, then replace the request link in
`academic/index.html` with inline viewing and download links. Keep source
reports and personal or confidential files out of the site until cleared for
public release.

## Review order

1. Review the academic letter, proposed questions, education, case-study facts,
   and email. Add the approved CV and the cleared Mind the Gap materials.
2. Refine the kinetic introduction and desktop before expanding the professional
   case studies and personal collection with authentic assets.
3. Complete browser and accessibility checks before reviewing a GitHub Pages
   deployment separately.

See [the creative brief](CREATIVE_BRIEF.md), [design system](DESIGN_SYSTEM.md),
[storyboard](STORYBOARD.md), [sound direction](SOUND_DESIGN.md), and
[voice guide](MICROCOPY.md).

For local motion review, add `?intro=inspect` to the homepage URL. The inspector shows scene, time, cue markers, and optional typography and doodle guides.

Open `http://127.0.0.1:5173/?intro=prelude` to preview only Unexpected Company with audio and replay. This entry point is available only on loopback.

Desktop folders use `css/folders.css` and `js/folders.js`. Follow the actual links to review the cross-page transition. With reduced motion, folders navigate directly.

## Desktop wallpaper

The collage uses the 18 approved WebP images in `assets/wallpaper/`.
Update titles, alternative text, captions, and focal points in
`assets/wallpaper/wallpaper-manifest.json`. The desktop and mobile grid
areas are in `js/wallpaper-memories.js`. SafeHood retains its naturally
grayscale appearance.

The preview uses sanitized copies of the graduation and energy-drink photos
to cover the certificate text and laptop dashboard. Keep unredacted originals
outside the repository.
