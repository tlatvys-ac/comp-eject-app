#!/bin/sh
# Share image + PNG/ICO icons, rendered in headless Chrome from the SVGs and
# the page (see README). Needs the http server and Chrome from the README.
set -e
cd "$(dirname "$0")"
OUT=../../images
T=/tmp/comp-eject-shots; mkdir -p $T
DPR=1 node render.mjs comp-eject-app/tools/shots/og.html 1200 630 $T/og.png
sips -s format jpeg -s formatOptions 85 $T/og.png --out $OUT/og.jpg >/dev/null
I="comp-eject-app/tools/shots/icon.html?src=../../images/favicon.svg"
TRANSPARENT=1 DPR=1 node render.mjs "$I" 32 32 $OUT/favicon-32.png
TRANSPARENT=1 DPR=1 node render.mjs "$I" 16 16 $T/favicon-16.png
TRANSPARENT=1 DPR=1 node render.mjs "$I" 48 48 $T/favicon-48.png
DPR=1 node render.mjs "comp-eject-app/tools/shots/icon.html?src=../../images/logo.svg&bg=%231E2024&pad=26" 180 180 $OUT/apple-touch-icon.png
# a multi-size .ico (16, 32, 48)
python3 - "$T/favicon-16.png" "$OUT/favicon-32.png" "$T/favicon-48.png" "$OUT/favicon.ico" <<'PY'
import struct, sys
pngs = [open(p, "rb").read() for p in sys.argv[1:4]]
sizes = [16, 32, 48]
head = struct.pack("<HHH", 0, 1, len(pngs)); off = 6 + 16 * len(pngs); dirs = b""
for s, d in zip(sizes, pngs):
    dirs += struct.pack("<BBBBHHII", s, s, 0, 0, 1, 32, len(d), off); off += len(d)
open(sys.argv[4], "wb").write(head + dirs + b"".join(pngs))
PY
ls -l $OUT
