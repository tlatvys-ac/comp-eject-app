# comp-eject-app

Download page for **Comp Eject** (an After Effects plugin: select comps, choose
File > Comp Eject…, and get `<Name>/<Name>.aep` with only those comps plus
`<Name>/Assets/` with copies of every file they use), to be served by GitHub
Pages at https://tlatvys-ac.github.io/comp-eject-app/. Releases on this repo
carry the downloads: `CompEject-<v>-mac.pkg` and `CompEject-<v>-win-setup.exe`.
The plugin source lives in the separate `CompEject` repo.

Built to the shared download-site rules (reference:
`refractlab-app/index.html`; closest siblings `duplicate-pro-app` and
`slots-app`). Accent `#FF8A5B` (coral), peach `#FFC9B0` for the logo's frame
corners, dark ink `#1A0F0A` on the accent (8.1:1).

## Images

- `logo.svg`: an eject mark (triangle over a bar) inside a comp frame's four
  corner marks. `favicon.svg` is the same mark on a dark tile, with the gap
  between triangle and bar opened up for 16 px. Hand-written; no brand kit.
- The hero is NOT an image or a screenshot: it's an illustration drawn in
  HTML/CSS/SVG inside `index.html` and animated by `hero.js` (pause/play
  button; under reduced motion it starts paused on the finished state). All
  names in it are generic samples.
- `og.jpg` (1200×630) is `tools/shots/og.html`: the page's logo and hero
  illustration, copied out of `index.html` at load time and frozen at its
  finished state.
- PNG/ICO icons are headless-Chrome renders of the SVGs (`favicon.ico` holds
  16/32/48 px PNGs).
- Recipe:
  1. From `~/Documents/GitHub`: `python3 -m http.server 7499 --bind 127.0.0.1`
  2. Headless Chrome: `--headless=new --remote-debugging-port=9412 --user-data-dir=/tmp/ce-chrome-profile`
     (other ports: set `HTTP=` and `CDP=` for render.mjs)
  3. `tools/shots/icons.sh` writes `og.jpg`, `favicon-32.png`,
     `apple-touch-icon.png` and `favicon.ico` into `images/`.

## Waiting on real screenshots

`index.html` has a commented-out "What it looks like" gallery (search for
`GALLERY`) for three screenshots: the File menu, the dialog and the summary.
Put lossless PNGs in `/tmp/comp-eject-shots/final/` as `file-menu.png`,
`dialog.png` and `summary.png` (even dimensions, sample project and file names
only), run `tools/shots/encode.sh` (AVIF via avifenc + the smaller of JPEG
q85 / PNG), fill in each `<img>`'s width/height and alt text, uncomment the
section, and check the AVIFs in Firefox. The lightbox script is already on the
page. Commit the lossless originals too, so they can be re-encoded later.
