import { createHmac } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import { headers } from "next/headers";
import { database } from "./supabase";

// Server only. What every form's answers pass through on the way to the
// database: too many are refused, and what looks like spam is saved apart,
// marked `spam`, so that a real person caught by mistake is never lost.

/** What to tell someone who is over the limit. */
export const TOO_MANY =
  "We’ve had a lot of these in a short time. Please try again in an hour.";

/** Quicker than anyone fills in a form. */
const TOO_QUICK = 2000;
const LINK = /https?:|www\.|\[url|<\/?[a-z]/i;

/** `short`: answers that never hold a link, such as a name. */
async function looksLikeSpam(form: FormData, short: string[], long = "") {
  // A box people can't see; and the time taken, which the page adds (Trap in
  // FormFields.tsx), so a robot posting straight here has none.
  if (form.get("website")) return true;
  const took = Number(form.get("took") || NaN);
  if (!(took >= TOO_QUICK)) return true;
  // Browsers always say which site a form was sent from.
  if (!(await headers()).get("origin")) return true;
  return (
    short.some((text) => LINK.test(text)) ||
    /\[url|<a\s/i.test(long) ||
    (long.match(/https?:|www\./gi)?.length ?? 0) > 2
  );
}

/** Whether this sender, and this email, may send the form again so soon. */
async function maySend(form: string, email: string) {
  const db = database();
  if (!db) return true;
  const from = (await headers()).get("x-forwarded-for")?.split(",")[0].trim();
  // One-way, and no use to anyone without the key.
  const secret =
    process.env.SUPABASE_SECRET_KEY ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    "";
  const print = (text: string) =>
    createHmac("sha256", secret).update(text).digest("hex");
  const { data, error } = await db.rpc("may_send", {
    p_form: form,
    p_sender: print(from || "unknown"),
    p_person: print(email.toLowerCase()),
  });
  // Better to let some spam in than to turn people away.
  if (error) console.error("may_send:", error.message);
  return error ? true : data !== false;
}

/** Before a form's answers are saved. */
export async function screen(
  name: string,
  form: FormData,
  { email, short, long }: { email: string; short: string[]; long?: string },
) {
  const spam = await looksLikeSpam(form, [email, ...short], long);
  return { spam, allowed: await maySend(name, email) };
}

type Row = { email: string } & Record<string, string | null>;

/** Adds a form's answers to its table, or in development, before the keys are
    set, to a file. The same answers again within a day are not added twice. */
export async function save(table: string, row: Row, spam: boolean) {
  const db = database();
  if (!db) {
    await mkdir(".data", { recursive: true });
    await appendFile(
      `.data/${table}.jsonl`,
      JSON.stringify({ ...row, spam }) + "\n",
    );
    return;
  }

  const { data: today } = await db
    .from(table)
    .select(Object.keys(row).join())
    .eq("email", row.email)
    .gte("sent_at", new Date(Date.now() - 86_400_000).toISOString())
    .limit(20)
    .overrideTypes<Row[], { merge: false }>();
  const same = (old: Row) =>
    Object.entries(row).every(([column, value]) => old[column] === value);
  if (today?.some(same)) return;

  const { error } = await withMark(spam, (mark) =>
    db.from(table).insert({ ...row, ...mark }),
  );
  if (error) throw new Error(`${table}: ${error.message}`);
}

/** Saves with the spam mark, if there is one; and without it if the database
    has no place for it yet, rather than not at all. */
export async function withMark<
  Answer extends { error: { code: string } | null },
>(spam: boolean, write: (mark: object) => PromiseLike<Answer>) {
  const answer = await write(spam ? { spam } : {});
  return answer.error?.code === "PGRST204" ? write({}) : answer;
}
