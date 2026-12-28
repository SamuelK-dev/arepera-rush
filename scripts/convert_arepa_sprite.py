#!/usr/bin/env python3
"""
Convert a generated 2.5D arepa sprite (.jpg/.png on flat #FF00FF neon magenta
background) into a clean transparent 280x280 max WebP sprite for Arepera Rush.

Usage:
  python3 /Users/samuelcastro/mysite/scripts/convert_arepa_sprite.py <input_img> <output_webp>
"""
import os
import sys
from PIL import Image


def chroma_key_magenta(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # Pass 1: global magenta chroma-key with smooth feathering
    alpha_mask = [[255] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            score = (min(r, b) - g) - abs(r - b) * 0.5
            if score > 58:
                alpha_mask[y][x] = 0
                px[x, y] = (0, 0, 0, 0)
            elif score > 22:
                t = (score - 22) / (58 - 22)
                na = int(round(255 * (1.0 - t)))
                nr = int(min(r, g + (r - g) * (1.0 - t * 0.85)))
                nb = int(min(b, g + (b - g) * (1.0 - t * 0.85)))
                alpha_mask[y][x] = na
                px[x, y] = (nr, g, nb, na)

    # Pass 2: 2px border edge despill on pixels adjacent to transparent pixels
    for y in range(h):
        for x in range(w):
            if alpha_mask[y][x] == 0:
                continue
            near_trans = False
            for dy in (-2, -1, 0, 1, 2):
                ny = y + dy
                if ny < 0 or ny >= h:
                    continue
                for dx in (-2, -1, 0, 1, 2):
                    nx = x + dx
                    if nx < 0 or nx >= w:
                        continue
                    if alpha_mask[ny][nx] < 128:
                        near_trans = True
                        break
                if near_trans:
                    break
            if near_trans:
                r, g, b, a = px[x, y]
                score = (min(r, b) - g) - abs(r - b) * 0.5
                if score > 6:
                    nr = min(r, max(g + 12, int(r * 0.82)))
                    nb = min(b, max(g + 8, int(b * 0.65)))
                    px[x, y] = (nr, g, nb, a)

    bbox = rgba.getbbox()
    if bbox:
        pad = 6
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        rgba = rgba.crop((x0, y0, x1, y1))

    rgba.thumbnail((280, 280), Image.Resampling.LANCZOS)
    return rgba


def main():
    if len(sys.argv) != 3:
        print("Usage: convert_arepa_sprite.py <input_image> <output_webp>", file=sys.stderr)
        sys.exit(2)

    src_path, dst_path = sys.argv[1], sys.argv[2]
    if not os.path.exists(src_path):
        raise FileNotFoundError(f"Input image not found: {src_path}")

    os.makedirs(os.path.dirname(os.path.abspath(dst_path)), exist_ok=True)
    with Image.open(src_path) as im:
        out = chroma_key_magenta(im)
        out.save(dst_path, format="WEBP", quality=86, method=6)

    size_kb = os.path.getsize(dst_path) / 1024
    print(f"OK {dst_path} ({out.size[0]}x{out.size[1]}, {size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
