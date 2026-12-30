"use client";

import { serviceEntry } from "@/lib/service";
import { site } from "@/lib/site";
import { useNextService } from "@/lib/useNextService";
import AddToCalendar from "./AddToCalendar";
import { Chevron } from "./heroButton";

/** "Add to calendar" until a service starts, then the livestream while it is
    on. */
export default function LiveButton({
  className,
  label = "Watch Live",
  toLeft,
}: {
  className: string;
  /** What it says during a service. */
  label?: string;
  toLeft?: boolean;
}) {
  const service = useNextService();
  if (!service.live)
    return (
      <AddToCalendar
        event={serviceEntry(service)}
        className={className}
        toLeft={toLeft}
      />
    );
  return (
    <a
      className={`ink ${className}`}
      href={site.live}
      target="_blank"
      rel="noopener"
    >
      {label} <Chevron />
    </a>
  );
}
