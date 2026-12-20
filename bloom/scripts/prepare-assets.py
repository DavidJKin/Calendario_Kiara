"""Prepare the local BLOOM photography from downloaded source images.

Install rembg[cpu] and Pillow before running. The source images remain local.
"""
from pathlib import Path
import os
import random
import sys

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE / ".image-tools"))
os.environ["U2NET_HOME"] = str(BASE / ".models")
os.environ.setdefault("OMP_NUM_THREADS", "2")

from PIL import Image, ImageDraw, ImageFilter
from rembg import new_session, remove

SOURCE = BASE / ".sources"
DEST = BASE / "public" / "flowers"
DEST.mkdir(parents=True, exist_ok=True)
NAMES = ["roses", "peony", "sunshine", "lavender", "ivory", "tulip"]


def cutout(image, session):
    result = remove(image.convert("RGB"), session=session).convert("RGBA")
    alpha = result.getchannel("A")
    alpha = alpha.point(lambda p: 0 if p < 24 else min(255, int((p - 24) * 255 / 231)))
    result.putalpha(alpha)
    box = alpha.getbbox()
    return result.crop(box) if box else result


def save(image, name, limit=(1400, 1400), quality=88):
    image.thumbnail(limit, Image.Resampling.LANCZOS)
    image.save(DEST / (name + ".webp"), "WEBP", quality=quality, method=6)


def cells(image, columns, rows):
    w, h = image.size
    for row in range(rows):
        for col in range(columns):
            yield image.crop((round(col*w/columns), round(row*h/rows),
                              round((col+1)*w/columns), round((row+1)*h/rows)))


def petal(source, name, seed):
    # Sample real flower texture, then isolate a softly curved individual petal.
    rng = random.Random(seed)
    rgb = source.convert("RGB")
    alpha = source.getchannel("A")
    w, h = source.size
    candidates = []
    for _ in range(400):
        x = rng.randint(max(1, w//5), max(2, 4*w//5))
        y = rng.randint(max(1, h//12), max(2, h//2))
        r, g, b = rgb.getpixel((x, y))
        if alpha.getpixel((x, y)) > 220:
            score = max(r, g, b) - min(r, g, b)
            candidates.append((score, x, y))
    if candidates:
        _, x, y = sorted(candidates, reverse=True)[min(8, len(candidates)-1)]
    else:
        x, y = w//2, h//3
    size = max(24, min(w, h)//8)
    texture = rgb.crop((max(0, x-size//2), max(0, y-size//2),
                        min(w, x+size//2), min(h, y+size//2))).resize((260, 310))
    mask = Image.new("L", (260, 310))
    draw = ImageDraw.Draw(mask)
    points = [(125, 302), (88, 261), (48, 212), (25, 153), (30, 96),
              (59, 48), (105, 23), (161, 18), (212, 40), (238, 82),
              (237, 142), (207, 204), (168, 264)]
    draw.polygon(points, fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(2))
    texture.putalpha(mask)
    save(texture, "petal-" + name, (260, 310), 88)


def main():
    session = new_session("u2net")
    for i, name in enumerate(NAMES):
        path = SOURCE / (name + ".png")
        if not path.exists():
            print("Missing source", name)
            continue
        flower = cutout(Image.open(path), session)
        save(flower, name)
        petal(flower, name, i)
        print("Prepared", name, flush=True)
    for sheet, count, rows, prefix in [
        ("stems", 3, 2, "stem"), ("bloom", 4, 1, "bud"),
        ("wrapped", 3, 1, "wrap")
    ]:
        path = SOURCE / (sheet + ".png")
        if not path.exists():
            continue
        for i, tile in enumerate(cells(Image.open(path), count, rows)):
            subject = cutout(tile, session)
            save(subject, prefix + "-" + str(i), (900, 1000))
        print("Prepared", sheet, flush=True)
    for name in ["garden", "studio"]:
        path = SOURCE / (name + ".png")
        if path.exists():
            save(Image.open(path).convert("RGB"), name, (2000, 1400), 86)
            print("Prepared", name, flush=True)
    if all((DEST / ("wrap-" + str(i) + ".webp")).exists() for i in range(3)):
        import runpy
        runpy.run_path(str(BASE / "scripts" / "prepare-wrap.py"))
    if all((DEST / ("stem-" + str(i) + ".webp")).exists() for i in range(6)):
        import runpy
        runpy.run_path(str(BASE / "scripts" / "refine-assets.py"))
    import runpy
    runpy.run_path(str(BASE / "scripts" / "refine-petals.py"))


if __name__ == "__main__":
    main()
