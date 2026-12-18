"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type Props = {
  /** 0 at the top of the hero, 1 when it has been scrolled through. */
  progressRef: React.RefObject<number>;
  /** Becomes true when the loader has gone, which starts the drawing-in. */
  started: boolean;
  /** "hero": centred, turned by scroll. "menu": large, cut off at the left edge, turning slowly. */
  variant?: "hero" | "menu";
};

const RED = 0xb93a36;
const RED_BRIGHT = 0xff5a52;

/** The church mark: a heartbeat line that dives into an open ring. */
function heartbeatPoints() {
  const y = 0.45;
  return [
    [-1.6, y],
    [-0.95, y],
    [-0.82, y + 0.16],
    [-0.68, y - 0.12],
    [-0.5, y],
    [-0.3, y],
    [-0.13, 1.35], // the big beat up
    [0.0, -0.38], // down into the ring
    [0.13, 0.8],
    [0.26, y - 0.14],
    [0.4, y + 0.1],
    [0.55, y],
    [1.6, y],
  ].map(([x, yy]) => new THREE.Vector3(x, yy, 0));
}

export default function HeartbeatMark({ progressRef, started, variant = "hero" }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(started);

  useEffect(() => {
    startedRef.current = started;
  }, [started]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- renderer, scene, camera ----------
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    // ---------- lights ----------
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(RED_BRIGHT, 30, 12);
    rim.position.set(2.5, -1, -3);
    scene.add(rim);
    const pulseLight = new THREE.PointLight(RED_BRIGHT, 0, 3);
    scene.add(pulseLight);

    // ---------- the mark ----------
    const material = new THREE.MeshStandardMaterial({
      color: RED,
      emissive: RED,
      emissiveIntensity: 0.25,
      metalness: 0.45,
      roughness: 0.32,
    });

    const mark = new THREE.Group();
    scene.add(mark);

    // Heartbeat: straight segments so the corners stay sharp like the logo.
    const path = new THREE.CurvePath<THREE.Vector3>();
    const pts = heartbeatPoints();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const radial = 12;
    const tubular = 600;
    const lineGeo = new THREE.TubeGeometry(path, tubular, 0.055, radial, false);
    const lineIndexCount = lineGeo.index ? lineGeo.index.count : 0;
    const line = new THREE.Mesh(lineGeo, material);
    mark.add(line);

    // Rounded ends on the line.
    const capGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const capStart = new THREE.Mesh(capGeo, material);
    capStart.position.copy(pts[0]);
    const capEnd = new THREE.Mesh(capGeo, material);
    capEnd.position.copy(pts[pts.length - 1]);
    mark.add(capStart, capEnd);

    // Ring, open at the top where the line passes through.
    const gap = 0.62;
    const ringGeo = new THREE.TorusGeometry(0.6, 0.085, 24, 160, Math.PI * 2 - gap);
    const ringMat = material.clone();
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.z = Math.PI / 2 + gap / 2;
    ring.position.set(0, -0.45, 0);
    mark.add(ring);

    // A bright bead that runs along the line like a pulse.
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd6d3, transparent: true, opacity: 0 }),
    );
    mark.add(bead);

    // Centre the mark on its own middle.
    const box = new THREE.Box3().setFromObject(mark);
    const centre = box.getCenter(new THREE.Vector3());
    mark.children.forEach((c) => c.position.sub(centre));
    const markSize = box.getSize(new THREE.Vector3());

    // ---------- sizing ----------
    let baseScale = 1;
    let liftY = 0;
    let shiftX = 0;
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const visW = visH * camera.aspect;
      const narrow = w < 700;
      if (variant === "menu") {
        // Big, with its left half running off the edge of the screen.
        baseScale = (visH * 0.62) / markSize.y;
        shiftX = -visW / 2 + markSize.x * baseScale * 0.22;
        liftY = 0;
      } else {
        baseScale = Math.min((visW * (narrow ? 0.74 : 0.34)) / markSize.x, (visH * 0.36) / markSize.y);
        liftY = visH * (narrow ? 0.12 : 0.1);
        shiftX = 0;
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // ---------- pointer tilt ----------
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // ---------- only draw while on screen ----------
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    // ---------- loop ----------
    const clock = new THREE.Clock();
    let drawStart = -1;
    let raf = 0;
    const beatEvery = 2.4; // seconds per heartbeat
    const tmp = new THREE.Vector3();

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();
      const p = Math.min(Math.max(progressRef.current ?? 0, 0), 1);

      // Draw the line in once the loader has gone.
      let drawn = 1;
      if (!reduceMotion) {
        if (startedRef.current && drawStart < 0) drawStart = t;
        drawn = drawStart < 0 ? 0 : Math.min((t - drawStart) / 1.6, 1);
        drawn = 1 - Math.pow(1 - drawn, 3);
      }
      const steps = Math.floor(lineIndexCount / (radial * 6));
      lineGeo.setDrawRange(0, Math.floor(steps * drawn) * radial * 6);
      capStart.visible = drawn > 0;
      capEnd.visible = drawn >= 1;
      ring.scale.setScalar(0.001 + Math.min(Math.max((drawn - 0.35) / 0.4, 0), 1) * 0.999);

      // Pulse running along the line, then a flash in the ring.
      if (!reduceMotion && drawn >= 1) {
        const phase = (t % beatEvery) / beatEvery;
        const run = Math.min(phase / 0.55, 1);
        path.getPointAt(run, tmp);
        bead.position.copy(tmp).sub(centre);
        const beadOn = phase < 0.55 ? Math.sin(run * Math.PI) : 0;
        (bead.material as THREE.MeshBasicMaterial).opacity = beadOn;
        pulseLight.position.copy(bead.position).applyMatrix4(mark.matrixWorld);
        pulseLight.intensity = beadOn * 6;
        // The ring glows as the pulse reaches the bottom of the beat.
        const hit = Math.exp(-Math.pow((phase - 0.3) * 9, 2));
        ringMat.emissiveIntensity = 0.25 + hit * 1.4;
        material.emissiveIntensity = 0.25 + hit * 0.35;
      }

      // Scroll turns the mark round and brings it closer; the pointer tilts it.
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      const sway = reduceMotion ? 0 : Math.sin(t * 0.5) * 0.12;
      if (variant === "menu") {
        mark.rotation.y = -0.55 + (reduceMotion ? 0 : Math.sin(t * 0.35) * 0.3) + pointer.x * 0.15;
        mark.rotation.x = pointer.y * 0.1;
        mark.scale.setScalar(baseScale);
        mark.position.set(shiftX, liftY, 0);
      } else {
        mark.rotation.y = p * Math.PI * 1.5 + pointer.x * 0.3 + sway;
        mark.rotation.x = pointer.y * 0.18 - p * 0.25;
        mark.scale.setScalar(baseScale * (1 + p * 0.35));
        mark.position.set(shiftX, liftY - p * 0.25, 0);
      }

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      lineGeo.dispose();
      capGeo.dispose();
      ringGeo.dispose();
      bead.geometry.dispose();
      (bead.material as THREE.Material).dispose();
      material.dispose();
      ringMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progressRef, variant]);

  return <div ref={hostRef} aria-hidden="true" style={{ position: "absolute", inset: 0 }} />;
}
