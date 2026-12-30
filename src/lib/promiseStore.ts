import { createHash, randomInt } from "node:crypto";
import promises from "./promises.json";
import { database } from "./supabase";

// Server only. Remembers which promise each email was given (in Supabase),
// so the same email always gets the same promise. No two emails share one
// until all of them have been given out; then the least given come round
// again. The email itself is never sent or kept, only a one-way fingerprint.
// Beside that, what each email requested for others (promises_requested).

export type Scripture = { reference: string; text: string };

/** One line of someone's list. */
export type Requested = {
  key: string;
  /** Whose it is, unless their own. */
  who?: string;
  promise: Scripture;
};

export type Asked = { person: string; who: string; promise_id: number };

/** The most of them kept for one email in a year. */
const MOST = 100;

const byId = new Map(promises.map((p) => [p.id, p]));
const ids = [...byId.keys()];

const publicPart = ({ reference, text }: Scripture): Scripture => ({
  reference,
  text,
});

async function give(year: number, person: string) {
  const supabase = database();
  if (!supabase) {
    const { giveLocally } = await import("./promiseStore.local");
    return giveLocally(year, person, ids);
  }
  const { data, error } = await supabase
    .rpc("give_promise", { p_year: year, p_person: person, p_ids: ids })
    .single<{ promise_id: number; returning_person: boolean }>();
  if (error) throw new Error(`give_promise: ${error.message}`);
  return { id: data.promise_id, returning: data.returning_person };
}

const fingerprint = (text: string) =>
  createHash("sha256").update(text).digest("hex");

/** The promise belonging to this email for the year, giving one if needed. */
export async function promiseForEmail(
  email: string,
  year: number,
): Promise<{ promise: Scripture; returning: boolean }> {
  const person = fingerprint(email);
  const { id, returning } = await give(year, person);
  const promise = byId.get(id);
  if (!promise) throw new Error(`Unknown promise ${id}`);
  return { promise: publicPart(promise), returning };
}

/** What this email requested for others, the latest first. */
async function asked(year: number, asker: string): Promise<Asked[]> {
  const supabase = database();
  if (!supabase)
    return (await import("./promiseStore.local")).askedLocally(year, asker);
  const { data, error } = await supabase
    .from("promises_requested")
    .select("person, who, promise_id")
    .eq("year", year)
    .eq("asker", asker)
    .order("asked_at", { ascending: false })
    .limit(MOST);
  if (error) throw new Error(`promises_requested: ${error.message}`);
  return data;
}

async function keep(year: number, asker: string, one: Asked) {
  const supabase = database();
  if (!supabase)
    return (await import("./promiseStore.local")).keepLocally(year, asker, one);
  const { error } = await supabase
    .from("promises_requested")
    .upsert({ year, asker, ...one });
  if (error) throw new Error(`promises_requested: ${error.message}`);
}

/** Without the list the promise itself still stands, so it goes on. */
const orNone = (e: unknown): Asked[] => {
  console.error("Promise list failed:", e);
  return [];
};

const lines = (all: Asked[]): Requested[] =>
  all.flatMap(({ person, who, promise_id }) => {
    const promise = byId.get(promise_id);
    return promise ? [{ key: person, who, promise: publicPart(promise) }] : [];
  });

/** Everything this email requested for others in the year. */
export async function requestedBy(
  email: string,
  year: number,
): Promise<Requested[]> {
  return lines(await asked(year, fingerprint(email)).catch(orNone));
}

/** Anyone who types an email sees its list, so without a name it shows only
    part of the other person's address. */
const partOf = (email: string) => {
  const at = email.lastIndexOf("@");
  return `${email.slice(0, Math.ceil(at / 2))}…${email.slice(at)}`;
};

/** A promise for someone else, added to the asker's list. With their email it
    is their own for the year; with a name alone, any one, the same again if
    the asker comes back to that name. */
export async function promiseForSomeone(
  asker: string,
  { name, email }: { name: string; email: string },
  year: number,
): Promise<{ promise: Scripture; returning: boolean; others: Requested[] }> {
  const by = fingerprint(asker);
  const before = await asked(year, by).catch(orNone);
  const person = fingerprint(email || `${by} ${name.toLowerCase()}`);
  const had = before.find((one) => one.person === person);

  let id: number;
  let returning = Boolean(had);
  if (email) ({ id, returning } = await give(year, person));
  else
    id =
      had && byId.has(had.promise_id)
        ? had.promise_id
        : ids[randomInt(ids.length)];
  const promise = byId.get(id);
  if (!promise) throw new Error(`Unknown promise ${id}`);

  // Their own is at the top of their list already.
  let others = before;
  if (person !== by) {
    const one = {
      person,
      who: (email && name) || had?.who || name || partOf(email),
      promise_id: id,
    };
    others = [one, ...before.filter((o) => o.person !== person)];
    if (had || before.length < MOST) await keep(year, by, one).catch(orNone);
  }
  return { promise: publicPart(promise), returning, others: lines(others) };
}
