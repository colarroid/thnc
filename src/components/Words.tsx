/** Large text that comes up line by line. Put it straight inside an element
    marked data-reveal="lines" (see Reveals.tsx). */
export default function Words({ children }: { children: string }) {
  return children.split(" ").flatMap((word, i) => [
    i > 0 && " ",
    <span key={i} data-word="">
      {word}
    </span>,
  ]);
}
