// Page artwork for the 3D Bible in the menu, set like a printed King James
// Bible (the sample model's pages are a photo of one): a classic book face,
// small and dense, with narrow margins; the book name as the running head and
// bracketed page numbers; two justified columns either side of a ruled centre
// gutter; "CHAPTER 3." / "PSALM 23." headings in red with a two-line drop
// cap and the rest of the first word in capitals; small verse numbers; LORD
// in small capitals; and paper that looks photographed: uneven tone, slightly
// soft ink, and the reversed text of the other side showing through.
// The text (Job 38 to Psalm 41, KJV, public domain) is laid out once, then
// each page is painted on a canvas when the 3D scene needs it.

import kjv from "./kjvExcerpt.json";

type Book = { book: string; chapters: { n: number; v: string[] }[] };

export const PAGE_W = 1024;
export const PAGE_H = 1324; // same shape as the model's pages

/** The typeface printed Bibles use (Times and its relatives). */
export const BIBLE_SERIF = '"Times New Roman", Times, "Liberation Serif", "Noto Serif", serif';

// ---------- type and measures (canvas pixels) ----------
const BODY = 18.5; // text size
const LH = 21.5; // line height
const NUM = 10.5; // verse number size
const DROP = Math.round(LH * 2.25); // drop cap size
const HEAD_Y = 60; // running head baseline
const TOP = 82; // the text block starts here
const BOTTOM = 1282;
const OUTER = 58;
const INNER = 82; // the gutter side
const GAP = 40; // centre gutter, with a double rule
const COL_W = (PAGE_W - OUTER - INNER - GAP) / 2;
const INK = "#100c0a";
const RED = "#a8271f";

type Seg = { t: string; f: "body" | "sc" | "num" };
type Word = { segs: Seg[]; w: number };
type Line =
  | { kind: "text"; y: number; indent: number; words: Word[]; justify: boolean }
  | { kind: "heading"; y: number; text: string }
  | { kind: "drop"; y: number; text: string };
export type Page = { title?: string; head: string; range: string; cols: Line[][] };

let fonts = { body: "", sc: "", num: "", serif: BIBLE_SERIF };
let measureCtx: CanvasRenderingContext2D | null = null;

function setFonts(serif: string) {
  fonts = {
    serif,
    body: `400 ${BODY}px ${serif}`,
    sc: `400 ${Math.round(BODY * 0.78)}px ${serif}`,
    num: `400 ${NUM}px ${serif}`,
  };
}

