# Night light prototype

A standalone opening screen: the research world sleeps at night and wakes where
the pointer's light passes. It is not linked from the site or part of its build.

View it with `python3 -m http.server` in this folder.

- Waking all four islands raises the aurora. Each island also has its own effect:
  a constellation, radio rings, paper lanterns, glowing leaves.
- `upscale.py` enlarges `public/prototype-art/research-world.png` with
  Real-ESRGAN (BSD-3-Clause, weights downloaded separately).
- `build-layers.py` splits the result into the layers in `assets/`.
- The page starts with the original-size pictures, then swaps in larger ones:
  double size on phones, triple size elsewhere.
- Resolution drops only while frames stay slow, and comes back afterwards.
- With reduced motion the page draws one still frame. Without WebGL2 it shows
  the painted layers.
