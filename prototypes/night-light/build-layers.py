#!/usr/bin/env python3
"""Split the research-world illustration into the layers the shader needs.

Needs numpy and opencv-contrib-python-headless, and the enlarged illustration that
upscale.py makes:
    python prototypes/night-light/build-layers.py world-3x.png

assets/back*.webp   sea and sky, with the islands painted out
assets/front*.webp  the islands, with alpha
                    (no suffix: original size; -2x, -3x: enlarged)
assets/maps.png     R lamp glow, G water brightness, B distance along the water
"""
import sys
from pathlib import Path
import cv2
import numpy as np

here = Path(__file__).resolve().parent
out = here / "assets"
img = cv2.imread(str(here.parents[1] / "public/prototype-art/research-world.png"))[:, :, :3]
h, w = img.shape[:2]
b, g, r = (img[:, :, i].astype(np.float32) for i in range(3))

# Generous outlines of the connected islands; everything outside is background.
outlines = [
    [(145, 190), (195, 180), (195, 105), (235, 72), (275, 82), (285, 125), (312, 125), (318, 78), (380, 42), (450, 42), (500, 78), (510, 122), (535, 128), (545, 108), (572, 118), (575, 170), (628, 182), (632, 215), (668, 228), (672, 262), (690, 262), (690, 330), (678, 350), (750, 372), (740, 330), (762, 315), (785, 340), (785, 372), (802, 358), (815, 372), (890, 360), (890, 440), (700, 450), (665, 425), (660, 480), (620, 505), (560, 500), (520, 440), (440, 430), (290, 440), (225, 415), (170, 330)],
    [(890, 362), (900, 340), (925, 325), (930, 300), (960, 292), (945, 240), (945, 205), (900, 165), (905, 140), (930, 125), (945, 100), (1000, 90), (1055, 115), (1060, 135), (1105, 140), (1112, 118), (1140, 120), (1150, 60), (1185, 55), (1185, 8), (1200, 8), (1205, 62), (1240, 68), (1262, 88), (1300, 85), (1330, 78), (1332, 130), (1355, 140), (1352, 165), (1385, 160), (1390, 230), (1440, 232), (1450, 185), (1475, 200), (1480, 275), (1530, 290), (1535, 335), (1570, 355), (1570, 390), (1545, 440), (1535, 475), (1440, 480), (1390, 478), (1370, 468), (1200, 466), (1130, 400), (1115, 440), (1085, 520), (1010, 540), (980, 620), (925, 590), (840, 600), (780, 560), (690, 490), (690, 430), (890, 440)],
    [(75, 625), (112, 620), (118, 560), (110, 520), (130, 460), (180, 448), (260, 475), (285, 440), (330, 440), (345, 410), (440, 398), (530, 435), (530, 485), (580, 480), (600, 505), (650, 505), (665, 520), (740, 475), (800, 480), (770, 535), (780, 600), (765, 680), (735, 760), (690, 775), (600, 870), (510, 915), (420, 910), (330, 865), (190, 840), (130, 780), (110, 690), (75, 665)],
    [(925, 530), (960, 500), (1050, 520), (1090, 540), (1082, 490), (1105, 465), (1120, 425), (1190, 425), (1210, 470), (1320, 450), (1420, 480), (1440, 468), (1500, 480), (1505, 525), (1560, 540), (1570, 620), (1620, 675), (1620, 715), (1560, 745), (1555, 920), (1470, 920), (1470, 835), (1430, 820), (1410, 880), (1380, 880), (1345, 870), (1290, 915), (1170, 905), (1080, 840), (1000, 790), (945, 690), (950, 640), (1010, 590), (925, 590)],
]
inside = np.zeros((h, w), np.uint8)
for o in outlines:
    cv2.fillPoly(inside, [np.array(o)], 1)

# Water: a hand-drawn centre line per stream gives direction; colour gives shape.
streams = [
    ([(1035, 205), (1075, 228), (1140, 250), (1190, 278), (1260, 292), (1340, 298), (1400, 320), (1425, 348), (1480, 362), (1482, 400), (1490, 465)], 46),
    ([(1505, 735), (1512, 800), (1518, 890)], 38),
    ([(1405, 780), (1405, 880)], 14),
]
cyan = np.clip((b - r - 45) / 70, 0, 1) * np.clip((g - 85) / 90, 0, 1)
water = np.zeros((h, w), np.float32)
along = np.zeros((h, w), np.float32)
yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
best = np.full((h, w), 1e9, np.float32)
for pts, width in streams:
    s0 = 0.0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        dx, dy = x1 - x0, y1 - y0
        length = float(np.hypot(dx, dy))
        t = np.clip(((xx - x0) * dx + (yy - y0) * dy) / length**2, 0, 1)
        d = np.hypot(xx - x0 - t * dx, yy - y0 - t * dy)
        near = d < best
        best = np.where(near, d, best)
        along = np.where(near, s0 + t * length, along)
        water = np.where(near & (d < width), cyan, water)
        s0 += length
along = np.clip(cv2.GaussianBlur(along, (0, 0), 5) / 700, 0, 1)

