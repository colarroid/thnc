// Paints the menu Bible's pages away from the page itself, so turning them
// never holds up scrolling. Asked for a page by number, it answers with the
// finished picture (already upside down, as WebGL wants it).
import { paintPage } from "./biblePages";

self.onmessage = async ({ data: page }: MessageEvent<number>) => {
  const bitmap = await createImageBitmap(paintPage(page), {
    imageOrientation: "flipY",
  });
  self.postMessage({ page, bitmap }, { transfer: [bitmap] });
};
