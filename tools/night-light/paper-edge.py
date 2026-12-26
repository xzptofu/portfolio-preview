#!/usr/bin/env python3
"""Draw the edges where the night runs into the paper, like watercolour.

Needs numpy, opencv-python-headless and pillow:
    python tools/night-light/paper-edge.py

edge-side.webp  the paper's left edge, beside the scene
edge-top.webp   its top edge on narrow screens (flipped for the bottom)

The pictures hold the paper's own colour, --paper in app/night-light/home.css, and only
their alpha varies.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

out = Path(__file__).resolve().parents[2] / "public/night-light"
PAPER = (251, 248, 241)
rng = np.random.default_rng(7)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def edge(along, across):
    """Alpha from 0 to 1 across, with a wandering, slightly grainy front."""
    noise, total = np.zeros((along, across)), 0
    for size, amount in [(105, 1), (40, .5), (14, .2), (4, .07)]:
        n = cv2.GaussianBlur(rng.standard_normal((along + 8 * size, across + 8 * size)), (0, 0), size)[4 * size:4 * size + along, 4 * size:4 * size + across]
        noise += amount * n / n.std()
        total += amount ** 2
    x = np.linspace(0, 1, across)[None].repeat(along, 0)
    return step(.28, .80, x + .085 * noise / total ** .5) * step(0, .2, x)


def save(name, alpha):
    rgba = np.dstack([np.full(alpha.shape, c, np.uint8) for c in PAPER] + [(alpha * 255).round().astype(np.uint8) // 3 * 3])
    Image.fromarray(rgba).save(out / name, lossless=True, exact=True, quality=100, method=6)
    print(name, (out / name).stat().st_size // 1024, "KB")


def closed(alpha):  # solid at the far end, so it meets the plain paper without a seam
    x = np.linspace(0, 1, alpha.shape[1])[None]
    return np.maximum(alpha, step(.82, .97, x))


save("edge-side.webp", closed(edge(900, 300)))
save("edge-top.webp", closed(edge(1200, 110)).T)
