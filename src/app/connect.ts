"use server";

import { appendFile, mkdir } from "node:fs/promises";
import { genders, statuses, type Kind } from "@/lib/connect";
import { site } from "@/lib/site";
import { database } from "@/lib/supabase";

type Field = "name" | "phone" | "email" | "gender" | "status" | "team";

export type ConnectState = {
  sent?: { name: string; gender: string; status: string };
  /** What to put right, by field. */
  errors?: Partial<Record<Field, string>>;
  /** All was fine, but it couldn't be saved. */
  failed?: string;
};

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const LIMITS = { name: 120, phone: 40, email: 254, team: 500 };

/** Someone who wants to join a group, or to serve. */
export async function joinUs(
  _: ConnectState,
  formData: FormData,
): Promise<ConnectState> {
  const read = (field: string) => {
    const v = formData.get(field);
    return typeof v === "string" ? v.trim() : "";
  };
  const kind: Kind = read("kind") === "serve" ? "serve" : "connect";
  const name = read("name");
  const phone = read("phone");
  const email = read("email");
  const gender = read("gender");
  const status = read("status");
  const team = kind === "serve" ? read("team") : "";

  const errors: ConnectState["errors"] = {};
  if (!name) errors.name = "Add your full name.";
  if (!phone) errors.phone = "Add your phone number.";
  else if (phone.replace(/\D/g, "").length < 7)
    errors.phone = "Check the phone number.";
  if (!email) errors.email = "Add your email address.";
  else if (!EMAIL.test(email))
    errors.email =
      "Check the email address. It should look like name@example.com.";
  if (!(genders as readonly string[]).includes(gender))
    errors.gender = "Choose one.";
  if (!(statuses as readonly string[]).includes(status))
    errors.status = "Choose one.";
  for (const [field, value] of Object.entries({
    name,
    phone,
    email,
    team,
  }) as [keyof typeof LIMITS, string][])
    if (value.length > LIMITS[field])
      errors[field] = `Shorten this to ${LIMITS[field]} characters or fewer.`;
  if (Object.keys(errors).length) return { errors };

  const sent = { name, gender, status };
  // A box people can't see: only a robot fills it in.
  if (read("website")) return { sent };

  const row = {
    kind,
    name,
    phone,
    email,
    gender,
    marital_status: status,
    team: team || null,
  };
  try {
    const db = database();
    if (db) {
      const { error } = await db.from("connections").insert(row);
      if (error) throw new Error(`connections: ${error.message}`);
    } else {
      // Development, before the keys are set: kept in a file.
      await mkdir(".data", { recursive: true });
      await appendFile(".data/connections.jsonl", JSON.stringify(row) + "\n");
    }
    return { sent };
  } catch (e) {
    console.error("Connection not saved:", e);
    return {
      failed: `We couldn’t save your details just now. Please try again, or call ${site.contact.phones[0]}.`,
    };
  }
}
