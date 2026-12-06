# Brand assets

The logo is a small search tree: the highlighted path (yellow) is the one the
algorithm follows from the root to the solution. Colours: green `#2e8555`
(the site's primary colour) and yellow `#ffd166`.

- `static/img/brand/logo.svg`: the logo (navbar, favicon and "any" PWA icons).
- `branding/icon-maskable.svg`: full-bleed version for maskable PWA icons and the Apple touch icon.
- `branding/social-card.svg`: link preview image (1200 × 630, uses the Inter font).

To regenerate the bitmaps (needs `rsvg-convert` and ImageMagick):

```bash
for s in 192 512; do rsvg-convert -w $s -h $s static/img/brand/logo.svg -o static/img/brand/icon-$s.png; done
for s in 192 512; do rsvg-convert -w $s -h $s branding/icon-maskable.svg -o static/img/brand/icon-maskable-$s.png; done
rsvg-convert -w 180 -h 180 branding/icon-maskable.svg -o static/img/brand/apple-touch-icon.png
for s in 16 32 48; do rsvg-convert -w $s -h $s static/img/brand/logo.svg -o /tmp/f$s.png; done
convert /tmp/f16.png /tmp/f32.png /tmp/f48.png static/img/brand/favicon.ico
rsvg-convert branding/social-card.svg | convert - -quality 88 static/img/brand/social-card.jpg
```