function measure(text: string, font: string) {
  if (!measureCtx) measureCtx = document.createElement("canvas").getContext("2d")!;
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

function fontOf(f: Seg["f"]) {
  return f === "sc" ? fonts.sc : f === "num" ? fonts.num : fonts.body;
}

function wordOf(segs: Seg[]): Word {
  return { segs, w: segs.reduce((a, s) => a + measure(s.t, fontOf(s.f)) + (s.f === "num" ? 2 : 0), 0) };
}

/** A word, with LORD / GOD set in small capitals as the KJV prints them. */
function makeWord(raw: string): Word {
  const m = raw.match(/^([^A-Za-z]*)([A-Z]{2,})([^A-Za-z]*)$/);
  if (m && /^(LORD|GOD|JEHOVAH|JAH)$/.test(m[2])) {
    const segs: Seg[] = [];
    if (m[1]) segs.push({ t: m[1], f: "body" });
    segs.push({ t: m[2][0], f: "body" }, { t: m[2].slice(1), f: "sc" });
    if (m[3]) segs.push({ t: m[3], f: "body" });
    return wordOf(segs);
  }
  return wordOf([{ t: raw, f: "body" }]);
}

/** Lays the whole excerpt out into pages. */
export function layoutBible(serif = BIBLE_SERIF): { pages: Page[]; psalmsStart: number } {
  setFonts(serif);
  const space = measure(" ", fonts.body);
  const dropFont = `400 ${DROP}px ${serif}`;
  const pages: Page[] = [];
  const refs: { book: string; ch: number }[][] = [];
  let page: Page | null = null;
  let col = 0;
  let y = 0;
  let colTop = TOP;

  const newPage = (title?: string): Page => {
    const p: Page = { title, head: "", range: "", cols: [[], []] };
    pages.push(p);
    refs.push([]);
    page = p;
    col = 0;
    colTop = title ? TOP + 112 : TOP;
    y = colTop;
    return p;
  };
  const cur = () => page ?? newPage();
  const room = (h: number) => y + h <= BOTTOM;
  const nextCol = () => {
    if (col === 0) {
      col = 1;
      y = colTop;
    } else newPage();
  };
  const atTop = () => y === colTop;
  const note = (book: string, ch: number) => {
    const r = refs[refs.length - 1];
    if (!r.some((x) => x.book === book && x.ch === ch)) r.push({ book, ch });
  };

  let psalmsStart = 0;
  for (const b of kjv as Book[]) {
    const isPsalms = b.book === "Psalms";
    if (isPsalms) {
      newPage("THE BOOK OF PSALMS.");
      psalmsStart = pages.length - 1;
    } else cur();

    for (const ch of b.chapters) {
      // "CHAPTER 38." / "PSALM 23.", kept with at least three lines of text.
      const gap = atTop() ? 0 : LH * 0.45;
      if (!room(gap + LH * 4.3)) nextCol();
      else y += gap;
      y += LH * 1.25;
      cur().cols[col].push({
        kind: "heading",
        y: y - LH * 0.3,
        text: `${isPsalms ? "PSALM" : "CHAPTER"} ${ch.n}.`,
      });
      note(b.book, ch.n);

      let dropLeft = 0;
      let dropW = 0;

      ch.v.forEach((text, vi) => {
        const raw = text.split(/\s+/).filter(Boolean);
        let words: Word[];
        if (vi === 0) {
          // Drop cap: the first letter two lines deep, the rest of the word in capitals.
          const first = raw[0];
          const at = first.search(/[A-Za-z]/);
          const letter = first[at] ?? first[0];
          const rest = (first.slice(0, Math.max(at, 0)) + first.slice(at + 1)).toUpperCase();
          words = raw.slice(1).map(makeWord);
          if (rest) words.unshift(wordOf([{ t: rest, f: "body" }]));
          dropLeft = 2;
          dropW = measure(letter, dropFont) + 5;
          cur().cols[col].push({ kind: "drop", y: y + LH * 2, text: letter });
        } else {
          words = raw.map(makeWord);
          words[0] = wordOf([{ t: String(vi + 1), f: "num" }, ...words[0].segs]);
        }
        let i = 0;
        while (i < words.length) {
          if (!room(LH)) {
            nextCol();
            note(b.book, ch.n);
          }
          const indent = dropLeft > 0 ? dropW : 0;
          const line: Word[] = [];
          let w = 0;
          while (i < words.length) {
            const add = (line.length ? space : 0) + words[i].w;
            if (line.length && w + add > COL_W - indent) break;
            line.push(words[i]);
            w += add;
            i++;
          }
          y += LH;
          cur().cols[col].push({ kind: "text", y, indent, words: line, justify: i < words.length });
          if (dropLeft > 0) dropLeft--;
        }
      });
    }
  }

  // Running heads: "PSALMS." centred, chapters on the inner side ("22, 23").
  pages.forEach((p, k) => {
    const r = refs[k];
    if (!r.length) return;
    const first = r[0];
    const last = r[r.length - 1];
    p.head = `${last.book.toUpperCase()}.`;
    if (first.book !== last.book || first.ch === last.ch) p.range = String(last.ch);
    else if (last.ch === first.ch + 1) p.range = `${first.ch}, ${last.ch}`;
    else p.range = `${first.ch}–${last.ch}`;
  });

  return { pages, psalmsStart };
}

/** Small seeded random numbers, so each page's paper is the same every time. */
function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Letter-spaced capitals, centred on cx. */
function spaced(g: CanvasRenderingContext2D, text: string, cx: number, y: number, tracking: number) {
  const chars = [...text];
  const widths = chars.map((c) => g.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    g.fillText(c, x, y);
    x += widths[i] + tracking;
  });
}

