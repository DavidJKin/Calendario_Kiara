"""Separate the photographed paper and satin bow into transparent layers."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFilter

flowers = Path(__file__).resolve().parents[1] / "public" / "flowers"
for i in range(3):
    source = Image.open(flowers / ("wrap-" + str(i) + ".webp")).convert("RGBA")
    w, h = source.size
    paper = Image.new("L", (w, h))
    points = [(0, .28), (.14, .42), (.5, .54), (.84, .40), (1, .25), (1, 1), (0, 1)]
    ImageDraw.Draw(paper).polygon([(int(x*w), int(y*h)) for x, y in points], fill=255)
    paper = paper.filter(ImageFilter.GaussianBlur(1))
    bow = Image.new("L", (w, h))
    ImageDraw.Draw(bow).ellipse((int(.24*w), int(.55*h), int(.76*w), int(.73*h)), fill=255)
    bow = ImageChops.multiply(paper, bow.filter(ImageFilter.GaussianBlur(2)))
    for label, mask in [("paper", ImageChops.subtract(paper, bow)), ("bow", bow)]:
        layer = source.copy()
        layer.putalpha(ImageChops.multiply(source.getchannel("A"), mask))
        layer.save(flowers / (label + "-" + str(i) + ".webp"), "WEBP", quality=92, method=6)
    print("Prepared wrap layers", i)
