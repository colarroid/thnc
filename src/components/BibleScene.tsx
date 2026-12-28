"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { startPainter } from "@/lib/biblePainter";

/*
  An open Bible for the menu. The book itself is the "Open Bible" model by
  VHM777 (sketchfab.com/gizacorp01), CC BY 4.0: leather cover, gilt page
  edges and ribbon. Its two printed pages are replaced with King James pages
  painted in the browser, plus one leaf that turns over them.

  Like the barrel in the reference, it only moves when the menu list moves:
  each step of the list turns one leaf, forwards scrolling down and back
  scrolling up. The spine sits near the left edge, so the left-hand page runs
  off screen.

  Units: one page is W wide (spine to fore-edge) and D deep (head to tail).
  x runs across the book (spine at 0), y up, z towards the viewer.
*/

const MODEL_URL = "/models/open-bible.glb";
// Measured from the model, in its own units once levelled: how high the
// right-hand page stands at each distance from the spine.
const PROFILE: [number, number][] = [
  [0.7, 133.3],
  [23, 243.6],
  [102.7, 332.9],
  [224.1, 384.4],
  [355.7, 395.1],
  [529.7, 368.4],
  [709.4, 301.5],
  [876.8, 242.7],
  [993.6, 204],
  [1110.5, 177],
  [1127.6, 173.3],
  [1134.8, 171.8],
];
const MODEL_TILT = -0.255; // the model is stored tipped by this much about x
const MODEL_PAGE_W = 1134.1;
const MODEL_PAGE_D = 1466.9;
const MODEL_PAGE_MID_Z = -59.2;

const W = 1.5;
const S = W / MODEL_PAGE_W; // model units to book units
const D = MODEL_PAGE_D * S;
const SEGS = 48; // pieces across a page, for the curl
const ROWS = 6; // pieces head to tail
const LEAD = 0.65; // how far the outer edge leads the turn (the curl)

/** Height of the right-hand page at u (0 at the spine, 1 at the fore-edge). */
function pageHeight(u: number) {
  const x = PROFILE[0][0] + u * MODEL_PAGE_W;
  let i = 0;
  while (i < PROFILE.length - 2 && PROFILE[i + 1][0] < x) i++;
  const [x0, y0] = PROFILE[i];
  const [x1, y1] = PROFILE[i + 1];
  const t = Math.min(Math.max((x - x0) / (x1 - x0), 0), 1);
  return (y0 + (y1 - y0) * t) * S;
}

const restAngles = Array.from({ length: SEGS }, (_, i) => {
  const u0 = i / SEGS;
  const u1 = (i + 1) / SEGS;
  return Math.atan2(pageHeight(u1) - pageHeight(u0), (u1 - u0) * W);
});
const SEG_LEN = restAngles.map((_, i) => Math.hypot(W / SEGS, pageHeight((i + 1) / SEGS) - pageHeight(i / SEGS)));

const smooth = (t: number) => t * t * (3 - 2 * t);

/** A page as a strip of SEGS x ROWS quads. */
function makeSheetGeometry() {
  const geo = new THREE.BufferGeometry();
  const count = (SEGS + 1) * (ROWS + 1);
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2);
  const index: number[] = [];
  for (let r = 0; r <= ROWS; r++) {
    for (let i = 0; i <= SEGS; i++) {
      const k = r * (SEGS + 1) + i;
      uv[k * 2] = i / SEGS;
      uv[k * 2 + 1] = 1 - r / ROWS; // r = 0 is the head (far side), top of the texture
      if (r < ROWS && i < SEGS) index.push(k, k + SEGS + 1, k + 1, k + 1, k + SEGS + 1, k + SEGS + 2);
    }
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(index);
  return geo;
}

const px = new Float32Array(SEGS + 1);
const py = new Float32Array(SEGS + 1);

