import { paintPage, type Canvas } from "./biblePages";

export type Painter = { paint: (page: number) => void; stop: () => void };

/** Paints Bible pages one at a time, in a worker where the browser has them. */
export function startPainter(
  onPage: (page: number, picture: ImageBitmap | Canvas) => void,
): Painter {
  let worker: Worker | null = null;
  let timer = 0;
  let waiting: number | null = null;

  const paintHere = (page: number) => {
    timer = window.setTimeout(() => onPage(page, paintPage(page)), 0);
  };

  if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined") {
    worker = new Worker(new URL("./biblePainter.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }) => {
      waiting = null;
      onPage(data.page, data.bitmap);
    };
    // Blocked or unsupported: carry on without it.
    worker.onerror = () => {
      worker?.terminate();
      worker = null;
      if (waiting !== null) paintHere(waiting);
    };
  }

  return {
    paint: (page) => {
      waiting = page;
      if (worker) worker.postMessage(page);
      else paintHere(page);
    },
    stop: () => {
      worker?.terminate();
      window.clearTimeout(timer);
    },
  };
}
