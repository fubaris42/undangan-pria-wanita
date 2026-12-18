# Third-party notices

This project bundles the following third-party software and typefaces. Nothing here transfers ownership of those works.

## Typefaces

- **Cormorant Garamond** by Christian Thalmann / Catharsis Fonts. Self-hosted Latin variable subsets in `assets/fonts/cormorant-roman.woff2` and `assets/fonts/cormorant-italic.woff2`, sourced from Google Fonts. Licensed under the SIL Open Font License, Version 1.1.
- **Plus Jakarta Sans** by Tokotype. Self-hosted Latin variable subset in `assets/fonts/jakarta.woff2`, sourced from Google Fonts. Licensed under the SIL Open Font License, Version 1.1.
- **DM Mono** by Colophon Foundry. Self-hosted Latin subsets in `assets/fonts/dm-mono-400.woff2` and `assets/fonts/dm-mono-500.woff2`, sourced from Google Fonts. Licensed under the SIL Open Font License, Version 1.1.
- **Al-Diwani Al-Majd** by Mohammed Isam. Self-hosted WOFF2 in `assets/fonts/al-diwani-al-majd.woff2`; the source TTF in `scripts/fonts/al-diwani-al-majd/` is a build input used to outline the Diwani calligraphy phrases into SVG paths. Downloaded from arfonts.net, whose bundled `ABOUT.txt` states that no precise licence is known and the font is used at the user's own risk. **Licensing is unverified: confirm permission or replace this face with a clearly licensed alternative before public release.**
- **Samt 7017**. Self-hosted WOFF2 in `assets/fonts/samt-7017.woff2`; source TTF and `ABOUT.txt` in `scripts/fonts/samt-7017/`. Downloaded from arfonts.net with the same unclear-licensing notice. Used for readable Arabic lines. **Licensing is unverified: confirm permission or replace before public release.**
- **Layla Diwani** by Mohammed Isam (Layla font project, v2.0). Copyright 2014 to 2017 Mohammed Isam. Licensed under the SIL Open Font License, Version 1.1. The file `scripts/fonts/LaylaDiwani.ttf` and its licence/FONTLOG files are retained from an earlier build iteration; the current calligraphy generator does not reference it, and it is never loaded by the website.

The SIL Open Font License permits use, study, modification, and redistribution provided the font is not sold by itself and the licence notice accompanies it.

## JavaScript libraries

- **GSAP 3.15.1** and **ScrollTrigger** (local copies in `assets/vendor/gsap.min.js` and `assets/vendor/ScrollTrigger.min.js`). Copyright GreenSock, Inc. Distributed under the GreenSock standard licence; review https://gsap.com/standard-license/ for your use case.
- **Lenis 1.3.31** (local copy in `assets/vendor/lenis.min.js`). Copyright Darkroom Engineering. Licensed under the MIT License; see https://github.com/darkroomengineering/lenis.

The WebGL background field (`assets/js/field.js`) is original code written for this project and uses no third-party graphics library.

## Media and vector inputs

- **Nasheed**: *"Ya Sakan Al-Nafs Wa Ma'manaha"* by Dr. Mohamed Maghawry, video ID `Xn4IdApc2CY` on YouTube. Playback is embedded through the official YouTube IFrame API. No audio file is downloaded, extracted, or redistributed by this project, and the HUD visualiser does not access the audio stream. Confirm the rights holder's permission for public embedding before publishing.
- **Google Maps**: the Acara section embeds Google Maps via its public `output=embed` endpoint. Map tiles, geocoding, and terms of use are Google's; no map data is redistributed by this project.
- **Geometric rosette**: `assets/svg/rosette.svg` is a minified adaptation of a supplied ornament (`svgs/g913.svg`, not redistributed), used as a low-opacity vector mask. The other supplied ornaments, calligraphy JPGs, and flower photos/AVIF were reference inputs only and are not part of this repository.
- **Botanicals, calligraphy placements, and monogram frame**: generated for this build by the scripts in `scripts/`. Calligraphy phrase paths are outlined from Al-Diwani Al-Majd; the monogram letterforms are outlined from Cormorant Garamond.

## Content

Names, parents, dates, venues, addresses, contact person, bank details, guest greeting, and the `.ics` metadata are set for Tri Widiyanto and Tri Widiyaningsih in `assets/js/content.js` and `src/index.html`. Confirm all details with the family before sharing the invitation widely.