/** Shapes a sheet for turn progress f: 0 lying on the right, 1 lying on the left. */
function shapeSheet(geo: THREE.BufferGeometry, f: number, lift: number) {
  px[0] = 0;
  py[0] = pageHeight(0);
  for (let i = 0; i < SEGS; i++) {
    const u = (i + 0.5) / SEGS;
    const s = smooth(Math.min(Math.max(f * (1 + LEAD) - LEAD * (1 - u), 0), 1));
    const a0 = restAngles[i];
    const a = a0 + (Math.PI - 2 * a0) * s;
    px[i + 1] = px[i] + Math.cos(a) * SEG_LEN[i];
    py[i + 1] = py[i] + Math.sin(a) * SEG_LEN[i];
  }
  const pos = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let r = 0; r <= ROWS; r++) {
    const z = -D / 2 + (r / ROWS) * D;
    for (let i = 0; i <= SEGS; i++) pos.setXYZ(r * (SEGS + 1) + i, px[i], py[i] + lift, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

/**
 * True when WebGL is drawn by the processor, not a graphics card (no driver,
 * remote desktops, some laptops). Then the scene is drawn more simply.
 */
function softwareGraphics() {
  const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
  if (!gl) return true;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return /swiftshader|basic render|llvmpipe|software|microsoft basic/i.test(name);
}

function disposeMaterial(m: THREE.Material) {
  for (const v of Object.values(m)) if (v instanceof THREE.Texture) v.dispose();
  m.dispose();
}

type Props = {
  /** The menu list's position (a float: 2.5 is half way between items 2 and 3). */
  turnRef: React.RefObject<number>;
  /** False while the menu is closed: the scene is kept ready but does no work. */
  active: boolean;
  className?: string;
};

export default function BibleScene({ turnRef, active, className }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const wakeRef = useRef<() => void>(() => {});
  useEffect(() => {
    activeRef.current = active;
    if (active) wakeRef.current();
  }, [active]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    const cleanups: (() => void)[] = [];

    // Setting up is done in small steps with a breath between each, so the
    // page never freezes while the Bible is prepared.
    const breathe = () =>
      new Promise<void>((r) =>
        window.requestIdleCallback ? window.requestIdleCallback(() => r(), { timeout: 500 }) : window.setTimeout(r, 30),
      );

    const start = async () => {
      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      const [gltf] = await Promise.all([loader.loadAsync(MODEL_URL), document.fonts.ready]);
      if (disposed) return;
      await breathe();
      if (disposed) return;

      // ---------- renderer ----------
      const lite = softwareGraphics();
      const renderer = new THREE.WebGLRenderer({ antialias: !lite, alpha: true, powerPreference: "high-performance" });
      // Full sharpness, up to 2x. Without a graphics card, turning pages are
      // drawn at 45%, twenty times a second (the list stays smooth), then redrawn sharp once the book is still.
      // (Drawn a little larger than the screen when still: smooths the edges
      // that the lighter mode cannot.)
      const sharpRatio = lite ? Math.min(window.devicePixelRatio * 1.6, 2) : Math.min(window.devicePixelRatio, 2);
      const movingRatio = lite ? 0.45 : sharpRatio;
      renderer.setPixelRatio(movingRatio);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.9;
      renderer.shadowMap.enabled = !lite;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      host.appendChild(renderer.domElement);
      const maxAniso = lite ? 2 : renderer.capabilities.getMaxAnisotropy();

      const scene = new THREE.Scene();
      // Soft studio reflections, so leather and gold read as real materials.
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      await breathe();
      if (disposed) {
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        return;
      }
      scene.environmentIntensity = 0.35;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      const target = new THREE.Vector3(0, 0, 0.15);
      camera.position.set(0.2, 4.4, 3.9);
      camera.lookAt(target);

      // ---------- light: one warm reading lamp, plus a faint red rim ----------
      scene.add(new THREE.HemisphereLight(0xfff1dd, 0x120806, 0.35));
      const lamp = new THREE.DirectionalLight(0xffe3bd, 2.1);
      lamp.position.set(-2.4, 5, 2.2);
      lamp.castShadow = true;
      lamp.shadow.mapSize.set(2048, 2048);
      Object.assign(lamp.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 });
      lamp.shadow.bias = -0.0004;
      lamp.shadow.normalBias = 0.02;
      lamp.shadow.radius = 4;
      scene.add(lamp);
      const rim = new THREE.PointLight(0xe0504a, 10, 9);
      rim.position.set(2.6, 1.2, -2.2);
      scene.add(rim);

      const book = new THREE.Group();
      scene.add(book);

      // ---------- the model: cover, gilt edges, ribbon ----------
      const root = gltf.scene.getObjectByName("RootNode") ?? gltf.scene;
      root.removeFromParent();
      root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        // Its photographed pages are replaced by ours, which can turn.
        if (/text_pages/.test(o.name)) o.visible = false;
        o.castShadow = true;
        o.receiveShadow = true;
        // Tune the model's materials to look as they do in its own preview:
        // near-black leather with a soft sheen, and polished gilt edges.
        const m = o.material as THREE.MeshStandardMaterial;
        if (!(m instanceof THREE.MeshStandardMaterial)) return;
        if (m.name === "gold_paint") {
          m.color.set("#e0a64a");
          m.metalness = 1;
          m.roughness = 0.34;
          m.metalnessMap = null;
          m.roughnessMap = null;
          m.envMapIntensity = 3.2;
        } else if (m.name === "Black_Leather") {
          m.color.set("#8a7466");
          m.roughness = 0.62;
          m.envMapIntensity = 1.6;
        } else if (/^empastado/.test(m.name)) {
          m.envMapIntensity = 1.2;
        }
        m.needsUpdate = true;
      });
      const level = new THREE.Group();
      level.rotation.x = MODEL_TILT;
      level.add(root);
      const model = new THREE.Group();
      model.add(level);
      model.scale.setScalar(S);
      model.position.z = -MODEL_PAGE_MID_Z * S;
      book.add(model);

      // ---------- page textures, painted in the background ----------
      // Spread s shows page L(s) on the left and R(s) on the right; spread 0
      // opens on the first page of St. John.
      const L = (s: number) => 2 * s - 1;
      const R = (s: number) => 2 * s;
      let raf = 0;
      let dirty = true; // something changed: draw again
      const cache = new Map<number, THREE.Texture>();
      let wanted: number[] = []; // the pages round this spread, nearest first
      let painting = false;
      const paintNext = () => {
        if (painting || disposed) return;
        const k = wanted.find((w) => !cache.has(w));
        if (k === undefined) return;
        painting = true;
        painter.paint(k);
      };
      const want = (s: number) => {
        wanted = [L(s), R(s), R(s + 1), L(s + 1), R(s - 1), L(s - 1), R(s + 2), L(s + 2), R(s - 2), L(s - 2)];
        paintNext();
      };
      // Copying a page to the graphics card is quick, but not when the
      // processor stands in for one: then it waits until the list is still.
      let arrived: (() => void) | null = null;
      const painter = startPainter((k, picture) => {
        if (disposed) return;
        const keep = () => {
          arrived = null;
          painting = false;
          const t = new THREE.Texture(picture as ImageBitmap);
          t.flipY = !(picture instanceof ImageBitmap); // the worker's are flipped already
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = maxAniso;
          t.needsUpdate = true;
          renderer.initTexture(t);
          if (picture instanceof ImageBitmap) picture.close(); // the graphics card has it now
          cache.set(k, t);
          while (cache.size > 16) {
            // Drop the page furthest from the ones being read.
            const far = [...cache.keys()].reduce((a, b) => (Math.abs(b - wanted[0]) > Math.abs(a - wanted[0]) ? b : a));
            cache.get(far)?.dispose();
            cache.delete(far);
          }
          if (wanted.indexOf(k) < 4) dirty = true; // it may be showing
          paintNext();
        };
        if (lite && activeRef.current && raf) arrived = keep;
        else keep();
      });
      cleanups.push(() => painter.stop());
      // A page still being painted shows the nearest one that is ready: the
      // words cannot be read mid-turn, and nothing has to wait.
      const texFor = (k: number) => {
        const ready = cache.get(k);
        if (ready) return ready;
        let best: number | null = null;
        for (const c of cache.keys())
          if ((c - k) % 2 === 0 && (best === null || Math.abs(c - k) < Math.abs(best - k))) best = c;
        return best === null ? null : cache.get(best)!;
      };

      const pageMat = (side: THREE.Side) =>
        new THREE.MeshStandardMaterial({ side, roughness: 0.88, metalness: 0, envMapIntensity: 0.4 });

      // ---------- resting top pages, on the model's page curve ----------
      const rightGeo = makeSheetGeometry();
      shapeSheet(rightGeo, 0, 0.002);
      const rightMat = pageMat(THREE.FrontSide);
      const rightPage = new THREE.Mesh(rightGeo, rightMat);
      rightPage.receiveShadow = true;
      book.add(rightPage);

      const leftGeo = makeSheetGeometry();
      shapeSheet(leftGeo, 1, 0.002);
      const leftMat = pageMat(THREE.BackSide);
      const leftPage = new THREE.Mesh(leftGeo, leftMat);
      leftPage.receiveShadow = true;
      book.add(leftPage);

      // ---------- the leaf being turned ----------
      const leafGeo = makeSheetGeometry();
      const leafFront = pageMat(THREE.FrontSide);
      const leafBack = pageMat(THREE.BackSide);
      const leaf = new THREE.Group();
      for (const m of [leafFront, leafBack]) {
        const mesh = new THREE.Mesh(leafGeo, m);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        leaf.add(mesh);
      }
      leaf.visible = false;
      book.add(leaf);

      // ---------- framing: spine near the left edge, left page off screen ----------
      book.rotation.set(0.05, -0.32, 0);
      const resize = () => {
        const w = host.clientWidth;
        const h = host.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        const dist = camera.position.distanceTo(target);
        const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist;
        const visW = visH * camera.aspect;
        const scale = Math.min((visW * 0.8) / W, (visH * 0.6) / D);
        book.scale.setScalar(scale);
        book.position.set(-visW / 2 + visW * 0.08, -0.1, 0.1);
        dirty = true;
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      resize();

      // ---------- draw only when the list moves ----------
      let last = NaN;
      let sharp = !lite;
      let movedAt = 0;
      const setRatio = (r: number) => {
        if (renderer.getPixelRatio() === r) return;
        renderer.setPixelRatio(r);
        renderer.setSize(host.clientWidth, host.clientHeight, false);
      };
      const tick = () => {
        // Menu closed: stop.
        if (!activeRef.current) {
          raf = 0;
          arrived?.();
          return;
        }
        raf = requestAnimationFrame(tick);
        const p = turnRef.current ?? 0;
        if (p !== last || dirty) {
          if (lite && performance.now() - movedAt < 50) return;
          if (lite) {
            setRatio(movingRatio);
            sharp = false;
            movedAt = performance.now();
          }
          last = p;
          dirty = false;
          const s = Math.floor(p + 1e-4);
          const f = p - s < 0.002 ? 0 : p - s;
          leftMat.map = texFor(L(s));
          rightMat.map = texFor(f > 0 ? R(s + 1) : R(s));
          if (f > 0) {
            leafFront.map = texFor(R(s));
            leafBack.map = texFor(L(s + 1));
            shapeSheet(leafGeo, f, 0.006);
          }
          leaf.visible = f > 0;
          renderer.render(scene, camera);
          if (wanted[0] !== L(s)) want(s);
        } else if (!sharp && performance.now() - movedAt > 400) {
          // Still for a moment: one sharp frame.
          sharp = true;
          setRatio(sharpRatio);
          renderer.render(scene, camera);
        } else if (arrived && performance.now() - movedAt > 600) {
          arrived();
        }
      };
      wakeRef.current = () => {
        if (!raf && !disposed) {
          dirty = true;
          tick();
        }
      };

      cleanups.push(() => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        scene.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.geometry.dispose();
            (Array.isArray(o.material) ? o.material : [o.material]).forEach(disposeMaterial);
          }
        });

        cache.forEach((t) => t.dispose());
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      });

      // The first two pages, then the shaders (in the background where the
      // browser can), then the first frame.
      {
        const s0 = Math.floor((turnRef.current ?? 0) + 1e-4);
        want(s0);
        while (!cache.has(L(s0)) || !cache.has(R(s0))) {
          await new Promise((r) => window.setTimeout(r, 30));
          if (disposed) return;
        }
        leftMat.map = texFor(L(s0));
        rightMat.map = texFor(R(s0));
        // The turning leaf needs its picture now too, or its shader would be
        // built during the first turn.
        leafFront.map = rightMat.map;
        leafBack.map = leftMat.map;
        try {
          await renderer.compileAsync(scene, camera);
        } catch {
          /* compiled on first draw instead */
        }
        if (disposed) return;
        await breathe();
        if (disposed) return;
      }
      renderer.render(scene, camera);
      last = turnRef.current ?? 0;
      dirty = false;
      tick();
    };

    start().catch((err) => console.error("Bible scene failed to load", err));
    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, [turnRef]);

  return <div ref={hostRef} className={className} aria-hidden="true" style={{ position: "absolute", inset: 0 }} />;
}
