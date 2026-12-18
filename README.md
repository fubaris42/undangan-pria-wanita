# Tri Widiyanto & Tri Widiyaningsih, Undangan Pernikahan Digital

A zero-raster, brutalist-editorial Islamic wedding invitation built as a static site. No photographs are used anywhere on the page. Every visual is either a hairline SVG botanical, a bespoke Diwani calligraphy path, a generated rosette, or a live WebGL shader field.

The design concept is **MIHRAB / 01** in a **Dark Moss Green** theme: the earlier quiet "Mihrab Garden" idea pushed into an editorial system. Warm alabaster (`#F2F0E6`), dark moss (`#243326`) with raised forest slate (`#2E4031`) surfaces, deep moss-black ink (`#162118`), sage mist (`#A8B8AA` on dark, `#4A5C4D` on light), and a single burnt terracotta highlight (`#E06D46`) reserved for interactive and active states. Surface states (`[data-tone]` / `[data-surface]`) bind explicit foreground/background token pairs with synced 0.35 s colour transitions, `color-scheme: dark light` plus `<meta name="darkreader-lock">` protect the palette from Dark Reader double-inversion, and a `forced-colors` fallback covers system high-contrast modes. Oversized Cormorant Garamond display type sits against 10–12 px DM Mono metadata, Plus Jakarta Sans body copy, and Al-Diwani Al-Majd / Samt 7017 Arabic.

## Run locally

```bash
python3 -m http.server 4173
# open http://127.0.0.1:4173/
```

There is no bundler or runtime dependency. The site loads GSAP 3.15.1, ScrollTrigger, Lenis 1.3.31, and its fonts from local files under `assets/`. Runtime network requests are limited to the YouTube IFrame API for the nasheed and the Google Maps embed in the Acara section, so the invitation needs internet access for sound and map tiles.

QA shortcut: append `?opened=1` to skip the first-visit threshold overlay. The threshold is shown once per browser session otherwise.

Guest personalisation: append an editable query string to the link — `?kepada=Nama%20Tamu` (also accepts `?to=`, `?nama=`, `?untuk=`). The name appears as "Kepada Yth." on the cover and in the hero; without it the fallback is "Bapak/Ibu/Saudara/i". Example: `https://fubaris42.github.io/undangan-pria-wanita/?kepada=Bapak%20Budi%20Santoso`.

## Deploy

**GitHub Pages** — https://fubaris42.github.io/undangan-pria-wanita/ is served from the `main` branch root. Every push to `main` deploys as-is — there is no build step, and `.nojekyll` disables Jekyll processing.

**Cloudflare Workers (static assets)** — https://undangan-pernikahan.fubar3-14is42.workers.dev/ is served from the same files:

```bash
wrangler deploy
```

`wrangler.jsonc` names the worker and points `assets.directory` at the repo root; `.assetsignore` keeps dev files (`.git`, `src/`, `scripts/`, docs, config) out of the upload so only the site is public.

## What is on the page

1. **Threshold** — a deep-moss cover with a pen-drawn Diwani *Bismillah*, the couple's names, date, the guest greeting ("Kepada Yth."), a 0 to 100% counter, and the "Buka Undangan" button. The reveal runs about 2.5 seconds, then a three-panel veil lifts the cover into the hero.
2. **01 — Pembuka (Hero)** — the alabaster opening scene with guest greeting, oversized names, Diwani *"يا سكن النفس ومأمنها"*, one sentence, two actions, and the layered mihrab garden with pointer, scroll-velocity, and scroll-parallax motion.
3. **02 — Perjanjian** — a pinned, dark moss scene. Hairline vines grow down both margins, the Ar-Rum 21 excerpt draws itself in Diwani paths, the stanza reveals line by line, a kinetic word band slides across the background, and a progress rail tracks the scroll.
4. **03 — Mempelai** — the rosette inside an almond-and-dot ring, surrounded by orchid, jasmine, olive, and eucalyptus sprays, with a central *mawaddah* calligraphy draw and both names, parents, and villages.
5. **04 — Tiga doa** — pinned horizontal panels for *Sakinah*, *Mawaddah*, and *Rahmah*, each with its own calligraphy draw and letter animation, ending on the coda "Dengan halal-Nya Allah kita dipersatukan." Below 60.01rem (and under reduced motion) the panels stack vertically.
6. **05 — Acara** — Akad Nikah on Rabu Pon, 6 Januari 2027 and Syukuran on 3–5 Januari 2027 at Kediaman Bpk. H. Misdi Mujianto, Pesayangan, Penanggungan, Wanayasa, Banjarnegara; two event rows with all-day `.ics` calendar export, Google Maps direction links, and a tabbed Google Maps embed for Akad / Syukuran with a FLIP-animated tab ink, a clip wipe between maps, and a schematic fallback card.
7. **06 — Penutup** — *Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair* drawn in Diwani, translation, names, two info cards (Lokasi with Google Maps link, Amplop digital BRI with a copy-account-number button), date, nasheed credit, and "Made with love by Otong".

