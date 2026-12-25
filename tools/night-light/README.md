# Night light

The homepage's scene: the research world sleeps at night and wakes where the
pointer's light passes. The code is in `app/night-light/`, its pictures in
`public/night-light/`.

- `sections.js` owns navigation, panels and addresses; `scene.js` owns the light,
  the camera and the drawing; `shaders.js` holds the shaders; `start.tsx` starts
  them once React has the page.
- Each island is a section: observatory for research, workshop for projects,
  greenhouse for experience, signal station for contact, and the plaza for the
  about text and education.
- A research item with `data-star` is a star (up to four), a project with
  `data-lantern` is a lantern. Only the open one is bright and named.
- `data-note` on a section is the small line under its island's name.
- Each panel ends with a link to the next section. Items have addresses too,
  such as `#pynol`. Opening a section softens and dims the other islands.
- Waking all four islands raises the aurora. Each island also has its own effect:
  a constellation, radio rings, paper lanterns, glowing leaves.
- The page starts with the original-size pictures, then swaps in larger ones:
  double size on phones, triple size elsewhere.
- Aurora, reflections and mist are drawn on a canvas 0.4 times the size, and the
  sharp drawing goes over them. That is where most of the speed comes from.
- The picture is drawn smaller only while frames stay late, and larger again
  afterwards. Press F for the frame rate and the size being drawn.
- With reduced motion the page draws one still frame. Without WebGL2 it shows
  the painted layers.

## Pictures

- `upscale.py` enlarges `public/prototype-art/research-world.png` with
  Real-ESRGAN (BSD-3-Clause, weights downloaded separately).
- `build-layers.py` splits the result into the layers in `public/night-light/`.
- `research.webp`, `projects.webp` and `public/og-night-light.jpg` are still
  frames of the scene. `robot-arm.webp` is a smaller copy of
  `public/prototype-art/robotics-garden-v1.png`.
