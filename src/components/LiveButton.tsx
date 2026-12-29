"use client";

import { site } from "@/lib/site";
import { useNextService } from "@/lib/useNextService";
import { Chevron } from "./heroButton";

// YouTube asks to subscribe, which is what its reminders hang on.
const subscribe = `${site.socials.find((l) => l.label === "YouTube")!.href}?sub_confirmation=1`;

/** "Notify me" until a service starts, then the livestream while it is on. */
export default function LiveButton({
  className,
  label = "Watch Live",
}: {
  className: string;
  /** What it says during a service. */
  label?: string;
}) {
  const { live } = useNextService();
  return (
    <a
      className={`ink ${className}`}
      href={live ? site.live : subscribe}
      target="_blank"
      rel="noopener"
    >
      {live ? label : "Notify me"} <Chevron />
    </a>
  );
}
