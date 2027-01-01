#!/usr/bin/env python3
"""
Generate ecosystem standard icons and favicons for apps/cv-builder.
Conforms to Master AGENTS.md Brand Specifications:
- Canvas: 512x512
- Background: Squircle Deep Zinc Black #09090b (rx=112) with border #27272a (stroke-width=8)
- Primary Glyph: Pure Crisp White #ffffff
- Signature Accent: Solid Royal Blue #2563eb
- Zero Gradients (Strictly solid colors)
- Special Symbol: ATS CV/Resume document with folded corner, career text lines, candidate avatar, and #2563eb verified badge.
"""

import math
import os
from PIL import Image, ImageDraw

def render_master_icon(scale=4):
    size = 512 * scale
    s = scale

    # High-resolution supersampled RGBA canvas
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Background Squircle (#09090b container with #27272a border)
    pad = int(4 * s)
    draw.rounded_rectangle(
        [pad, pad, size - pad, size - pad],
        radius=int(112 * s),
        fill="#09090b",
        outline="#27272a",
        width=int(8 * s)
    )

    # 2. Document Base Sheet (Elevated Zinc-900 #18181b)
    doc_img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    doc_draw = ImageDraw.Draw(doc_img)
    doc_draw.rounded_rectangle(
        [int(136 * s), int(96 * s), int(376 * s), int(416 * s)],
        radius=int(24 * s),
        fill="#18181b"
    )
    # Fold corner cutout (diagonal top-right)
    cut_triangle = [
        (int(312 * s), int(96 * s)),
        (int(376 * s) + int(5 * s), int(96 * s)),
        (int(376 * s) + int(5 * s), int(160 * s) + int(5 * s))
    ]
    doc_draw.polygon(cut_triangle, fill=(0, 0, 0, 0))
    img.alpha_composite(doc_img)

    # Document Crisp White Outer Border
    draw.line([(int(160 * s), int(96 * s)), (int(312 * s), int(96 * s))], fill="#ffffff", width=int(10 * s))
    draw.line([(int(312 * s), int(96 * s)), (int(376 * s), int(160 * s))], fill="#ffffff", width=int(10 * s))
    draw.line([(int(376 * s), int(160 * s)), (int(376 * s), int(392 * s))], fill="#ffffff", width=int(10 * s))
    draw.arc([int(328 * s), int(368 * s), int(376 * s), int(416 * s)], start=0, end=90, fill="#ffffff", width=int(10 * s))
    draw.line([(int(352 * s), int(416 * s)), (int(160 * s), int(416 * s))], fill="#ffffff", width=int(10 * s))
    draw.arc([int(136 * s), int(368 * s), int(184 * s), int(416 * s)], start=90, end=180, fill="#ffffff", width=int(10 * s))
    draw.line([(int(136 * s), int(392 * s)), (int(136 * s), int(120 * s))], fill="#ffffff", width=int(10 * s))
    draw.arc([int(136 * s), int(96 * s), int(184 * s), int(144 * s)], start=180, end=270, fill="#ffffff", width=int(10 * s))

    # Folded Corner Flap (#27272a with white border)
    flap = [
        (int(312 * s), int(96 * s)),
        (int(312 * s), int(160 * s)),
        (int(376 * s), int(160 * s))
    ]
    draw.polygon(flap, fill="#27272a")
    draw.line([(int(312 * s), int(96 * s)), (int(312 * s), int(160 * s))], fill="#ffffff", width=int(10 * s))
    draw.line([(int(312 * s), int(160 * s)), (int(376 * s), int(160 * s))], fill="#ffffff", width=int(10 * s))

    # Header: Candidate Avatar Box & Silhouette
    draw.rounded_rectangle([int(168 * s), int(128 * s), int(212 * s), int(172 * s)], radius=int(10 * s), fill="#ffffff")
    draw.ellipse([int(181 * s), int(135 * s), int(199 * s), int(153 * s)], fill="#18181b")
    draw.chord([int(173 * s), int(154 * s), int(207 * s), int(182 * s)], start=180, end=360, fill="#18181b")

    # Candidate Name & Role Bars
    draw.rounded_rectangle([int(226 * s), int(134 * s), int(298 * s), int(146 * s)], radius=int(6 * s), fill="#ffffff")
    draw.rounded_rectangle([int(226 * s), int(154 * s), int(278 * s), int(162 * s)], radius=int(4 * s), fill="#ffffff")

    # Section Divider Line
    draw.line([(int(168 * s), int(192 * s)), (int(344 * s), int(192 * s))], fill="#27272a", width=int(4 * s))

    # Section 1: Career / Experience Lines
    draw.rounded_rectangle([int(168 * s), int(212 * s), int(236 * s), int(221 * s)], radius=int(4.5 * s), fill="#ffffff")
    draw.ellipse([int(171.5 * s), int(231.5 * s), int(180.5 * s), int(240.5 * s)], fill="#ffffff")
    draw.rounded_rectangle([int(190 * s), int(232 * s), int(334 * s), int(240 * s)], radius=int(4 * s), fill="#ffffff")
    draw.rounded_rectangle([int(190 * s), int(248 * s), int(306 * s), int(256 * s)], radius=int(4 * s), fill="#ffffff")

    draw.ellipse([int(171.5 * s), int(269.5 * s), int(180.5 * s), int(278.5 * s)], fill="#ffffff")
    draw.rounded_rectangle([int(190 * s), int(270 * s), int(334 * s), int(278 * s)], radius=int(4 * s), fill="#ffffff")
    draw.rounded_rectangle([int(190 * s), int(286 * s), int(288 * s), int(294 * s)], radius=int(4 * s), fill="#ffffff")

    # Section 2: Skills / Core Competencies
    draw.rounded_rectangle([int(168 * s), int(312 * s), int(224 * s), int(321 * s)], radius=int(4.5 * s), fill="#ffffff")
    draw.rounded_rectangle([int(168 * s), int(332 * s), int(296 * s), int(340 * s)], radius=int(4 * s), fill="#ffffff")
    draw.rounded_rectangle([int(168 * s), int(348 * s), int(268 * s), int(356 * s)], radius=int(4 * s), fill="#ffffff")
    draw.rounded_rectangle([int(168 * s), int(364 * s), int(244 * s), int(372 * s)], radius=int(4 * s), fill="#ffffff")

    # ATS Verified Badge (#2563eb circle with knockout #09090b boundary)
    cx, cy, r = int(362 * s), int(366 * s), int(46 * s)
    draw.ellipse([cx - r - int(10 * s), cy - r - int(10 * s), cx + r + int(10 * s), cy + r + int(10 * s)], fill="#09090b")
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#2563eb")

    # Verified Checkmark in Pure Crisp White
    chk = [(int(346 * s), int(366 * s)), (int(358 * s), int(378 * s)), (int(380 * s), int(354 * s))]
    draw.line(chk[0:2], fill="#ffffff", width=int(8 * s))
    draw.line(chk[1:3], fill="#ffffff", width=int(8 * s))
    for pt in chk:
        draw.ellipse([pt[0] - int(4 * s), pt[1] - int(4 * s), pt[0] + int(4 * s), pt[1] + int(4 * s)], fill="#ffffff")

    # Mini ATS 4-pointed Star Accent
    def draw_star(st_cx, st_cy, r_outer, r_inner, fill):
        pts = []
        for i in range(8):
            angle = i * math.pi / 4
            rad = r_outer if i % 2 == 0 else r_inner
            pts.append((int(st_cx + rad * math.cos(angle)), int(st_cy + rad * math.sin(angle))))
        draw.polygon(pts, fill=fill)

    draw_star(int(388 * s), int(336 * s), int(12 * s), int(4 * s), "#2563eb")

    return img

def main():
    script_dir = os.path.dirname(os.path.abspath(__file__))
    app_dir = os.path.dirname(script_dir)
    public_dir = os.path.join(app_dir, "public")
    os.makedirs(public_dir, exist_ok=True)

    print("Rendering master supersampled icon (2048x2048)...")
    master_img = render_master_icon(scale=4)

    # 1. icon-512.png (512x512)
    path_512 = os.path.join(public_dir, "icon-512.png")
    img_512 = master_img.resize((512, 512), Image.Resampling.LANCZOS)
    img_512.save(path_512, "PNG", optimize=True)
    print(f"Generated: {path_512}")

    # 2. icon-192.png (192x192)
    path_192 = os.path.join(public_dir, "icon-192.png")
    img_192 = master_img.resize((192, 192), Image.Resampling.LANCZOS)
    img_192.save(path_192, "PNG", optimize=True)
    print(f"Generated: {path_192}")

    # 3. apple-touch-icon.png (180x180)
    path_apple = os.path.join(public_dir, "apple-touch-icon.png")
    img_apple = master_img.resize((180, 180), Image.Resampling.LANCZOS)
    img_apple.save(path_apple, "PNG", optimize=True)
    print(f"Generated: {path_apple}")

    # 4. favicon.ico (multi-resolution 16x16, 32x32, 48x48)
    path_ico = os.path.join(public_dir, "favicon.ico")
    ico_sizes = [(16, 16), (32, 32), (48, 48)]
    ico_images = [master_img.resize(sz, Image.Resampling.LANCZOS) for sz in ico_sizes]
    ico_images[0].save(
        path_ico,
        format="ICO",
        sizes=ico_sizes,
        append_images=ico_images[1:]
    )
    print(f"Generated: {path_ico}")

if __name__ == "__main__":
    main()