function rule(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number) {
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}

/** Paints a page's type. gutterLeft: the spine is on the left of this page. */
function paintText(g: CanvasRenderingContext2D, page: Page, pageNo: number, gutterLeft: boolean, seed: number) {
  const r = rand(seed);
  const left = gutterLeft ? INNER : OUTER;
  const right = PAGE_W - (gutterLeft ? OUTER : INNER);
  const mid = (left + right) / 2;
  g.fillStyle = INK;
  g.strokeStyle = INK;
  g.textBaseline = "alphabetic";

  // Running head: "[ 613" on the outer corner, "PSALMS." centred, chapters inside.
  g.font = `400 19px ${fonts.serif}`;
  spaced(g, page.head, mid, HEAD_Y, 1.6);
  const pn = gutterLeft ? `${pageNo} ]` : `[ ${pageNo}`;
  g.fillText(pn, gutterLeft ? right - g.measureText(pn).width : left, HEAD_Y);
  g.font = `400 16px ${fonts.serif}`;
  g.fillText(page.range, gutterLeft ? left : right - g.measureText(page.range).width, HEAD_Y);
  rule(g, left, HEAD_Y + 9, right, HEAD_Y + 9, 1.1);

  // Book title across both columns.
  if (page.title) {
    g.font = `400 34px ${fonts.serif}`;
    spaced(g, page.title, mid, TOP + 52, 3.5);
    rule(g, mid - 110, TOP + 74, mid + 110, TOP + 74, 0.9);
    rule(g, mid - 110, TOP + 78, mid + 110, TOP + 78, 0.9);
  }

  // Double rule down the centre gutter.
  const colTop = page.title ? TOP + 112 : TOP;
  let lastY = colTop;
  page.cols.forEach((c) => c.forEach((l) => (lastY = Math.max(lastY, l.y))));
  rule(g, mid - 2.5, colTop + 4, mid - 2.5, lastY + 5, 0.8);
  rule(g, mid + 2.5, colTop + 4, mid + 2.5, lastY + 5, 0.8);

  g.font = fonts.body;
  const space = g.measureText(" ").width;
  page.cols.forEach((lines, ci) => {
    const x0 = ci === 0 ? left : mid + GAP / 2;
    for (const l of lines) {
      if (l.kind === "heading") {
        g.fillStyle = RED;
        g.font = `400 15px ${fonts.serif}`;
        spaced(g, l.text, x0 + COL_W / 2, l.y, 1.8);
        g.fillStyle = INK;
        continue;
      }
      if (l.kind === "drop") {
        g.fillStyle = RED;
        g.font = `400 ${DROP}px ${fonts.serif}`;
        g.fillText(l.text, x0 - 1, l.y);
        g.fillStyle = INK;
        continue;
      }
      // Ink is never perfectly even on a press.
      const base = g.globalAlpha;
      g.globalAlpha = base * (0.86 + r() * 0.14);
      const natural = l.words.reduce((a, w) => a + w.w, 0);
      const gaps = l.words.length - 1;
      const sp = l.justify && gaps > 0 ? (COL_W - l.indent - natural) / gaps : space;
      let x = x0 + l.indent;
      for (const w of l.words) {
        let wx = x;
        for (const s of w.segs) {
          g.font = fontOf(s.f);
          if (s.f === "num") {
            g.fillText(s.t, wx, l.y - 6);
            wx += g.measureText(s.t).width + 2;
          } else {
            g.fillText(s.t, wx, l.y);
            wx += g.measureText(s.t).width;
          }
        }
        x += w.w + sp;
      }
      g.globalAlpha = base;
    }
  });
}

const papers: HTMLCanvasElement[] = [];

