# Night light

The homepage's scene: the research world sleeps at night and wakes where the
pointer's light passes. The code is in `app/night-light/`, its pictures in
`public/night-light/`.

- `sections.js` brings in the white card, reads the scroll and owns navigation, names and
  addresses; `scene.js` owns the light, the camera and the drawing; `shaders.js` holds
  the shaders; `start.tsx` starts them once React has the page.
- A first visit opens on the whole scene, then the card with the text appears by itself,
  or at once when the visitor scrolls. An address with a `#`, going back and reduced
  motion skip the opening.
- A click on the sky, or on the button, puts the card aside to show all the islands, and
  brings it back.
- As the text scrolls the camera flies to the island of the section being read: plaza
  for the about text, observatory for research, greenhouse for experience and
  education, workshop for projects, signal station for contact.
- A click on an island, a name or the navigation scrolls to a neighbour, or fades the
  text and flies straight to anything further away.
- A research item with `data-star` is a star (up to four), a project with
  `data-lantern` is a lantern. Only the one being read is bright and named.
- Items have addresses too, such as `#pynol`.
- The scene lies over the text. Its last shader leaves a clear window for the card, so the
  text scrolls inside the card with the page itself, and nothing has to follow it. Before
  the scene starts, and where WebGL2 is missing, `clip-path` on `.sky` cuts the same
  window. `plate` in `sections.js` frames each island beside the card.
- On narrow screens each section opens with a window onto its island, and its white
  sheet then scrolls over it.
- The island being read stays awake. In the whole view, and beside the about text, all of
  them do.
- When the graphics card resets, the painted layers stand in and the scene is built again.
- Waking all four islands raises the aurora. Each island also has its own effect:
  a constellation, radio rings, paper lanterns, glowing leaves.
- The page starts with the original-size pictures, then swaps in larger ones:
  double size on phones, triple size elsewhere.
- Aurora, reflections and mist are drawn on a canvas 0.4 times the size, and the
  sharp drawing goes over them. That is where most of the speed comes from.
- While someone reads, half the frames are drawn, and none when a sheet covers
  the scene. Nothing is painted behind the card.
- The picture is drawn smaller only while frames stay late, and larger again
  afterwards. Press F for the frame rate and the size being drawn.
- With reduced motion the page draws one still frame. Without WebGL2 it shows
  the painted layers.

## Pictures

- `upscale.py` enlarges `public/prototype-art/research-world.png` with
  Real-ESRGAN (BSD-3-Clause, weights downloaded separately).
- `build-layers.py` splits the result into the layers in `public/night-light/`.
- `public/og-night-light.jpg` is a still frame of the scene.
