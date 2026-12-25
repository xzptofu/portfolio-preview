# Night light

The homepage's scene: the research world sleeps at night and wakes where the
pointer's light passes. The code is in `app/night-light/`, its pictures in
`public/night-light/`.

- `sections.js` reads the scroll and owns navigation, names and addresses; `scene.js`
  owns the light, the camera and the drawing; `shaders.js` holds the shaders;
  `start.tsx` starts them once React has the page.
- The page is one scroll. The section crossing the middle of the window is the one
  being read, and the camera flies to its island: plaza for the about text and
  education, observatory for research, workshop for projects, greenhouse for
  experience, signal station for contact.
- A click on an island, a name or the navigation scrolls to a neighbour, or fades the
  text and flies straight to anything further away.
- A research item with `data-star` is a star (up to four), a project with
  `data-lantern` is a lantern. Only the one being read is bright and named.
- `data-note` on a section is the small line under its island's name.
- Items have addresses too, such as `#pynol`.
- On narrow screens each section opens with a window onto its island, and the text
  then scrolls over it.
- Waking all four islands raises the aurora. Each island also has its own effect:
  a constellation, radio rings, paper lanterns, glowing leaves.
- The page starts with the original-size pictures, then swaps in larger ones:
  double size on phones, triple size elsewhere.
- Aurora, reflections and mist are drawn on a canvas 0.4 times the size, and the
  sharp drawing goes over them. That is where most of the speed comes from.
- While someone reads, half the frames are drawn, and none when the text covers the scene.
- The picture is drawn smaller only while frames stay late, and larger again
  afterwards. Press F for the frame rate and the size being drawn.
- With reduced motion the page draws one still frame. Without WebGL2 it shows
  the painted layers.

## Pictures

- `upscale.py` enlarges `public/prototype-art/research-world.png` with
  Real-ESRGAN (BSD-3-Clause, weights downloaded separately).
- `build-layers.py` splits the result into the layers in `public/night-light/`.
- `public/og-night-light.jpg` is a still frame of the scene.
