# Night light prototype

A standalone opening screen: the research world sleeps at night and wakes where
the pointer's light passes. It is not linked from the site or part of its build.

View it with `python3 -m http.server` in this folder.

- Each island is a section of the site: observatory for publications, workshop
  for projects, greenhouse for experience, signal station for contact, and the
  plaza for the about text. The text lives in `index.html`; `sections.js` links
  it to the scene. Add a project there with `data-lantern` and it gets a
  lantern; only the open project's lantern is bright and named. Opening a section
  softens and dims the other islands.
- Waking all four islands raises the aurora. Each island also has its own effect:
  a constellation, radio rings, paper lanterns, glowing leaves.
- `upscale.py` enlarges `public/prototype-art/research-world.png` with
  Real-ESRGAN (BSD-3-Clause, weights downloaded separately).
- `build-layers.py` splits the result into the layers in `assets/`.
- The page starts with the original-size pictures, then swaps in larger ones:
  double size on phones, triple size elsewhere.
- Aurora, reflections and mist are drawn on a canvas 0.4 times the size, and the
  sharp drawing goes over them. That is where most of the speed comes from.
- The picture is drawn smaller only while frames stay late, and larger again
  afterwards. Press F for the frame rate and the size being drawn.
- With reduced motion the page draws one still frame. Without WebGL2 it shows
  the painted layers.
