// Page artwork for the 3D Bible in the menu, set like the pages of the sample
// model (a red-letter King James Bible open at St. John): a heavy Times-style
// face, large enough for about six words a line; two justified text columns
// either side of a narrow, ruled centre column of references; "CHAPTER 3."
// headings, a two-line drop cap and the rest of the first word in capitals;
// verse numbers at full size; Jesus' words in red; "[ 1116" / "ST. JOHN."
// running heads; and light, slightly uneven paper with the other side of the
// leaf showing through.
// The text (Luke 23 to John 8, KJV, public domain) is laid out once, then
// each page is painted on a canvas when the 3D scene needs it.

import kjv from "./kjvExcerpt.json";

type Book = { book: string; chapters: { n: number; v: string[] }[] };

export const PAGE_W = 1024;
export const PAGE_H = 1324; // same shape as the model's pages

/** The typeface printed Bibles use (Times and its relatives). */
export const BIBLE_SERIF = '"Times New Roman", Times, "Liberation Serif", "Noto Serif", serif';

// ---------- type and measures (canvas pixels) ----------
const BODY = 27; // text size: about six words a line, as in the sample
const LH = 30.5; // line height
const REF = 15.5; // reference column text
const DROP = Math.round(LH * 2.2); // drop cap, two lines deep
const HEAD_Y = 62; // running head baseline
const TOP = 84; // the text block starts here
const BOTTOM = 1284;
const OUTER = 54;
const INNER = 78; // the gutter side
const REF_W = 104; // centre reference column
const GAP = 16; // either side of the reference column, with a rule
const COL_W = (PAGE_W - OUTER - INNER - REF_W - GAP * 2) / 2;
const INK = "#16120f";
const RED = "#c22f2f";
const PAPER = "#f2ede2";

type Seg = { t: string; f: "body" | "sc" | "num" };
type Word = { segs: Seg[]; w: number; red: boolean };
type Line =
  | { kind: "text"; y: number; indent: number; words: Word[]; justify: boolean }
  | { kind: "heading"; y: number; text: string }
  | { kind: "drop"; y: number; text: string; red: boolean };
type Ref = { y: number; text: string };
export type Page = { title?: string; head: string; range: string; cols: Line[][]; refs: Ref[] };

