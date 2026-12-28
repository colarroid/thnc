// How much of the website has really loaded, from 0 to 1, for the loader:
// the page and its images, the fonts, and the 3D Bible for the menu (the
// largest file, read byte by byte). The Bible is fetched here so it is ready
// when the menu opens; the browser keeps it for the 3D scene.

export const BIBLE_MODEL_URL = "/models/open-bible.glb";

const WEIGHTS = { page: 0.25, fonts: 0.1, model: 0.65 };
const GIVE_UP_MS = 15000; // a slow or failed download never holds the site back

export function trackLoading(onProgress: (fraction: number) => void): () => void {
  const parts = { page: 0, fonts: 0, model: 0 };
  let stopped = false;
  const report = () => {
    if (stopped) return;
    onProgress(WEIGHTS.page * parts.page + WEIGHTS.fonts * parts.fonts + WEIGHTS.model * parts.model);
  };

  // ---------- the page and its images ----------
  const pageCheck = () => {
    if (document.readyState === "complete") {
      parts.page = 1;
    } else {
      const imgs = [...document.images];
      const done = imgs.filter((i) => i.complete).length;
      parts.page = Math.min(0.9, imgs.length ? (done / imgs.length) * 0.9 : 0.5);
    }
    report();
  };
  const pageTimer = window.setInterval(pageCheck, 100);
  const onLoad = () => pageCheck();
  window.addEventListener("load", onLoad);
  pageCheck();

  // ---------- fonts ----------
  void document.fonts.ready.then(() => {
    parts.fonts = 1;
    report();
  });

  // ---------- the 3D Bible, byte by byte (desktop only: smaller screens
  // never show it, so they neither wait for it nor download it) ----------
  // Stopped by cancelling the reader: aborting the fetch would surface as an
  // unhandled error wherever something else is also watching the request.
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  const cancel = () => void reader?.cancel().catch(() => {});
  const wantsModel = !window.matchMedia("(max-width: 991px)").matches;
  (async () => {
    if (!wantsModel) {
      parts.model = 1;
      report();
      return;
    }
    try {
      const res = await fetch(BIBLE_MODEL_URL);
      const total = Number(res.headers.get("content-length")) || 1_400_000;
      reader = res.body?.getReader();
      if (stopped) return cancel();
      if (!reader) {
        await res.arrayBuffer();
      } else {
        let got = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          got += value.byteLength;
          parts.model = Math.min(0.99, got / total);
          report();
        }
      }
    } catch {
      // Count it as done: the menu loads the model again when opened.
    }
    parts.model = 1;
    report();
  })();

  const giveUp = window.setTimeout(() => {
    parts.page = parts.fonts = parts.model = 1;
    report();
  }, GIVE_UP_MS);

  return () => {
    stopped = true;
    cancel();
    window.clearInterval(pageTimer);
    window.clearTimeout(giveUp);
    window.removeEventListener("load", onLoad);
  };
}
