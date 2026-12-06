# GEM1070 Individual Service Portfolio · website

Live: https://ozhailybay.github.io/gem1070-portfolio/

Static one-page site. No build step: `index.html`, `styles.css`, `main.js`, `assets/`.

## Preview locally

```bash
python3 -m http.server 4391 --directory projects/gem1070-portfolio
```

Then open http://localhost:4391

## Publish

Hosted on GitHub Pages from `main` / root of `ozhailybay/gem1070-portfolio`. To update the live site, commit and push:

```bash
git add -A && git commit -m "Update site" && git push
```

Pages rebuilds in about a minute.

## Before submitting

1. Share the Google Drive folder with the lecturer as Viewer (the two "click here" links and "All final files" point there).
2. Paste the site link into line 3 of the Word file ("Online portfolio: ...").
3. AI Query List row 6 (site building) is on the site; add the same row to the Word appendix and check its wording.

## Rules kept

- Essay text identical to `portfolio.md` (628 words; only straight quotes set as typographic quotes).
- Figure 1 shown at its full 16:9 frame, not cropped.
- HKNME concert photos credited "Photo: HKNME".
- "Words: 628", References and the AI statement at the end.
- `noindex` meta tag: the page will not appear in search engines.
