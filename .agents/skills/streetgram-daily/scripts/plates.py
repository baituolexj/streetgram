# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11"]
# ///
"""Draw the street-plate avatar and Short poster for a tokoh with no licensed portrait.

uv run plates.py <id> "<PLATE NAME>" <INITIALS> <episode number> [--kind JALAN] [--out public/img]

Writes av-<id>.jpg (664x700) and reel-<id>.jpg (720x1280), and refuses to replace either.
"""
import argparse
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONTS = "https://github.com/google/fonts/raw/main/ofl/"
CACHE = Path.home() / ".cache/streetgram-fonts"
PAPER, INK, NAVY, RED = (251, 245, 229), (28, 27, 23), (0, 14, 126), (209, 73, 46)


def font(path: str, size: int, weight: int | None = None) -> ImageFont.FreeTypeFont:
    file = CACHE / path.replace("/", "_")
    if not file.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(FONTS + path.replace("[", "%5B").replace("]", "%5D"), timeout=30) as r:
            file.write_bytes(r.read())
    f = ImageFont.truetype(str(file), size)
    if weight:
        f.set_variation_by_axes([weight])
    return f


def bold(size: int) -> ImageFont.FreeTypeFont:
    return font("barlowcondensed/BarlowCondensed-Bold.ttf", size)


def width(text: str, f: ImageFont.FreeTypeFont, gap: int = 0) -> float:
    return sum(f.getlength(c) + gap for c in text) - gap if gap else f.getlength(text)


def centred(d: ImageDraw.ImageDraw, cx: float, top: float, text: str, f: ImageFont.FreeTypeFont, fill, gap: int = 0) -> None:
    """Place text by its visible top edge, with optional letter spacing."""
    y = top - f.getbbox(text)[1]
    x = cx - width(text, f, gap) / 2
    if not gap:
        d.text((x, y), text, font=f, fill=fill)
        return
    for c in text:
        d.text((x, y), c, font=f, fill=fill)
        x += f.getlength(c) + gap


def fitted(text: str, size: int, room: float) -> ImageFont.FreeTypeFont:
    while width(text, bold(size)) > room:
        size -= 1
    return bold(size)


def plate(d: ImageDraw.ImageDraw, box: tuple[int, int, int, int], radius: int) -> None:
    d.rounded_rectangle(box, radius, fill=NAVY)
    x0, y0, x1, y1 = box
    d.rounded_rectangle((x0 + 6, y0 + 6, x1 - 6, y1 - 6), radius - 6, outline="white", width=3)


def avatar(kind: str, initials: str) -> Image.Image:
    im = Image.new("RGB", (664, 700), PAPER)
    d = ImageDraw.Draw(im)
    plate(d, (122, 212, 540, 487), 34)
    centred(d, 331, 260, kind, bold(42), "white", gap=11)
    centred(d, 331, 332, initials, fitted(initials, 164, 340), "white")
    return im


def poster(kind: str, name: str, episode: int) -> Image.Image:
    im = Image.new("RGB", (720, 1280), INK)
    d = ImageDraw.Draw(im)
    d.rectangle((10, 10, 710, 1270), fill=PAPER)
    centred(d, 360, 311, "Jalan siapa?", font("playfairdisplay/PlayfairDisplay-Italic[wght].ttf", 53, 700), INK)
    plate(d, (62, 551, 658, 690), 22)
    centred(d, 360, 576, kind, bold(23), "white", gap=5)
    f = fitted(name, 73, 540)
    height = f.getbbox(name)[3] - f.getbbox(name)[1]
    centred(d, 360, 638 - height / 2, name, f, "white")
    centred(d, 360, 888, f"Episod {episode:02d}", bold(40), RED)
    centred(d, 360, 947, "Tonton di YouTube", bold(40), INK)
    centred(d, 360, 1167, "JALAN MALAYSIA", bold(40), NAVY)
    return im


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("id")
    p.add_argument("name")
    p.add_argument("initials")
    p.add_argument("episode", type=int)
    p.add_argument("--kind", default="JALAN")
    p.add_argument("--out", type=Path, default=Path("public/img"))
    a = p.parse_args()
    images = {
        a.out / f"av-{a.id}.jpg": avatar(a.kind.upper(), a.initials.upper()),
        a.out / f"reel-{a.id}.jpg": poster(a.kind.upper(), a.name.upper(), a.episode),
    }
    if taken := [str(f) for f in images if f.exists()]:
        p.error(f"already exists: {', '.join(taken)}")
    for file, image in images.items():
        image.save(file, quality=90)
        print(file)


if __name__ == "__main__":
    main()
