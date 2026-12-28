"use server";

import { appendFile, mkdir } from "node:fs/promises";
import { enquiries } from "@/lib/enquiries";
import { site } from "@/lib/site";
import { database } from "@/lib/supabase";

type Field = "name" | "enquiry" | "subject" | "message" | "email";

export type ContactState = {
  sent?: { name: string; email: string };
  /** What to put right, by field. */
  errors?: Partial<Record<Field, string>>;
  /** The message was fine, but couldn't be saved. */
  failed?: string;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const LIMITS = { name: 120, subject: 200, message: 5000, email: 254 };

export async function sendMessage(
  _: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const read = (field: string) => {
    const v = formData.get(field);
    return typeof v === "string" ? v.trim() : "";
  };
  const row = {
    name: read("name"),
    enquiry: read("enquiry"),
    subject: read("subject"),
    message: read("message"),
    email: read("email"),
  };
  const sent = { name: row.name, email: row.email };

  const errors: ContactState["errors"] = {};
  if (!row.name) errors.name = "Add your name.";
  if (!(enquiries as readonly string[]).includes(row.enquiry))
    errors.enquiry = "Choose a type of enquiry.";
  if (!row.subject) errors.subject = "Add a subject.";
  if (!row.message) errors.message = "Write your message.";
  if (!row.email) errors.email = "Add your email address.";
  else if (!EMAIL.test(row.email))
    errors.email =
      "Check the email address. It should look like name@example.com.";
  for (const [field, max] of Object.entries(LIMITS) as [
    keyof typeof LIMITS,
    number,
  ][])
    if (row[field].length > max)
      errors[field] = `Shorten the ${field} to ${max} characters or fewer.`;
  if (Object.keys(errors).length) return { errors };

  // A box people can't see: only a robot fills it in.
  if (read("website")) return { sent };

  try {
    const db = database();
    if (db) {
      const { error } = await db.from("contact_messages").insert(row);
      if (error) throw new Error(`contact_messages: ${error.message}`);
    } else {
      // Development, before the keys are set: kept in a file.
      await mkdir(".data", { recursive: true });
      await appendFile(".data/messages.jsonl", JSON.stringify(row) + "\n");
    }
    return { sent };
  } catch (e) {
    console.error("Contact message failed:", e);
    return {
      failed: `We couldn’t send your message just now. Please try again, or email ${site.contact.email}.`,
    };
  }
}
