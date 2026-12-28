/** The scholarship page's line icons: each one's path and line weight. */
const ICONS = {
  cap: [
    "M2 9l10-5 10 5-10 5L2 9z M6 11.2V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.8 M22 9v6",
    1.6,
  ],
  laptop: ["M4 5h16v10H4z M2 19h20", 1.6],
  brief: ["M3 7h18v12H3z M8 7V5h8v2 M3 12h18", 1.6],
  check: ["M5 12.5l4.5 4.5L19 7.5", 2.2],
  shield: [
    "M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6l8-3z M12 8v5 M12 16.2v.1",
    1.8,
  ],
  people: [
    "M9 11a4 4 0 100-8 4 4 0 000 8z M2 21v-1a6 6 0 0112 0v1 M16 3.5a4 4 0 010 7.5 M22 21v-1a6 6 0 00-4-5.7",
    1.6,
  ],
  list: [
    "M9 6h11 M9 12h11 M9 18h11 M4.5 6l.01 0 M4.5 12l.01 0 M4.5 18l.01 0",
    2,
  ],
  form: ["M6 3h9l4 4v14H6z M14 3v5h5 M9 13h7 M9 17h5", 1.6],
  chat: ["M4 5h16v11H9l-5 4z M8 9.5h8 M8 12.5h5", 1.6],
  flag: ["M5 21V4 M5 4h11l-2 4 2 4H5", 1.6],
} as const;

export type IconName = keyof typeof ICONS;

export default function SchIcon({
  name,
  className,
}: {
  name: IconName;
  className?: string;
}) {
  const [d, weight] = ICONS[name];
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth={weight}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
