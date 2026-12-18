// A soft, slowly breathing worship pad made in the browser, so the Sound
// switch works without an audio file. Swap for a recorded track later.

type Pad = {
  stop: () => void;
  /** False until the browser lets the page play sound (after a first click). */
  readonly running: boolean;
  resume: () => Promise<void>;
};

const CHORD = [130.81, 196.0, 246.94, 293.66, 329.63]; // C3 G3 B3 D4 E4 (Cmaj9)

export function startPad(): Pad | null {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  const ctx = new AC();
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0, now);
  master.gain.linearRampToValueAtTime(0.16, now + 2.5);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.Q.value = 0.6;

  // The filter opens and closes slowly, like breathing.
  const lfo = ctx.createOscillator();
  const lfoDepth = ctx.createGain();
  lfo.frequency.value = 0.08;
  lfoDepth.gain.value = 450;
  lfo.connect(lfoDepth).connect(filter.frequency);
  lfo.start();

  filter.connect(master).connect(ctx.destination);

  const oscs: OscillatorNode[] = [lfo];
  CHORD.forEach((freq, i) => {
    for (const detune of [-7, 7]) {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.5 : 0.22;
      osc.connect(g).connect(filter);
      osc.start();
      oscs.push(osc);
    }
  });

  return {
    get running() {
      return ctx.state === "running";
    },
    resume: () => ctx.resume(),
    stop() {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(0, t + 0.8);
      window.setTimeout(() => {
        oscs.forEach((o) => o.stop());
        void ctx.close();
      }, 900);
    },
  };
}
