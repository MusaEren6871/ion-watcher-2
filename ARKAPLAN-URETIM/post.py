"""4K reaktör görseline çok yarıçaplı bloom, hafif vinyet ve film greni uygular."""
import sys
from PIL import Image, ImageFilter, ImageChops, ImageDraw

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
W, H = im.size

# parlak bölgeler: eşik üstü
L = im.convert("L")
mask = L.point(lambda v: max(0, v - 150) * 255 // 105)
bright = Image.composite(im, Image.new("RGB", im.size), mask)

def scaled_blur(img, radius, f=4):
    # büyük yarıçaplar için küçült-bulanıklaştır-büyüt (hızlı ve pürüzsüz)
    small = img.resize((W // f, H // f), Image.BILINEAR).filter(ImageFilter.GaussianBlur(radius / f))
    return small.resize((W, H), Image.BICUBIC)

b1 = bright.filter(ImageFilter.GaussianBlur(6))
b2 = scaled_blur(bright, 28, 2)
b3 = scaled_blur(bright, 110, 4)
b4 = scaled_blur(bright, 320, 8)

def scale(img, k):
    return img.point(lambda v: min(255, int(v * k)))

out = im
for b, k in ((b1, 0.35), (b2, 0.30), (b3, 0.28), (b4, 0.22)):
    # screen karışımı: patlamadan ışıma
    out = ImageChops.screen(out, scale(b, k))

# vinyet
v = Image.new("L", (W // 8, H // 8), 0)
d = ImageDraw.Draw(v)
for i in range(60):
    t = i / 60
    e = (int(t * W / 16 * 0.55), int(t * H / 16 * 0.55))
    d.ellipse((e[0], e[1], W // 8 - e[0], H // 8 - e[1]), fill=int(255 * (0.55 + 0.45 * t)))
v = v.filter(ImageFilter.GaussianBlur(20)).resize((W, H), Image.BICUBIC)
out = ImageChops.multiply(out, Image.merge("RGB", (v, v, v)))

# çok hafif gren
n = Image.effect_noise((W, H), 18).convert("L")
pos = n.point(lambda x: max(0, x - 128) // 14)
neg = n.point(lambda x: max(0, 128 - x) // 14)
out = ImageChops.subtract(ImageChops.add(out, Image.merge("RGB", (pos,) * 3)), Image.merge("RGB", (neg,) * 3))
out.save(dst)
print("ok", out.size)
