"use client";

import { useEffect, useRef } from "react";

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

// Slow folds of smooth noise: dark plum, with bands of the church's red where
// the folds crest. Each pixel's level is jittered before it is coloured, which
// breaks every edge into fine grain.
const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  vec2 p = (gl_FragCoord.xy - 0.5 * size) / max(size.y, size.x * 0.6) * 1.7;
  float t = time * 0.07;

  vec2 q = vec2(noise(p + vec2(0.0, t)), noise(p + vec2(5.2, 1.3 - t)));
  vec2 r = vec2(noise(p + 2.6 * q + vec2(1.7, 9.2 + t * 0.8)),
                noise(p + 2.6 * q + vec2(8.3 - t * 0.6, 2.8)));
  float fold = noise(p * 0.9 + 2.4 * r + vec2(t * 0.5, 0.0));

  float grain = hash(floor(gl_FragCoord.xy)) - 0.5;
  float crest = 1.0 - abs(fold - 0.56) * 5.5;
  float band = smoothstep(0.1, 0.9, crest + grain * 0.75);
  float haze = smoothstep(0.35, 1.0, r.x + grain * 0.5);

  vec3 col = mix(vec3(0.085, 0.045, 0.115), vec3(0.23, 0.145, 0.29), haze);
  col = mix(col, vec3(0.70, 0.085, 0.10), band * 0.9);
  col *= 0.94 + 0.12 * (grain + 0.5);
  gl_FragColor = vec4(col, 1.0);
}`;

const FRAME_MS = 1000 / 30; // slow drift: thirty frames a second is plenty
const REST_MS = 160; // still for this long after the page last moved
const MAX_PIXELS = 1_000_000; // large screens draw a little under full size

/** The hero's moving background. Without WebGL the CSS behind it shows. */
export default function HeroGlow({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const syncRef = useRef<() => void>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!canvas || !gl) return;

    const program = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const at = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const uSize = gl.getUniformLocation(program, "size");
    const uTime = gl.getUniformLocation(program, "time");

    let raf = 0;
    let last = 0;
    let time = 20;
    let moved = -REST_MS;
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (w * h)));
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, canvas.width, canvas.height);
      draw();
    };
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      // Hold while the page scrolls, so all the work goes into scrolling.
      if (now - last < FRAME_MS - 4 || now - moved < REST_MS) return;
      time += Math.min(0.1, (now - last) / 1000);
      last = now;
      draw();
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      const covered = document.body.classList.contains("no-scroll");
      if (activeRef.current && !covered && !document.hidden && !still.matches) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    syncRef.current = sync;

    const onScroll = () => (moved = performance.now());
    window.addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    // The open menu covers the page and locks its scrolling: rest meanwhile.
    const lock = new MutationObserver(sync);
    lock.observe(document.body, { attributeFilter: ["class"] });
    sync();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      lock.disconnect();
      document.removeEventListener("visibilitychange", sync);
      syncRef.current = null;
    };
  }, []);

  // Drawn only while the hero shows.
  useEffect(() => {
    activeRef.current = active;
    syncRef.current?.();
  }, [active]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
