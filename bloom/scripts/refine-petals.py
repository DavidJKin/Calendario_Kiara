"""Shape and color the photographic textures into individual petals."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageOps

base = Path(__file__).resolve().parents[1]
source = base / "public" / "flowers"
output = base / ".sources" / "petal-preview" if "--preview" in sys.argv else source
output.mkdir(parents=True, exist_ok=True)
colors = {
    "roses": ("#530d23", "#ac2446", "#f77892"),
    "peony": ("#a75e77", "#e8a2b7", "#ffe2ec"),
    "sunshine": ("#a36613", "#eeb62b", "#ffe67e"),
    "lavender": ("#49316a", "#9776bc", "#d8c8ee"),
    "ivory": ("#a5a58e", "#e0dfcc", "#fff9ee"),
    "tulip": ("#b64b48", "#f18b78", "#ffd2bc"),
}


def curve(a, b, c, d, steps=30):
    result = []
    for i in range(steps + 1):
        t = i / steps
        result.append(tuple((1-t)**3*a[k] + 3*(1-t)**2*t*b[k] +
                            3*(1-t)*t*t*c[k] + t**3*d[k] for k in range(2)))
    return result


outline = (curve((130, 302), (91, 263), (14, 175), (31, 95)) +
           curve((31, 95), (40, 45), (95, 10), (157, 20)) +
           curve((157, 20), (221, 14), (252, 64), (235, 136)) +
           curve((235, 136), (216, 209), (158, 271), (130, 302)))

for name, (dark, middle, light) in colors.items():
    path = source / ("petal-" + name + ".webp")
    original = Image.open(path).convert("RGB").crop((40, 30, 225, 270))
    gray = ImageOps.autocontrast(ImageOps.grayscale(original), cutoff=5).resize((260, 310), Image.Resampling.LANCZOS)
    gradient = ImageOps.flip(Image.linear_gradient("L").resize(gray.size))
    texture = Image.blend(gray, gradient, .22)
    colored = ImageOps.colorize(texture, dark, light, mid=middle).convert("RGBA")
    scale = 3
    mask = Image.new("L", (260*scale, 310*scale))
    width = .62 if name in ("sunshine", "lavender", "ivory") else 1
    points = [((130+(x-130)*width)*scale, y*scale) for x, y in outline]
    ImageDraw.Draw(mask).polygon(points, fill=255)
    colored.putalpha(mask.resize(colored.size, Image.Resampling.LANCZOS))
    colored.save(output / path.name, "WEBP", quality=92, method=4)
print("Prepared individual petals")
