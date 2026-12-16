#!/usr/bin/env python3
"""Generate the PWA icon set for Nearby.

Run from the frontend root:  python3 scripts/generate-icons.py

The mark is drawn rather than sourced from an image file so the icons stay
reproducible and reviewable: a white location pin on the brand green, with a
punched-out hole. No external asset, no binary blob of unknown provenance.

Geometry, in a 0..1 square:
  - pin head:  circle at (0.50, 0.40), radius 0.20
  - pin tip:   (0.50, 0.80), joined to the head by the two exact tangents
  - hole:      circle at (0.50, 0.40), radius 0.075, in the background green

`maskable` icons are padded: the OS crops them to its own shape, and only the
inner 80% of the canvas is guaranteed to survive, so the mark is scaled down
and centred on a full-bleed background.
"""

from __future__ import annotations

import math
import pathlib

from PIL import Image, ImageDraw

BRAND = (15, 138, 95, 255)  # #0F8A5F — the single accent colour
WHITE = (255, 255, 255, 255)
SS = 4  # supersample factor: draw big, downsample once, get clean edges

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'icons'


def draw_mark(size: int, mark_scale: float, full_bleed: bool) -> Image.Image:
    """Render one icon at `size`, with the pin occupying `mark_scale` of it."""
    canvas = size * SS
    img = Image.new('RGBA', (canvas, canvas), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    if full_bleed:
        d.rectangle([0, 0, canvas, canvas], fill=BRAND)
    else:
        # Rounded square, corner radius ~22% — used only where the platform
        # will not apply a mask of its own.
        d.rounded_rectangle([0, 0, canvas - 1, canvas - 1], radius=int(canvas * 0.22), fill=BRAND)

    # Centre the mark: the pin's visual middle sits a little above its midpoint
    # because of the tail, so we nudge it down slightly to look centred.
    cx = canvas / 2
    head_cy = canvas * 0.5 - canvas * 0.05 * mark_scale
    r = canvas * 0.20 * mark_scale
    tip_y = head_cy + 2 * r
    hole_r = r * 0.375

    # Tangents from the tip to the head circle: 60 degrees either side of the
    # vertical, because the tip sits exactly two radii below the centre.
    tx = r * math.sin(math.radians(60))
    ty = r * math.cos(math.radians(60))
    d.polygon(
        [(cx - tx, head_cy + ty), (cx + tx, head_cy + ty), (cx, tip_y)],
        fill=WHITE,
    )
    d.ellipse([cx - r, head_cy - r, cx + r, head_cy + r], fill=WHITE)
    d.ellipse(
        [cx - hole_r, head_cy - hole_r, cx + hole_r, head_cy + hole_r],
        fill=BRAND,
    )

    return img.resize((size, size), Image.LANCZOS)


def save(img: Image.Image, name: str) -> None:
    path = OUT / name
    img.save(path, 'PNG', optimize=True)
    print(f'  {path.relative_to(OUT.parent.parent)}  {path.stat().st_size / 1024:.1f} KB')


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print('Writing icons to public/icons')

    # `any` icons — the platform applies its own shape, so full bleed is safest.
    save(draw_mark(192, 1.0, True), 'icon-192.png')
    save(draw_mark(512, 1.0, True), 'icon-512.png')

    # `maskable` — mark shrunk to 62% so nothing important is cropped away.
    save(draw_mark(512, 0.62, True), 'icon-maskable-512.png')

    # iOS ignores the manifest: this is the 180px tile on the home screen.
    save(draw_mark(180, 1.0, True), 'apple-touch-icon-180.png')

    # Browser tab / address bar, plus the notification icon referenced by sw.js.
    save(draw_mark(32, 1.0, True), 'favicon-32.png')
    save(draw_mark(192, 1.0, True), 'favicon.png')


if __name__ == '__main__':
    main()
