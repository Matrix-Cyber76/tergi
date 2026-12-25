# Self-hosted interface fonts

The website's DOM/CSS fonts are served from this directory on the same origin. No browser request to Google Fonts or fonts.gstatic.com is needed for these @font-face rules.

Families and variable weights:
- DM Sans: normal, weights 400–700; Latin and Latin Extended subsets.
- Manrope: normal, weights 400–800; Latin and Latin Extended subsets.
- Noto Sans Georgian: normal, weights 400–800; Georgian, Latin and Latin Extended subsets.

The font-family choices and all design rules after the old top-level CSS import were preserved. Unicode ranges and variable weight declarations are copied from the official stylesheet. Other scripts use local system-font fallbacks; no external fallback web font is introduced.

Official distribution stylesheet, fetched 2026-11-21:
https://fonts.googleapis.com/css2?family=DM+Sans:wght@400..700&family=Manrope:wght@400..800&family=Noto+Sans+Georgian:wght@400..800&display=swap

Primary documentation:
https://developers.google.com/fonts/docs/css2

All three families use SIL Open Font License 1.1. Full licence and copyright notices:
- OFL-DM-Sans.txt, from https://raw.githubusercontent.com/google/fonts/main/ofl/dmsans/OFL.txt
- OFL-Manrope.txt, from https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/OFL.txt
- OFL-Noto-Sans-Georgian.txt, from https://raw.githubusercontent.com/google/fonts/main/ofl/notosansgeorgian/OFL.txt

manifest.json records the exact versioned official fonts.gstatic.com URLs, file sizes, and SHA-256 hashes of every copied WOFF2. Files are unchanged from upstream; only the CSS src URLs were changed to same-origin paths.

Seven WOFF2 subsets total 175,036 bytes. Browsers download only the subsets needed by the displayed text. No paid account, inference service, API key, analytics or third-party font request is introduced.
