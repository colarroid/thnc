"use server";

import { appendFile, mkdir } from "node:fs/promises";
import { withMark, screen, TOO_MANY } from "@/lib/submissions";
import { database } from "@/lib/supabase";

type Field = "email" | "firstName" | "lastName";

/** The email address joins the list first; the name follows, and is added to
    it. Someone who stops halfway is still on the list. */
export type NewsletterState = {
  step: "email" | "name" | "done";
  /** What was typed, put back in the boxes. */
  typed?: Partial<Record<Field, string>>;
  error?: string;
  /** The boxes to put right. */
  wrong?: Field[];
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const NAME_MAX = 120;

export async function joinNewsletter(
  before: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const read = (field: string) => {
    const v = formData.get(field);
    return typeof v === "string" ? v.trim().slice(0, 300) : "";
  };
  const naming = before.step === "name";
  const email = read("email");
  const firstName = read("firstName");
  const lastName = read("lastName");
  const typed = naming ? { email, firstName, lastName } : { email };
  const again = (error: string, wrong: Field[] = []): NewsletterState => ({
    step: naming ? "name" : "email",
    typed,
    error,
    wrong,
  });

  if (!email) return again("Enter your email address.", ["email"]);
  if (email.length > 254 || !EMAIL.test(email))
    return again(
      "Check the email address. It should look like name@example.com.",
      ["email"],
    );
  if (naming) {
    if (!firstName || !lastName)
      return again(
        firstName
          ? "Add your last name."
          : lastName
            ? "Add your first name."
            : "Add your first and last name.",
        [
          ...(firstName ? [] : (["firstName"] as const)),
          ...(lastName ? [] : (["lastName"] as const)),
        ],
      );
    if (firstName.length > NAME_MAX || lastName.length > NAME_MAX)
      return again(`Shorten each name to ${NAME_MAX} characters or fewer.`, [
        firstName.length > NAME_MAX ? "firstName" : "lastName",
      ]);
  }

  const next: NewsletterState = naming
    ? { step: "done", typed }
    : { step: "name", typed };
  const address = { email: email.toLowerCase() };
  const name = { first_name: firstName, last_name: lastName };
  try {
    const { spam, allowed } = await screen("newsletter", formData, {
      email,
      short: [firstName, lastName],
    });
    if (!allowed) return again(TOO_MANY);
    const db = database();
    if (db) {
      const list = db.from("newsletter_subscribers");
      // Joining twice is fine, and gets the same answer: the form shouldn't
      // tell anyone whose address is on the list. Nor can it change a name
      // that is already there.
      const { error } = await withMark(spam, (mark) =>
        naming
          ? list
              .update({ ...name, ...mark })
              .eq("email", address.email)
              .is("first_name", null)
          : list.upsert(
              { ...address, ...mark },
              { onConflict: "email", ignoreDuplicates: true },
            ),
      );
      if (error) throw new Error(`newsletter_subscribers: ${error.message}`);
    } else {
      // Development, before the keys are set: kept in a file.
      await mkdir(".data", { recursive: true });
      await appendFile(
        ".data/newsletter.jsonl",
        JSON.stringify({ ...address, ...(naming && name), spam }) + "\n",
      );
    }
    return next;
  } catch (e) {
    console.error("Newsletter sign-up failed:", e);
    return again(
      naming
        ? "You’re on the list, but we couldn’t save your name just now. Please try again."
        : "We couldn’t sign you up just now. Please try again.",
    );
  }
}