export type Canvas = HTMLCanvasElement | OffscreenCanvas;
type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** A canvas, on the page or in a worker (which has no document). */
function makeCanvas(w: number, h: number): Canvas {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
// Kept in ordinary memory: the finished page is copied out, not shown.
const context = (c: Canvas) => c.getContext("2d", { willReadFrequently: true }) as Ctx;

let fonts = { body: "", sc: "", num: "", serif: BIBLE_SERIF };
let measureCtx: Ctx | null = null;

function setFonts(serif: string) {
  fonts = {
    serif,
    body: `400 ${BODY}px ${serif}`,
    sc: `400 ${Math.round(BODY * 0.78)}px ${serif}`,
    num: `700 ${Math.round(BODY * 0.92)}px ${serif}`,
  };
}

function measure(text: string, font: string) {
  if (!measureCtx) measureCtx = context(makeCanvas(1, 1));
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
}

function fontOf(f: Seg["f"]) {
  return f === "sc" ? fonts.sc : f === "num" ? fonts.num : fonts.body;
}

function wordOf(segs: Seg[], red = false): Word {
  return { segs, red, w: segs.reduce((a, s) => a + measure(s.t, fontOf(s.f)) + (s.f === "num" ? 5 : 0), 0) };
}

/** A word, with LORD / GOD set in small capitals as the KJV prints them. */
function makeWord(raw: string, red: boolean): Word {
  const m = raw.match(/^([^A-Za-z]*)([A-Z]{2,})([^A-Za-z]*)$/);
  if (m && /^(LORD|GOD|JEHOVAH|JAH)$/.test(m[2])) {
    const segs: Seg[] = [];
    if (m[1]) segs.push({ t: m[1], f: "body" });
    segs.push({ t: m[2][0], f: "body" }, { t: m[2].slice(1), f: "sc" });
    if (m[3]) segs.push({ t: m[3], f: "body" });
    return wordOf(segs, red);
  }
  return wordOf([{ t: raw, f: "body" }], red);
}

// ---------- red letters ----------
// The source text does not mark who is speaking, so Jesus' words are found
// the way a reader would: after "Jesus answered and said unto him," and
// on through the verses that follow until the story picks up again. It is a
// close approximation, not an edition's exact markup.
const INTRO = /(?<!\b(?:of|unto|to|with|upon|at|on|saw|seeth|beheld|before|followed|brought him to) )\bJesus\b[^.;?!]{0,70}?\b(?:said|saith|answered|cried|spake)\b[^,:.]{0,40}?[,:]\s*/g;
const OTHER_SPEAKS = /\b(?:said|saith|answered|cried|spake)\b/;
const NARRATIVE = /^(?:\(|(?:Then|Now|After|When|And when|And after|And it came|These things|In the|The same|But when|And as|As)\b|(?:And|But|Then|Now) (?:they|the|his|she|all|many|there)\b)/;

function redRanges(text: string, carry: boolean): { ranges: [number, number][]; carry: boolean } {
  const ranges: [number, number][] = [];
  const intros = [...text.matchAll(INTRO)];
  if (carry && !intros.length && !OTHER_SPEAKS.test(text) && !/\bJesus\b/.test(text) && !NARRATIVE.test(text)) {
    return { ranges: [[0, text.length]], carry: true };
  }
  let open = false;
  for (const m of intros) {
    const from = (m.index ?? 0) + m[0].length;
    // Red runs to the next sentence in which someone else speaks.
    const rest = text.slice(from);
    let end = text.length;
    const sentences = rest.split(/(?<=[.?!;])\s+/);
    let pos = from;
    for (const s of sentences) {
      if (pos > from && ((OTHER_SPEAKS.test(s) && !/\bJesus\b/.test(s)) || NARRATIVE.test(s))) {
        end = pos;
        break;
      }
      pos += s.length + 1;
    }
    ranges.push([from, end]);
    open = end >= text.length;
  }
  return { ranges, carry: open };
}

// ---------- references ----------
// The centre column lists real links: another verse in this excerpt that
// shares a rarely used word with the verse beside it.
const STOP = new Set(
  "which there their these those shall unto them that this with have were from they when what said saith answered things where because before after again should would could about against being every other whosoever therefore".split(
    " ",
  ),
);

type Verse = { book: string; ch: number; v: number; words: Set<string> };

function buildRefs(books: Book[]) {
  const verses: Verse[] = [];
  const freq = new Map<string, number>();
  for (const b of books)
    for (const c of b.chapters)
      c.v.forEach((t, i) => {
        const words = new Set(
          t
            .toLowerCase()
            .replace(/[^a-z\s]/g, " ")
            .split(/\s+/)
            .filter((w) => w.length >= 5 && !STOP.has(w)),
        );
        words.forEach((w) => freq.set(w, (freq.get(w) ?? 0) + 1));
        verses.push({ book: b.book, ch: c.n, v: i + 1, words });
      });
  const byWord = new Map<string, Verse[]>();
  for (const v of verses) v.words.forEach((w) => byWord.set(w, [...(byWord.get(w) ?? []), v]));
  const cite = (from: Verse, to: Verse) =>
    to.book !== from.book
      ? `${to.book === "Luke" ? "Lk." : to.book}${" "}${to.ch}. ${to.v}.`
      : to.ch === from.ch
        ? `ver. ${to.v}.`
        : `ch. ${to.ch}. ${to.v}.`;
  return (book: string, ch: number, v: number): string | null => {
    const me = verses.find((x) => x.book === book && x.ch === ch && x.v === v);
    if (!me) return null;
    let best: { w: string; n: number } | null = null;
    for (const w of me.words) {
      const n = freq.get(w) ?? 0;
      if (n >= 2 && n <= 6 && (!best || n < best.n)) best = { w, n };
    }
    if (!best) return null;
    const other = byWord.get(best.w)!.find((x) => x !== me);
    return other ? cite(me, other) : null;
  };
}

/** Lays the whole excerpt out into pages. */
function layoutBible(serif = BIBLE_SERIF): { pages: Page[]; startPage: number } {
  setFonts(serif);
  const books = kjv as Book[];
  const refFor = buildRefs(books);
  const space = measure(" ", fonts.body);
  const dropFont = `400 ${DROP}px ${serif}`;
  const pages: Page[] = [];
  const marks: { book: string; ch: number }[][] = [];
  let page: Page | null = null;
  let col = 0;
  let y = 0;
  let colTop = TOP;

  const newPage = (title?: string): Page => {
    const p: Page = { title, head: "", range: "", cols: [[], []], refs: [] };
    pages.push(p);
    marks.push([]);
    page = p;
    col = 0;
    colTop = title ? TOP + 118 : TOP;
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
    const r = marks[marks.length - 1];
    if (!r.some((x) => x.book === book && x.ch === ch)) r.push({ book, ch });
  };

  let startPage = 0;
  for (const b of books) {
    const isJohn = b.book === "John";
    if (isJohn) {
      newPage("THE GOSPEL ACCORDING TO ST. JOHN.");
      startPage = pages.length - 1;
    } else cur();

    for (const ch of b.chapters) {
      // "CHAPTER 3.", kept with at least three lines of text.
      const gap = atTop() ? 0 : LH * 0.4;
      if (!room(gap + LH * 4.4)) nextCol();
      else y += gap;
      y += LH * 1.2;
      cur().cols[col].push({ kind: "heading", y: y - LH * 0.25, text: `CHAPTER ${ch.n}.` });
      note(b.book, ch.n);

      let dropLeft = 0;
      let dropW = 0;
      let carry = false;

      ch.v.forEach((text, vi) => {
        const red = redRanges(text, carry);
        carry = red.ranges.length ? red.carry : false;
        // Split into words, each knowing whether it falls in red.
        const raw: { t: string; red: boolean }[] = [];
        for (const m of text.matchAll(/\S+/g)) {
          const at = (m.index ?? 0) + m[0].length / 2;
          raw.push({ t: m[0], red: red.ranges.some(([a, z]) => at >= a && at < z) });
        }
        let words: Word[];
        if (vi === 0) {
          // Drop cap: the first letter two lines deep, the rest of the word in capitals.
          const first = raw[0].t;
          const at = first.search(/[A-Za-z]/);
          const letter = first[at] ?? first[0];
          const rest = (first.slice(0, Math.max(at, 0)) + first.slice(at + 1)).toUpperCase();
          words = raw.slice(1).map((w) => makeWord(w.t, w.red));
          if (rest) words.unshift(wordOf([{ t: rest, f: "body" }], raw[0].red));
          dropLeft = 2;
          dropW = measure(letter, dropFont) + 6;
          cur().cols[col].push({ kind: "drop", y: y + LH * 2 - 2, text: letter, red: raw[0].red });
        } else {
          words = raw.map((w) => makeWord(w.t, w.red));
          words[0] = wordOf([{ t: String(vi + 1), f: "num" }, ...words[0].segs], words[0].red);
        }
        let i = 0;
        let firstLine = true;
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
          if (firstLine) {
            const r = refFor(b.book, ch.n, vi + 1);
            if (r) cur().refs.push({ y, text: `${vi + 1} ${r}` });
            firstLine = false;
          }
          if (dropLeft > 0) dropLeft--;
        }
      });
    }
  }

  // References: keep them in order down the column without overlapping.
  for (const p of pages) {
    p.refs.sort((a, b) => a.y - b.y);
    let next = 0;
    p.refs = p.refs.filter((r) => {
      if (r.y < next) r.y = next;
      next = r.y + REF * 1.3;
      return r.y <= BOTTOM;
    });
  }

  // Running heads: "ST. JOHN." centred, chapters on the inner side ("2, 3").
  pages.forEach((p, k) => {
    const r = marks[k];
    if (!r.length) return;
    const first = r[0];
    const last = r[r.length - 1];
    p.head = `ST. ${last.book.toUpperCase()}.`;
    if (first.book !== last.book || first.ch === last.ch) p.range = String(last.ch);
    else if (last.ch === first.ch + 1) p.range = `${first.ch}, ${last.ch}`;
    else p.range = `${first.ch}–${last.ch}`;
  });

  return { pages, startPage };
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
function spaced(g: Ctx, text: string, cx: number, y: number, tracking: number) {
  const chars = [...text];
  const widths = chars.map((c) => g.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let x = cx - total / 2;
  chars.forEach((c, i) => {
    g.fillText(c, x, y);
    x += widths[i] + tracking;
  });
}

function rule(g: Ctx, x0: number, y0: number, x1: number, y1: number, w: number) {
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
}

/** Text with a hairline of ink round it: the heavy look of letterpress. */
function inked(g: Ctx, t: string, x: number, y: number) {
  g.fillText(t, x, y);
  g.strokeText(t, x, y);
}

/** Paints a page's type. gutterLeft: the spine is on the left of this page. */
function paintText(g: Ctx, page: Page, pageNo: number, gutterLeft: boolean, seed: number) {
  const r = rand(seed);
  const left = gutterLeft ? INNER : OUTER;
  const right = PAGE_W - (gutterLeft ? OUTER : INNER);
  const mid = (left + right) / 2;
  const refL = mid - REF_W / 2;
  const refR = mid + REF_W / 2;
  const ink = (c: string) => {
    g.fillStyle = c;
    g.strokeStyle = c;
  };
  ink(INK);
  g.lineJoin = "round";
  g.textBaseline = "alphabetic";

  // Running head: "[ 1116" on the outer corner, "ST. JOHN." centred, chapters inside.
  g.font = `700 22px ${fonts.serif}`;
  spaced(g, page.head, mid, HEAD_Y, 1.4);
  g.font = `400 22px ${fonts.serif}`;
  const pn = gutterLeft ? `${pageNo} ]` : `[ ${pageNo}`;
  g.fillText(pn, gutterLeft ? right - g.measureText(pn).width : left, HEAD_Y);
  g.fillText(page.range, gutterLeft ? left : right - g.measureText(page.range).width, HEAD_Y);
  rule(g, left, HEAD_Y + 10, right, HEAD_Y + 10, 1.2);

  // Book title across the page.
  if (page.title) {
    g.font = `400 30px ${fonts.serif}`;
    spaced(g, page.title, mid, TOP + 56, 2.4);
    rule(g, mid - 120, TOP + 80, mid + 120, TOP + 80, 1);
    rule(g, mid - 120, TOP + 85, mid + 120, TOP + 85, 1);
  }

  // Rules either side of the reference column.
  const colTop = page.title ? TOP + 118 : TOP;
  let lastY = colTop;
  page.cols.forEach((c) => c.forEach((l) => (lastY = Math.max(lastY, l.y))));
  rule(g, refL - GAP / 2, colTop + 6, refL - GAP / 2, lastY + 8, 1);
  rule(g, refR + GAP / 2, colTop + 6, refR + GAP / 2, lastY + 8, 1);

  // The reference column: verse number and where else the word appears.
  g.font = `400 ${REF}px ${fonts.serif}`;
  g.lineWidth = 0.25;
  for (const ref of page.refs) {
    let t = ref.text;
    while (g.measureText(t).width > REF_W && t.length > 4) t = t.slice(0, -1);
    g.fillText(t, refL + 2, ref.y - 4);
  }

  g.lineWidth = 0.55;
  page.cols.forEach((lines, ci) => {
    const x0 = ci === 0 ? left : refR + GAP;
    for (const l of lines) {
      if (l.kind === "heading") {
        g.font = `400 21px ${fonts.serif}`;
        spaced(g, l.text, x0 + COL_W / 2, l.y, 2.2);
        continue;
      }
      if (l.kind === "drop") {
        ink(l.red ? RED : INK);
        g.font = `400 ${DROP}px ${fonts.serif}`;
        inked(g, l.text, x0 - 1, l.y);
        ink(INK);
        continue;
      }
      // Ink is never perfectly even on a press.
      const base = g.globalAlpha;
      g.globalAlpha = base * (0.93 + r() * 0.07);
      g.font = fonts.body;
      const space = g.measureText(" ").width;
      const natural = l.words.reduce((a, w) => a + w.w, 0);
      const gaps = l.words.length - 1;
      const sp = l.justify && gaps > 0 ? (COL_W - l.indent - natural) / gaps : space;
      let x = x0 + l.indent;
      for (const w of l.words) {
        let wx = x;
        for (const s of w.segs) {
          g.font = fontOf(s.f);
          // Verse numbers stay black, as printed.
          ink(w.red && s.f !== "num" ? RED : INK);
          inked(g, s.t, wx, l.y);
          wx += g.measureText(s.t).width + (s.f === "num" ? 5 : 0);
        }
        x += w.w + sp;
      }
      ink(INK);
      g.globalAlpha = base;
    }
  });
}

const papers: Canvas[] = [];

/** Paper sheets, painted once and shared round the pages (they are costly). */
function paper(index: number) {
  const k = ((index % 3) + 3) % 3;
  if (papers[k]) return papers[k];
  const c = makeCanvas(PAGE_W, PAGE_H);
  const g = context(c);
  const r = rand(k * 7919 + 17);
  g.fillStyle = PAPER;
  g.fillRect(0, 0, PAGE_W, PAGE_H);
  for (let i = 0; i < 18; i++) {
    const x = r() * PAGE_W;
    const y = r() * PAGE_H;
    const rad = 140 + r() * 380;
    const light = r() > 0.45;
    const blot = g.createRadialGradient(x, y, 0, x, y, rad);
    blot.addColorStop(0, light ? `rgba(255,253,248,${0.06 + r() * 0.07})` : `rgba(130,115,90,${0.02 + r() * 0.03})`);
    blot.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = blot;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = `rgba(110, 95, 70, ${0.01 + r() * 0.02})`;
    g.fillRect(r() * PAGE_W, r() * PAGE_H, 1 + r() * 6, 1);
  }
  const age = g.createRadialGradient(PAGE_W / 2, PAGE_H / 2, PAGE_H * 0.45, PAGE_W / 2, PAGE_H / 2, PAGE_H * 0.85);
  age.addColorStop(0, "rgba(0,0,0,0)");
  age.addColorStop(1, "rgba(130, 105, 70, 0.12)");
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
function drawPage(pages: Page[], index: number, pageNo: number, gutterLeft: boolean, mirror: boolean) {
  const n = pages.length;
  const at = (k: number) => pages[((k % n) + n) % n];
  const c = makeCanvas(PAGE_W, PAGE_H);
  const g = context(c);

  if (mirror) {
    g.translate(PAGE_W, 0);
    g.scale(-1, 1);
  }

  // ---- thin Bible paper, lit unevenly like a photograph ----
  g.drawImage(paper(index), 0, 0);

  // The type is drawn on its own layer, then laid on the paper in one go.
  const layer = makeCanvas(PAGE_W, PAGE_H);
  const lg = context(layer);

  // ---- show-through: the other side of the leaf, faint and reversed ----
  const back = gutterLeft ? index + 1 : index - 1;
  lg.save();
  lg.translate(PAGE_W, 0);
  lg.scale(-1, 1);
  paintText(lg, at(back), pageNo + (gutterLeft ? 1 : -1), !gutterLeft, back * 31 + 7);
  lg.restore();
  g.save();
  g.globalAlpha = 0.08;
  g.drawImage(layer, 0, 0);
  g.restore();

  // ---- the page itself ----
  lg.clearRect(0, 0, PAGE_W, PAGE_H);
  paintText(lg, at(index), pageNo, gutterLeft, index * 31 + 7);
  g.drawImage(layer, 0, 0);

  // ---- shade where the page curves down into the spine ----
  const gx = gutterLeft ? 0 : PAGE_W;
  const gut = g.createLinearGradient(gx, 0, gutterLeft ? 160 : PAGE_W - 160, 0);
  gut.addColorStop(0, "rgba(60, 45, 25, 0.45)");
  gut.addColorStop(0.3, "rgba(60, 45, 25, 0.12)");
  gut.addColorStop(1, "rgba(60, 45, 25, 0)");
  g.fillStyle = gut;
  g.fillRect(0, 0, PAGE_W, PAGE_H);

  return c;
}

const FIRST_PAGE_NO = 1113; // printed number of the first page of St. John
let bible: ReturnType<typeof layoutBible> | null = null;

/**
 * Paints a page, counted from the first page of St. John (0). Even pages are
 * right-hand ones; a left-hand page is the back of a sheet, so it is painted
 * mirrored.
 */
export function paintPage(page: number) {
  bible ??= layoutBible();
  const isRight = page % 2 === 0;
  return drawPage(bible.pages, bible.startPage + page, FIRST_PAGE_NO + page, isRight, !isRight);
}
