"use server";

import {
  anyPromise,
  promiseForEmail,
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
  /** Changes with every answer, so a repeat result still announces itself. */
  at?: number;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

async function request(
  formData: FormData,
  emailNeeded: boolean,
): Promise<PromiseState> {
  const at = Date.now();
  const raw = formData.get("email");
  const typed = typeof raw === "string" ? raw.trim().slice(0, 300) : "";

  if (!typed && emailNeeded) return { at, error: "Enter your email address." };
  if (typed && (typed.length > 254 || !EMAIL.test(typed)))
    return {
      at,
      email: typed,
      error: "Check the email address. It should look like name@example.com.",
    };

  try {
    if (!typed) return { at, promise: anyPromise() };
    return {
      at,
      email: typed,
      ...(await promiseForEmail(typed.toLowerCase(), yearTheme.year)),
    };
  } catch (e) {
    console.error("Promise request failed:", e);
    return {
      at,
      email: typed,
      error: "We couldn't get the promise just now. Please try again.",
    };
  }
}

export async function requestPromise(_: PromiseState, formData: FormData) {
  return request(formData, true);
}

export async function requestForSomeone(_: PromiseState, formData: FormData) {
  return request(formData, false);
}
