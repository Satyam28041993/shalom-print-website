#!/usr/bin/env python3
"""Generate favicon set + OG image from public/logo.jpg (S mark)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
LOGO = PUBLIC / "logo.jpg"
MAGENTA = (236, 0, 140)
CYAN = (0, 174, 239)
YELLOW = (255, 242, 0)
BLACK = (35, 31, 32)
WHITE = (255, 255, 255)
CHARCOAL = (65, 64, 66)


def load_logo() -> Image.Image:
    return Image.open(LOGO).convert("RGBA")


def extract_s_mark(logo: Image.Image, size: int) -> Image.Image:
    """Crop the upper S-mark area from the square logo and pad on white."""
    w, h = logo.size
    # S sits in the upper band of the logo canvas
    top = int(h * 0.04)
    bottom = int(h * 0.52)
    left = int(w * 0.12)
    right = int(w * 0.88)
    crop = logo.crop((left, top, right, bottom))

    # Square canvas with white background
    side = max(crop.size)
    square = Image.new("RGBA", (side, side), (*WHITE, 255))
    ox = (side - crop.width) // 2
    oy = (side - crop.height) // 2
    square.paste(crop, (ox, oy), crop)
    return square.resize((size, size), Image.Resampling.LANCZOS)


def save_png(img: Image.Image, path: Path) -> None:
    out = img.convert("RGBA")
    out.save(path, format="PNG", optimize=True)
    print(f"wrote {path.relative_to(ROOT)}")


def make_favicon_ico(logo: Image.Image) -> None:
    path = PUBLIC / "favicon.ico"
    # Pillow builds 16/32/48 from a single high-res source
    extract_s_mark(logo, 256).save(
        path,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    print(f"wrote {path.relative_to(ROOT)}")


def make_og(logo: Image.Image) -> None:
    W, H = 1200, 630
    canvas = Image.new("RGB", (W, H), BLACK)
    draw = ImageDraw.Draw(canvas)

    # Soft CMYK glows
    for color, box in (
        ((*CYAN, 255), ( -80, -60, 420, 360)),
        ((*MAGENTA, 255), (780, -40, 1280, 380)),
        ((*YELLOW, 255), (420, 420, 920, 760)),
    ):
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(overlay)
        od.ellipse(box, fill=(*color[:3], 55))
        canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay).convert("RGB")
        draw = ImageDraw.Draw(canvas)

    # Subtle grid
    for x in range(0, W, 40):
        draw.line([(x, 0), (x, H)], fill=(255, 255, 255, 18))
    for y in range(0, H, 40):
        draw.line([(0, y), (W, y)], fill=(255, 255, 255, 18))

    # Logo block (left)
    logo_size = 320
    logo_resized = logo.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    # white rounded plate behind logo
    plate = Image.new("RGBA", (logo_size + 40, logo_size + 40), (0, 0, 0, 0))
    pd = ImageDraw.Draw(plate)
    pd.rounded_rectangle(
        (0, 0, logo_size + 39, logo_size + 39),
        radius=28,
        fill=(*WHITE, 255),
    )
    plate.paste(logo_resized, (20, 20), logo_resized.convert("RGBA"))
    lx, ly = 72, (H - plate.height) // 2
    canvas.paste(plate.convert("RGB"), (lx, ly), plate)

    # Text on the right
    try:
        font_brand = ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 64
        )
        font_tag = ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 36
        )
        font_pos = ImageFont.truetype(
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34
        )
    except OSError:
        font_brand = font_tag = font_pos = ImageFont.load_default()

    tx = 460
    ty = 190
    draw.text((tx, ty), "SHALOM", font=font_brand, fill=WHITE)
    # measure SHALOM width to place PRINT
    shalom_w = draw.textlength("SHALOM ", font=font_brand)
    draw.text((tx + shalom_w, ty), "PRINT", font=font_brand, fill=MAGENTA)
    draw.text(
        (tx, ty + 88),
        "DIGITAL PRINTING SOLUTIONS",
        font=font_tag,
        fill=(200, 200, 200),
    )
    draw.text(
        (tx, ty + 170),
        "Vasai ka pehla online printer",
        font=font_pos,
        fill=YELLOW,
    )

    out = PUBLIC / "og-image.jpg"
    canvas.convert("RGB").save(out, format="JPEG", quality=90, optimize=True)
    print(f"wrote {out.relative_to(ROOT)}")


def main() -> None:
    logo = load_logo()
    make_favicon_ico(logo)
    for size, name in (
        (32, "favicon-32x32.png"),
        (180, "apple-touch-icon.png"),
        (192, "android-chrome-192x192.png"),
        (512, "android-chrome-512x512.png"),
    ):
        save_png(extract_s_mark(logo, size), PUBLIC / name)

    # Matching SVG favicon: embed the 32px PNG as a simple reference alternative —
    # instead write a CMYK S ribbon SVG close to the mark for crisp small sizes.
    (PUBLIC / "favicon.svg").write_text(
        """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Shalom Print">
  <rect width="64" height="64" rx="14" fill="#FFFFFF"/>
  <path d="M10 16c10 7 22 10 32 10s14-2 14-2c-8 6-18 9-28 9S12 29 10 16Z" fill="#00AEEF"/>
  <path d="M10 27c10 7 22 10 32 10s14-2 14-2c-8 6-18 9-28 9S12 40 10 27Z" fill="#EC008C"/>
  <path d="M10 38c10 7 22 10 32 10s14-2 14-2c-8 6-18 9-28 9S12 51 10 38Z" fill="#FFF200"/>
  <path d="M10 49c10 7 22 10 32 10s14-2 14-2c-8 6-18 9-28 9S12 62 10 49Z" fill="#231F20"/>
</svg>
""",
        encoding="utf-8",
    )
    print("wrote public/favicon.svg")

    make_og(logo)
    print("done")


if __name__ == "__main__":
    main()