## Design and motion system

- **WebGL field** (`assets/js/field.js`) — a fixed, full-viewport raw WebGL canvas behind the content. A single fragment shader draws domain-warped contour ribbons, a pointer lens/ripple with an ember glow, scroll-velocity warp, film grain, and a light/dark palette blend. Scene changes (`data-tone`) cross-fade the palette; scroll and pointer velocity feed shader uniforms. Rendering is capped at 2× DPR and ~2.3 megapixels, uses a single full-screen triangle, and stops when the page is hidden. Under reduced motion it renders one static frame. If WebGL is unavailable, `no-webgl` is added to `<html>` and a CSS gradient fallback takes over.
- **Kinetic layer** (`assets/js/kinetic.js`) — splits `data-kinetic` headings into lines, words, and characters with masked reveals; decodes navigation labels with a scramble effect; skews and stretches display type with scroll velocity; drives magnetic button pulls; renders the three-panel veil transition used for opening the invitation and jumping between scenes; and positions the map tab ink with FLIP.
- **Scroll choreography** (`assets/js/app.js`) — Lenis inertia is driven from GSAP's ticker, with scroll velocity passed to the kinetic layer and WebGL field. ScrollTrigger handles the pinned covenant and horizontal oaths timelines, reveals, wipes, calligraphy draws, and scene tracking. Scene tracking updates the WebGL tone, the active nav item, the scene tag/HUD, and the `is-deep` cursor state.
- **GPU-first rules** — animations stay on `transform`, `opacity`, `clip-path`, and shader uniforms. Initial hidden states that GSAP animates are set from JavaScript, not CSS transforms.
- **Veil transitions** — nav clicks and the threshold button play an ink/accent/paper panel wipe with a scene label; the destination jump happens at the covered midpoint so there is no visible hard cut.

## Files

```
index.html                  assembled production page (open this)
src/index.html              editable HTML source with {{tokens}}
src/generated/*.json        generated calligraphy and botanicals
assets/css/styles.css       design tokens, layout, motion, reduced-motion rules
assets/fonts/*.woff2        self-hosted Cormorant Garamond, Plus Jakarta Sans, DM Mono,
                            Al-Diwani Al-Majd, Samt 7017
assets/js/content.js        editable facts: couple, events, .ics, maps, gift, audio
assets/js/audio.js          hidden YouTube player, 1.5 s fades, HUD cadence
assets/js/calligraphy.js    stroke-dashoffset pen-mask + contour engine
assets/js/botanicals.js     hero sway, pointer + scroll-velocity parallax
assets/js/petals.js         2D canvas petal drift inside the hero garden
assets/js/field.js          WebGL shader background and fallback handling
assets/js/kinetic.js        text splitting, scramble, velocity distortion, veil, FLIP, magnetism
assets/js/app.js            threshold, Lenis, ScrollTrigger, scenes, map tabs, guest query, copy button, cursor
assets/svg/favicon.svg      vector favicon
assets/svg/rosette.svg      vector rosette adapted from a supplied ornament
assets/vendor/*.min.js      GSAP, ScrollTrigger, Lenis (local copies)
scripts/                    reproducible generators and requirements
```

## Editing the invitation

All copy and live data live in `src/index.html` and `assets/js/content.js`. Change the source, then reassemble:

```bash
python3 scripts/assemble.py
# or rebuild generated vector art first:
bash scripts/build_all.sh
```

`build_all.sh` needs Python 3.11+ and `pip install -r scripts/requirements.txt`. It is only required when changing vector art or re-running the assembly; the shipped `index.html` is already complete.

### Live details

`assets/js/content.js` holds every personal fact bound into the page:

- Couple names, parents, and villages (`couple`), date labels, page title, and meta description.
- Events (`events.akad`, `events.syukuran`): label, date label, venue, address, hosts, `mapQuery` (Google Maps embed and directions), optional `directionsUrl`, and `.ics` metadata. Both current events are all-day (`allDay: true`, `start`/`end` as `YYYY-MM-DD` with an exclusive end date). For a timed event set `allDay: false` and use ISO datetimes with UTC offset, e.g. `2027-01-06T09:00:00+07:00`.
- Footer information: `mapsUrl`, `gift` (bank, formatted and raw account numbers, account name), and `credit`.
- The nasheed is the public YouTube video `Xn4IdApc2CY` by Dr. Mohamed Maghawry. Confirm permission and regional availability with the rights holder before publishing this invitation publicly.