/** Paper sheets, painted once and shared round the pages (they are costly). */
function paper(index: number) {
  const k = ((index % 3) + 3) % 3;
  if (papers[k]) return papers[k];
  const c = document.createElement("canvas");
  c.width = PAGE_W;
  c.height = PAGE_H;
  const g = c.getContext("2d")!;
  const r = rand(k * 7919 + 17);
  g.fillStyle = "#ece5d4";
  g.fillRect(0, 0, PAGE_W, PAGE_H);
  for (let i = 0; i < 26; i++) {
    const x = r() * PAGE_W;
    const y = r() * PAGE_H;
    const rad = 120 + r() * 380;
    const light = r() > 0.5;
    const blot = g.createRadialGradient(x, y, 0, x, y, rad);
    blot.addColorStop(0, light ? `rgba(255,252,244,${0.05 + r() * 0.07})` : `rgba(120,100,70,${0.03 + r() * 0.04})`);
    blot.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = blot;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(100, 80, 50, ${0.012 + r() * 0.025})`;
    g.fillRect(r() * PAGE_W, r() * PAGE_H, 1 + r() * 6, 1);
  }
  const age = g.createRadialGradient(PAGE_W / 2, PAGE_H / 2, PAGE_H * 0.4, PAGE_W / 2, PAGE_H / 2, PAGE_H * 0.85);
  age.addColorStop(0, "rgba(0,0,0,0)");
  age.addColorStop(1, "rgba(120, 90, 50, 0.16)");
  g.fillStyle = age;
  g.fillRect(0, 0, PAGE_W, PAGE_H);
  papers[k] = c;
  return c;
}

/**
 * Paints page `index` (wrapping round the excerpt). gutterLeft: a right-hand
 * page, spine on its left. mirror: flipped, for a page seen from the back of
 * a sheet in 3D.
 */
export function drawPage(pages: Page[], index: number, pageNo: number, gutterLeft: boolean, mirror: boolean) {
  const n = pages.length;
  const at = (k: number) => pages[((k % n) + n) % n];
  const c = document.createElement("canvas");
  c.width = PAGE_W;
  c.height = PAGE_H;
  const g = c.getContext("2d")!;

  if (mirror) {
    g.translate(PAGE_W, 0);
    g.scale(-1, 1);
  }

  // ---- thin Bible paper, lit unevenly like a photograph ----
  g.drawImage(paper(index), 0, 0);

  // The type is drawn plainly on its own layer, then laid on the paper in
  // one go with a slight blur. (A blur on every word would take seconds.)
  const layer = document.createElement("canvas");
  layer.width = PAGE_W;
  layer.height = PAGE_H;
  const lg = layer.getContext("2d")!;

  // ---- show-through: the other side of the leaf, faint and reversed ----
  const back = gutterLeft ? index + 1 : index - 1;
  lg.save();
  lg.translate(PAGE_W, 0);
  lg.scale(-1, 1);
  paintText(lg, at(back), pageNo + (gutterLeft ? 1 : -1), !gutterLeft, back * 31 + 7);
  lg.restore();
  g.save();
  g.globalAlpha = 0.1;
  g.drawImage(layer, 0, 0);
  g.restore();

  // ---- the page itself, ink very slightly soft ----
  lg.clearRect(0, 0, PAGE_W, PAGE_H);
  paintText(lg, at(index), pageNo, gutterLeft, index * 31 + 7);
  g.save();
  g.drawImage(layer, 0, 0);
  g.restore();

  // ---- shade where the page curves down into the spine ----
  const gx = gutterLeft ? 0 : PAGE_W;
  const gut = g.createLinearGradient(gx, 0, gutterLeft ? 180 : PAGE_W - 180, 0);
  gut.addColorStop(0, "rgba(60, 40, 20, 0.55)");
  gut.addColorStop(0.3, "rgba(60, 40, 20, 0.16)");
  gut.addColorStop(1, "rgba(60, 40, 20, 0)");
  g.fillStyle = gut;
  g.fillRect(0, 0, PAGE_W, PAGE_H);

  return c;
}
