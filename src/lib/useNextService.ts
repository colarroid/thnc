"use client";

import { useSyncExternalStore } from "react";
import { nextService } from "./service";

const everySecond = (tick: () => void) => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
};
const clock = () => Math.floor(Date.now() / 1000) * 1000;
const unknown = () => null;

/** The service that is on or comes next, kept up to date. What the time is
    is not known (`waiting`) until the page runs in the browser. */
export function useNextService() {
  const now = useSyncExternalStore<number | null>(everySecond, clock, unknown);
  const service = nextService(now ?? 0);
  return {
    ...service,
    waiting: now === null,
    live: now !== null && service.seconds === 0,
  };
}