### Guest link, map and gift details

The guest greeting is read from the link query param (`?kepada=` preferred; `?to=`, `?nama=`, `?untuk=` also accepted), whitespace-collapsed and capped at 80 characters, and rendered as plain text. Both the cover and the hero show it.

The footer "Lokasi" card links to `mapsUrl`; the "Amplop digital" card shows the bank, account number, and holder with a "Salin nomor rekening" button (Clipboard API with an `execCommand` fallback and a polite live-status message).

### Soundtrack and HUD

The audio controller loads the YouTube IFrame API, keeps a hidden player off-screen, and starts it in the same click that opens the invitation. Volume fades over 1.5 seconds in both directions. The HUD bars animate only while the player is in its playing state and settle to a low rest when silent.

Cross-origin YouTube audio samples are not available to the page, so the HUD follows the player's real play state, clock, and volume envelope rather than analysing the vocal signal. If YouTube is blocked or the video is unavailable, the HUD shows a dimmed, disabled state; the invitation still works completely without sound.

## Accessibility and resilience

- `prefers-reduced-motion: reduce` removes Lenis inertia, pinning, horizontal oath panels, veil transitions, reveals, wipes, calligraphy drawing, shader motion, petals, botanicals, and the custom cursor. The threshold becomes static and ready immediately, headings render unsplit, and the WebGL field draws a single static frame.
- Touch and coarse pointers get no magnetic cursor or hover-only behaviour; pointer moves on touch feed the shader through touch events instead, and device orientation feeds it where available.
- Without WebGL the shader canvas is hidden and a CSS gradient fallback plus dark-section gradients keep every scene legible.
- Without JavaScript the threshold is hidden, all calligraphy, botanicals, map, copy, and footer details are visible, and the static guest fallback is shown.
- While the threshold is open, the rest of the page is marked `inert` and scrolling is locked. A 7-second inline safety timer prevents the threshold from trapping visitors if a script fails to load.
- All controls have instant `:focus-visible` rings, 44 px minimum targets, and a polite live status for copy and audio messages, and a skip link.
- The page has no `<img>` elements with raster sources. The only `url()` images are local SVG paths used as CSS masks.

## Verification

Checked in headless Google Chrome (SwiftShader WebGL) against the local static server:

- Threshold flow: count-up, button enable, click → veil → hero, `inert`/scroll lock release, `sessionStorage` opened flag, audio start, and hero entrance.
- Navigation: anchor click plays the veil, jumps to the scene top, updates the scene tag, active nav item, and light/dark tone; map tabs switch the ink position, iframe source, title, caption, and panel clip wipe.
- Guest link: `?kepada=` and `?to=` render the guest name on the cover and hero; the fallback "Bapak/Ibu/Saudara/i" appears when no query is present.
- Footer details: maps link, BRI account number with copy button (Clipboard API / `execCommand` fallback message), and credit line.
- Calendar export: captured the generated `.ics` blobs for Akad (2027-01-06) and Syukuran (2027-01-03 → 2027-01-06, exclusive end) and checked the all-day fields and CRLF folding.
- Layout checks from 1440 to 375 px: no horizontal overflow or clipped names, mobile menu toggle, vertical oath fallback, and scene tag / HUD spacing.
- Reduced-motion emulation: static threshold, no veil/Lenis/pins, all reveals and calligraphy visible, static shader frame.
- WebGL-disabled run: `no-webgl` fallback active, content legible on light and dark scenes.
- Zero console errors in all runs.

Not verified here: real-GPU frame rate, physical iOS/Android hardware, Safari/Firefox, live YouTube playback, and Google Maps tile loading on real networks. Test those on target devices before launch.

## Credits and licences

Site made with love by Otong. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The short version: Cormorant Garamond, Plus Jakarta Sans, and DM Mono are self-hosted from Google Fonts under the SIL Open Font License; GSAP and Lenis are local copies under their respective licences; the Diwani calligraphy is outlined from Al-Diwani Al-Majd by Mohammed Isam; Al-Diwani Al-Majd and Samt 7017 web fonts were downloaded from arfonts.net with **unclear licensing** — confirm or replace them before publishing. All botanical and monogram SVG art was generated for this build.