# Sea is far bluer than it is green; leaves, wood and stone are not.
seed = np.full((h, w), cv2.GC_BGD, np.uint8)
seed[inside > 0] = cv2.GC_PR_BGD
seed[(inside > 0) & (b - g < 24)] = cv2.GC_PR_FGD
seed[(inside > 0) & ((r > b + 12) | (b - g < 14))] = cv2.GC_FGD
seed[(inside > 0) & (water > 0.25) & (yy < 470)] = cv2.GC_FGD
river = (inside > 0) & (best < 34) & (yy > 205) & (yy < 362) & (xx < 1500)
seed[river] = cv2.GC_FGD
seed[~river & (b - g > 36) & (r < 45) & (water < 0.1)] = cv2.GC_BGD
cv2.setRNGSeed(1)
cv2.grabCut(img, seed, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
mask = ((seed == cv2.GC_FGD) | (seed == cv2.GC_PR_FGD)).astype(np.uint8)

# Drop specks, fill pinholes.
n, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 400:
        mask[labels == i] = 0
n, labels, stats, _ = cv2.connectedComponentsWithStats(1 - mask, connectivity=4)
for i in range(1, n):
    if stats[i, cv2.CC_STAT_AREA] < 60:
        mask[labels == i] = 1
alpha = cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 0.8)

def paint_out(picture, hole):
    """Fill from coarse to fine so the hole stays smooth."""
    keep = 1 - hole.astype(np.float32)
    levels = [(picture.astype(np.float32) * keep[..., None], keep)]
    while min(levels[-1][1].shape) > 4:
        c, k = levels[-1]
        levels.append((cv2.pyrDown(c), cv2.pyrDown(k)))
    cur = levels[-1][0] / np.maximum(levels[-1][1], 1e-3)[..., None]
    for c, k in reversed(levels[:-1]):
        cur = cv2.pyrUp(cur, dstsize=(k.shape[1], k.shape[0]))
        a = np.clip(k, 0, 1)[..., None]
        cur = np.where(a > 1e-3, c + cur * (1 - a), cur)
    return np.clip(cur, 0, 255).astype(np.uint8)


leftover = ((inside > 0) & (b - g < 28) & (water < 0.1)).astype(np.uint8)
hole = cv2.dilate(mask | leftover, np.ones((11, 11)))

# Lamps: warm, bright pixels, spread into a halo.
value, sat = np.maximum(np.maximum(r, g), b), (r - b) / np.maximum(r, 1)
hot = np.clip((value - 205) / 45, 0, 1) * np.clip((sat - 0.38) / 0.2, 0, 1) * mask
halo = 0.55 * hot + 1.6 * cv2.GaussianBlur(hot, (0, 0), 7) + 2.6 * cv2.GaussianBlur(hot, (0, 0), 24)

# Sharpen the outline at the enlarged size: inside a narrow band around the old
# edge, let the enlarged picture decide what is island and what is sea.
K = 3
size = (w * K, h * K)
plain = cv2.resize(img, size, interpolation=cv2.INTER_CUBIC)
big = cv2.addWeighted(cv2.imread(sys.argv[1])[:, :, :3], 0.9, plain, 0.1, 0)
soft = cv2.resize(cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.0), size, interpolation=cv2.INTER_CUBIC)
big_alpha = np.clip((cv2.ximgproc.guidedFilter(big, soft, 9, 40) - 0.5) * 3 + 0.5, 0, 1)
twice = (w * 2, h * 2)
mid = cv2.resize(big, twice, interpolation=cv2.INTER_AREA)
mid_alpha = cv2.resize(big_alpha, twice, interpolation=cv2.INTER_AREA)
back = paint_out(mid, cv2.resize(hole, twice, interpolation=cv2.INTER_NEAREST))


def island(colour, alpha):
    """Bleed island colour outwards so filtering never picks up sea at the edge."""
    solid = (alpha > 0.97).astype(np.uint8)
    solid = cv2.erode(solid, np.ones((3, 3)))
    ring = ((alpha > 0) & (solid == 0)).astype(np.uint8)
    ring = cv2.dilate(ring, np.ones((3, 3))) & (1 - solid)
    return np.dstack([cv2.inpaint(colour, ring, 3, cv2.INPAINT_TELEA), (alpha * 255).astype(np.uint8)])


maps = np.dstack([along * 255, np.clip(water, 0, 1) * 255, np.clip(halo, 0, 1) * 255]).astype(np.uint8)
quality = [cv2.IMWRITE_WEBP_QUALITY, 88]
out.mkdir(exist_ok=True)
cv2.imwrite(str(out / "back.webp"), cv2.resize(back, (w, h), interpolation=cv2.INTER_AREA), quality)
cv2.imwrite(str(out / "back-2x.webp"), back, quality)
cv2.imwrite(str(out / "front.webp"), island(img, alpha), quality)
cv2.imwrite(str(out / "front-2x.webp"), island(mid, mid_alpha), quality)
cv2.imwrite(str(out / "front-3x.webp"), island(big, big_alpha), quality)
cv2.imwrite(str(out / "maps.png"), maps)
