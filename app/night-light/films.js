// A short film in the text plays by itself, silently, while it is in view, and is not even
// loaded before that. Its button pauses it until asked again; for visitors who prefer less
// motion, or where the browser refuses to play, the button starts it.
export function startFilms() {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const film of document.querySelectorAll(".film")) {
    const video = film.querySelector("video"), button = film.querySelector("button");
    let wanted = !still;
    const play = () => video.play().catch(() => {}); // refused, or stopped again before it began
    const show = () => { film.classList.toggle("playing", !video.paused); button.setAttribute("aria-label", video.paused ? "Play the video" : "Pause the video"); };
    const toggle = () => { wanted = video.paused; if (wanted) play(); else video.pause(); };
    video.muted = true; video.controls = false; button.hidden = false; // without scripts it keeps the browser's own controls
    video.addEventListener("play", show); video.addEventListener("pause", show); show();
    button.addEventListener("click", toggle); video.addEventListener("click", toggle);
    new IntersectionObserver(([{ isIntersecting }]) => { if (!isIntersecting) video.pause(); else if (wanted) play(); }, { threshold: .3 }).observe(video);
  }
}
