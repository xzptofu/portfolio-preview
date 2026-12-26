#!/usr/bin/env python3
"""Paint the edges where the night runs out on the paper, like watercolour.

Needs numpy, opencv-python-headless and pillow:
    python tools/night-light/paper-edge.py

edge-around.webp  paper with a hole for the painting beside the text. Only for browsers
                  that cannot run the scene, whose last shader paints this edge itself
edge-top.webp     the paper's top edge on narrow screens (flipped for the bottom)

Alpha is how far the paint is thinned: 0 full night, 1 bare paper. The colours stand in
for a thinned night. The paper is --paper in app/night-light/home.css.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[2] / "public/night-light"
PAPER = np.array([251, 248, 241]) / 255
NIGHT = np.array([[14, 34, 112], [10, 62, 132], [16, 104, 128], [52, 44, 118]]) / 255  # the night's own pigments: sky, sea, aurora, dusk


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(rng, h, w, size):
    coarse = max(1, size / 4)  # broad shapes are drawn small and enlarged
    size, rows, columns = size / coarse, int(h / coarse) + 2, int(w / coarse) + 2
    pad = int(4 * size)
    n = cv2.GaussianBlur(rng.standard_normal((rows + 2 * pad, columns + 2 * pad)), (0, 0), size)
    n = (n / n.std())[pad:pad + rows, pad:pad + columns]
    return cv2.resize(n, (int(columns * coarse), int(rows * coarse)), interpolation=cv2.INTER_CUBIC)[:h, :w]


def around(seed):
    """The painting's shape, as in SHADERS.grade, for the left 48% of a 1440 x 900 window."""
    rng, h, w = np.random.default_rng(seed), 900, 691
    y, x = np.mgrid[:h, :w] / h
    dx, dy = np.abs(x - .23 * 1.6) - (.23 * 1.6 - .07) + .26, np.abs(y - .505) - .445 + .26
    rim = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - .26
    rim += .022 * noise(rng, h, w, 90) + .011 * noise(rng, h, w, 34) + .004 * noise(rng, h, w, 11)
    return (1 - step(-.17, 0, rim)) * step(1, .96, x * h / w)


def paint(along, across, grain, seed):
    """How much paint is left: a soft edge, then two thin washes that dried on their own."""
    rng, scale = np.random.default_rng(seed), along / 900
    x = np.linspace(0, 1, across)[None].repeat(along, 0)
    y = np.linspace(0, 1, along)[:, None].repeat(across, 1)

    def wander(*amounts):
        fields = [noise(rng, along, across, size * scale) for size in (110, 45, 18, 7)]
        return sum(a * n for a, n in zip(amounts, fields)), fields

    def wash(x, end, amount, rim, dry):
        """Crisp with a darker rim where it dried, lost where it stayed wet."""
        blur = .012 + .15 * (1 - dry)
        inside = 1 - step(end - blur, end + blur * .6, x)
        return amount * inside * (1 - .55 * step(end - .42, end, x)) + rim * dry * inside * np.exp(-((x - end + .02) / .02) ** 2)

    sweep = .085 * np.sin(y * 5.2 + .6) + .043 * np.sin(y * 11 + 2)
    (a, _), (b, two), (c, three) = wander(.055, .055, .02, .007), wander(.08, .06, .02, .006), wander(.085, .065, .024, .006)
    dry = step(-.5, .9, .7 * three[0] + .7 * two[1])
    left = .80 * (1 - step(.02, .70, x + sweep + a)) ** 1.25
    left += wash(x + .8 * sweep + b, .71, .13, .035, dry) + wash(x + .5 * sweep + c, .86, .07, .022, 1 - .8 * dry)
    left *= 1 + grain * (.6 * noise(rng, along, across, scale) + .4 * noise(rng, along, across, 2 * scale)) * step(1, .4, left)
    left = np.clip(left, 0, 1)
    return (left + (1 - left) * step(.06, 0, x)) * step(1, .97, x)  # meets the plain night and the plain paper


def save(name, left):
    # Lay paper-coloured paint of this strength over the night to get the night thinned.
    levels = np.linspace(0, 1, 256)[:, None, None]
    thinned = PAPER * NIGHT ** levels
    colour = ((thinned - NIGHT * levels) / np.maximum(1 - levels, .02)).mean(1)
    index = (left * 255).round().astype(int)
    rgba = np.dstack([np.clip(colour[index], 0, 1) * 255, 255 - index]).round().astype(np.uint8)
    Image.fromarray(rgba).save(out / name, quality=88, alpha_quality=90, method=6)
    print(name, rgba.shape[1::-1], (out / name).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    save("edge-around.webp", around(5))
    save("edge-top.webp", paint(1500, 200, .07, 6).T)
