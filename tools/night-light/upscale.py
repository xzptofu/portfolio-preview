#!/usr/bin/env python3
"""Rebuild the illustration at up to four times its size with Real-ESRGAN (BSD-3-Clause).

Needs torch, numpy and opencv-python-headless, plus weights from
https://github.com/xinntao/Real-ESRGAN/releases
    python upscale.py weights.pth input.png output.png [--scale 3] [--crop x y w h]
"""
import argparse
import cv2
import numpy as np
import torch
from torch import nn
from torch.nn import functional as F


class Dense(nn.Module):
    def __init__(self, nf=64, gc=32):
        super().__init__()
        for i in range(5):
            setattr(self, f"conv{i + 1}", nn.Conv2d(nf + i * gc, gc if i < 4 else nf, 3, 1, 1))

    def forward(self, x):
        seen = [x]
        for i in range(1, 5):
            seen.append(F.leaky_relu(getattr(self, f"conv{i}")(torch.cat(seen, 1)), 0.2))
        return self.conv5(torch.cat(seen, 1)) * 0.2 + x


class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.rdb1, self.rdb2, self.rdb3 = Dense(), Dense(), Dense()

    def forward(self, x):
        return self.rdb3(self.rdb2(self.rdb1(x))) * 0.2 + x


class Net(nn.Module):
    def __init__(self, blocks):
        super().__init__()
        self.conv_first = nn.Conv2d(3, 64, 3, 1, 1)
        self.body = nn.Sequential(*[Block() for _ in range(blocks)])
        for name in ("conv_body", "conv_up1", "conv_up2", "conv_hr"):
            setattr(self, name, nn.Conv2d(64, 64, 3, 1, 1))
        self.conv_last = nn.Conv2d(64, 3, 3, 1, 1)

    def forward(self, x):
        x = self.conv_first(x)
        x = x + self.conv_body(self.body(x))
        for conv in (self.conv_up1, self.conv_up2):
            x = F.leaky_relu(conv(F.interpolate(x, scale_factor=2, mode="nearest")), 0.2)
        return self.conv_last(F.leaky_relu(self.conv_hr(x), 0.2))


ap = argparse.ArgumentParser()
ap.add_argument("weights"), ap.add_argument("input"), ap.add_argument("output")
ap.add_argument("--scale", type=int, default=3, choices=(2, 3, 4))
ap.add_argument("--crop", type=int, nargs=4)
args = ap.parse_args()

state = torch.load(args.weights, map_location="cpu", weights_only=True)["params_ema"]
net = Net(1 + max(int(k.split(".")[1]) for k in state if k.startswith("body.")))
net.load_state_dict(state)
net.eval()
k = args.scale
img = cv2.imread(args.input)[:, :, :3]
if args.crop:
    x, y, w, h = args.crop
    img = img[y:y + h, x:x + w]
h, w = img.shape[:2]
src = torch.from_numpy(img[:, :, ::-1].copy()).permute(2, 0, 1)[None].float() / 255
out = np.zeros((h * k, w * k, 3), np.uint8)
tile, pad = 192, 16
with torch.inference_mode():
    for y in range(0, h, tile):
        for x in range(0, w, tile):
            y0, x0, y1, x1 = max(0, y - pad), max(0, x - pad), min(h, y + tile + pad), min(w, x + tile + pad)
            big = net(src[:, :, y0:y1, x0:x1])[0].clamp(0, 1).permute(1, 2, 0).numpy()[:, :, ::-1]
            part = cv2.resize(big, ((x1 - x0) * k, (y1 - y0) * k), interpolation=cv2.INTER_AREA)
            th, tw = min(tile, h - y) * k, min(tile, w - x) * k
            oy, ox = (y - y0) * k, (x - x0) * k
            out[y * k:y * k + th, x * k:x * k + tw] = np.round(part[oy:oy + th, ox:ox + tw] * 255)
        print(f"{min(h, y + tile)}/{h}", flush=True)
cv2.imwrite(args.output, out)
