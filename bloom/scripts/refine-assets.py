"""Clean pale studio shadows from stems and tint the rose's satin binding."""
from pathlib import Path
from PIL import Image, ImageDraw

folder = Path(__file__).resolve().parents[1] / "public" / "flowers"

for i in range(6):
    path = folder / ("stem-" + str(i) + ".webp")
    image = Image.open(path).convert("RGBA")
    pixels = image.load()
    w, h = image.size
    for y in range(int(h * .43), h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if a and min(r, g, b) > 110 and max(r, g, b) - min(r, g, b) < 38:
                pixels[x, y] = (r, g, b, 0)
    box = image.getchannel("A").getbbox()
    if box:
        image = image.crop(box)
    if i == 0:
        alpha = image.getchannel("A")
        w, h = image.size
        ImageDraw.Draw(alpha).rectangle((0, int(.46*h), int(.43*w), h), fill=0)
        image.putalpha(alpha)
    image.save(path, "WEBP", quality=94, method=6)

path = folder / "roses.webp"
image = Image.open(path).convert("RGBA")
w, h = image.size
mask = Image.new("L", image.size)
points = [(.425, .676), (.565, .677), (.58, .722), (.562, .75), (.43, .738), (.415, .70)]
ImageDraw.Draw(mask).polygon([(int(x*w), int(y*h)) for x, y in points], fill=255)
pixels = image.load()
marked = mask.load()
for y in range(int(.67*h), int(.76*h)):
    for x in range(int(.41*w), int(.59*w)):
        if not marked[x, y]:
            continue
        r, g, b, a = pixels[x, y]
        if a > 100 and max(r, g, b) < 115 and max(r, g, b) - min(r, g, b) < 32:
            value = (r + g + b) / 3
            pixels[x, y] = (min(190, int(48 + 1.55*value)), int(7 + .28*value), int(25 + .45*value), a)
image.save(path, "WEBP", quality=94, method=6)
print("Refined stem shadows and rose ribbon")
