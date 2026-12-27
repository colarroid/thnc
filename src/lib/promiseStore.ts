import { createHash, randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import promises from "./promises.json";

// Server only. Remembers which promise each email was given (in Supabase),
// so the same email always gets the same promise. No two emails share one
// until all of them have been given out; then the least given come round
// again. The email itself is never sent or kept, only a one-way fingerprint.

export type Scripture = { reference: string; text: string };

const byId = new Map(promises.map((p) => [p.id, p]));
const ids = [...byId.keys()];

const publicPart = ({ reference, text }: Scripture): Scripture => ({
  reference,
  text,
});

async function give(year: number, person: string) {
  // Either name will do for each.
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    if (process.env.NODE_ENV === "development") {
      const { giveLocally } = await import("./promiseStore.local");
      return giveLocally(year, person, ids);
    }
    throw new Error(
      `Not set: ${[!url && "SUPABASE_URL", !key && "SUPABASE_SERVICE_ROLE_KEY"].filter(Boolean).join(" and ")}`,
    );
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase
    .rpc("give_promise", { p_year: year, p_person: person, p_ids: ids })
    .single<{ promise_id: number; returning_person: boolean }>();
  if (error) throw new Error(`give_promise: ${error.message}`);
  return { id: data.promise_id, returning: data.returning_person };
}

/** The promise belonging to this email for the year, giving one if needed. */
export async function promiseForEmail(
  email: string,
  year: number,
): Promise<{ promise: Scripture; returning: boolean }> {
  const person = createHash("sha256").update(email).digest("hex");
  const { id, returning } = await give(year, person);
  const promise = byId.get(id);
  if (!promise) throw new Error(`Unknown promise ${id}`);
  return { promise: publicPart(promise), returning };
}

/** A promise for someone whose email wasn't given: any one, not recorded. */
export function anyPromise(): Scripture {
  return publicPart(promises[randomInt(promises.length)]);
}
