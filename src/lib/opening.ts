/** How the home page's film comes in once the loader has gone: a small window
    of it rises to the middle of the plain screen and grows to fill it, the
    picture easing back from close up. */
const DELAY = 600; // while the loader's rings draw in
const LENGTH = 1900;
const RISE = [0, 0.62]; // each part's share of the length; the two overlap,
const GROW = [0.3, 1]; // so the window never stops on its way
const CLOSE = 1.3; // how close up the picture starts
// How far it starts moved over (percent of the screen: left, down), so that
// the small window frames the singer's face in the film's first shot.
const SHIFT = { wide: [-15, 21], upright: [-28, 14] };

/** When the window first shows, and when it fills the screen. */
export const OPENING = { shows: DELAY, ends: DELAY + LENGTH };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (t: number) => 1 - (1 - t) ** 4;
const easeInOut = (t: number) =>
  t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;

/** Every step is worked out beforehand and only moves and scales, so the
    graphics chip plays it alone, however busy the page is. `film` is scaled
    back by as much as the window is, so the picture is never squashed. */
export function playOpening(frame: Element, film: Element) {
  const upright = window.matchMedia("(orientation: portrait)").matches;
  const [w, h] = upright ? [0.6, 0.42] : [0.4, 0.5];
  const shift = upright ? SHIFT.upright : SHIFT.wide;
  const steps = Math.ceil((LENGTH / 1000) * 60);
  const frames: Keyframe[] = [];
  const films: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const at = i / steps;
    const rise = easeOut(clamp((at - RISE[0]) / (RISE[1] - RISE[0])));
    const grow = easeInOut(clamp((at - GROW[0]) / (GROW[1] - GROW[0])));
    const [x, y] = [w + (1 - w) * grow, h + (1 - h) * grow];
    const zoom = CLOSE + (1 - CLOSE) * grow;
    // From just under the screen's bottom edge.
    const down = (1 - rise) * (50 + h * 50);
    frames.push({ transform: `translateY(${down}%) scale(${x}, ${y})` });
    const [left, top] = shift.map((n) => n * (1 - grow));
    films.push({
      transform: `translate(${left / x}%, ${top / y}%) scale(${zoom / x}, ${zoom / y})`,
    });
  }
  const timing: KeyframeAnimationOptions = {
    duration: LENGTH,
    delay: DELAY,
    fill: "backwards",
  };
  const playing = [frame.animate(frames, timing), film.animate(films, timing)];
  return () => playing.forEach((a) => a.cancel());
}
