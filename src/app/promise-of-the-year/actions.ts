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
  /** The name typed for someone else. Only shown back, never kept. */
  name?: string;
  /** Changes with every answer, so a repeat result still announces itself. */
  at?: number;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const typed = (formData: FormData, field: string) => {
  const raw = formData.get(field);
  return typeof raw === "string" ? raw.trim().slice(0, 300) : "";
};

/** The promise for this email, or any one if there is only a name. */
async function request(email: string, name?: string): Promise<PromiseState> {
  const at = Date.now();
  if (email && (email.length > 254 || !EMAIL.test(email)))
    return {
      at,
      email,
      name,
      error: "Check the email address. It should look like name@example.com.",
    };

  try {
    if (!email) return { at, name, promise: anyPromise() };
    return {
      at,
      email,
      name,
      ...(await promiseForEmail(email.toLowerCase(), yearTheme.year)),
    };
  } catch (e) {
    console.error("Promise request failed:", e);
    return {
      at,
      email,
      name,
      error: "We couldn't get the promise just now. Please try again.",
    };
  }
}

export async function requestPromise(
  _: PromiseState,
  formData: FormData,
): Promise<PromiseState> {
  const email = typed(formData, "email");
  if (!email) return { at: Date.now(), error: "Enter your email address." };
  return request(email);
}

export async function requestForSomeone(
  _: PromiseState,
  formData: FormData,
): Promise<PromiseState> {
  const email = typed(formData, "email");
  const name = typed(formData, "name").replace(/\s+/g, " ").slice(0, 80);
  if (!email && !name)
    return {
      at: Date.now(),
      error: "Enter their name or their email address.",
    };
  return request(email, name);
}
