"use server";

import { appendFile, mkdir } from "node:fs/promises";
import { database } from "@/lib/supabase";

export type NewsletterState = {
  joined?: boolean;
  error?: string;
  /** What was typed, put back in the box after an error. */
  email?: string;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export async function joinNewsletter(
  _: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const read = (field: string) => {
    const v = formData.get(field);
    return typeof v === "string" ? v.trim().slice(0, 300) : "";
  };
  const typed = read("email");
  if (!typed) return { error: "Enter your email address." };
  if (typed.length > 254 || !EMAIL.test(typed))
    return {
      email: typed,
      error: "Check the email address. It should look like name@example.com.",
    };

  // A box people can't see: only a robot fills it in.
  if (read("website")) return { joined: true };

  const row = { email: typed.toLowerCase() };
  try {
    const db = database();
    if (db) {
      // Joining twice is fine, and gets the same answer: the form shouldn't
      // tell anyone whose address is on the list.
      const { error } = await db
        .from("newsletter_subscribers")
        .upsert(row, { onConflict: "email", ignoreDuplicates: true });
      if (error) throw new Error(`newsletter_subscribers: ${error.message}`);
    } else {
      // Development, before the keys are set: kept in a file.
      await mkdir(".data", { recursive: true });
      await appendFile(".data/newsletter.jsonl", JSON.stringify(row) + "\n");
    }
    return { joined: true };
  } catch (e) {
    console.error("Newsletter sign-up failed:", e);
    return {
      email: typed,
      error: "We couldn’t sign you up just now. Please try again.",
    };
  }
}
