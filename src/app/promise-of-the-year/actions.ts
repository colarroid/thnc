"use server";

import {
  promiseForEmail,
  promiseForSomeone,
  requestedBy,
  type Requested,
  type Scripture,
} from "@/lib/promiseStore";
import { yearTheme } from "@/lib/yearTheme";

export type PromiseState = {
  promise?: Scripture;
  /** This email had already been given its promise. */
  returning?: boolean;
  error?: string;
  /** What was typed: whose promise it is, or put back in the box after an
      error. */
  email?: string;
  /** What this email requested for others, the latest first. */
  others?: Requested[];
  /** The name typed for someone else. */
  name?: string;
  /** Changes with every answer, so a repeat result still announces itself. */
  at?: number;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const typed = (formData: FormData, field: string) => {
  const raw = formData.get(field);
  return typeof raw === "string" ? raw.trim().slice(0, 300) : "";
};

const valid = (email: string) => email.length <= 254 && EMAIL.test(email);

const BAD_EMAIL =
  "Check the email address. It should look like name@example.com.";
const FAILED = "We couldn't get the promise just now. Please try again.";

/** The promise for this email, and all it requested for others. */
export async function requestPromise(
  _: PromiseState,
  formData: FormData,
): Promise<PromiseState> {
  const at = Date.now();
  const email = typed(formData, "email");
  if (!email) return { at, error: "Enter your email address." };
  if (!valid(email)) return { at, email, error: BAD_EMAIL };
  try {
    const me = email.toLowerCase();
    const [mine, others] = await Promise.all([
      promiseForEmail(me, yearTheme.year),
      requestedBy(me, yearTheme.year),
    ]);
    return { at, email, ...mine, others };
  } catch (e) {
    console.error("Promise request failed:", e);
    return { at, email, error: FAILED };
  }
}

/** One for someone else, by their name or email address, kept in the list of
    the one asking ("asker", the email they came in with). */
export async function requestForSomeone(
  _: PromiseState,
  formData: FormData,
): Promise<PromiseState> {
  const at = Date.now();
  const asker = typed(formData, "asker");
  const email = typed(formData, "email");
  const name = typed(formData, "name").replace(/\s+/g, " ").slice(0, 80);
  if (!email && !name)
    return { at, error: "Enter their name or their email address." };
  if (email && !valid(email)) return { at, email, name, error: BAD_EMAIL };
  if (!valid(asker)) return { at, email, name, error: FAILED };
  try {
    return {
      at,
      email,
      name,
      ...(await promiseForSomeone(
        asker.toLowerCase(),
        { name, email: email.toLowerCase() },
        yearTheme.year,
      )),
    };
  } catch (e) {
    console.error("Promise request failed:", e);
    return { at, email, name, error: FAILED };
  }
}
