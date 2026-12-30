"use server";

import { appendFile, mkdir } from "node:fs/promises";
import { parties } from "@/lib/parties";
import { visitDays } from "@/lib/events";
import { getEvents } from "@/lib/eventStore";
import { site } from "@/lib/site";
import { database } from "@/lib/supabase";

type Field = "name" | "email" | "phone" | "day" | "party" | "message";

export type VisitState = {
  sent?: { name: string; day: string };
  /** What to put right, by field. */
  errors?: Partial<Record<Field, string>>;
  /** All was fine, but it couldn't be saved. */
  failed?: string;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const LIMITS = { name: 120, email: 254, phone: 40, message: 2000 };

export async function planVisit(
  _: VisitState,
  formData: FormData,
): Promise<VisitState> {
  const read = (field: string) => {
    const v = formData.get(field);
    return typeof v === "string" ? v.trim() : "";
  };
  const name = read("name");
  const email = read("email");
  const phone = read("phone");
  const party = read("party");
  const message = read("message");
  const day = visitDays(await getEvents(), Date.now()).find(
    (d) => d.label === read("day"),
  );

  const errors: VisitState["errors"] = {};
  if (!name) errors.name = "Add your name.";
  if (!email) errors.email = "Add your email address.";
  else if (!EMAIL.test(email))
    errors.email =
      "Check the email address. It should look like name@example.com.";
  if (phone && phone.replace(/\D/g, "").length < 7)
    errors.phone = "Check the phone number, or leave it empty.";
  if (!day) errors.day = "Choose the day you’re coming.";
  if (!(parties as readonly string[]).includes(party))
    errors.party = "Choose who’s coming.";
  for (const [field, value] of Object.entries({
    name,
    email,
    phone,
    message,
  }) as [keyof typeof LIMITS, string][])
    if (value.length > LIMITS[field])
      errors[field] = `Shorten this to ${LIMITS[field]} characters or fewer.`;
  if (!day || Object.keys(errors).length) return { errors };

  const sent = { name, day: day.label };
  // A box people can't see: only a robot fills it in.
  if (read("website")) return { sent };

  const row = {
    visit_on: day.date,
    service: day.label,
    name,
    email,
    phone: phone || null,
    party,
    message: message || null,
  };
  try {
    const db = database();
    if (db) {
      const { error } = await db.from("visits").insert(row);
      if (error) throw new Error(`visits: ${error.message}`);
    } else {
      // Development, before the keys are set: kept in a file.
      await mkdir(".data", { recursive: true });
      await appendFile(".data/visits.jsonl", JSON.stringify(row) + "\n");
    }
    return { sent };
  } catch (e) {
    console.error("Visit not saved:", e);
    return {
      failed: `We couldn’t save your visit just now. Please try again, or call ${site.contact.phones[0]}.`,
    };
  }
}
