"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomUUID } from "node:crypto";
import { access, writeFile, rename, appendFile } from "node:fs/promises";
import { z } from "zod";
import { draft, type Draft } from "../lib/state";
import { profile, type Profile } from "../lib/planner";
import { generate } from "../lib/provider";
import { current } from "../lib/session";
export async function login(form: FormData) {
  const raw = String(form.get("invite")).trim();
  if (!/^[a-f0-9]{48}$/.test(raw)) redirect("/?invalid=1");
  const id = createHash("sha256").update(raw).digest("hex");
  try {
    await access(".data/" + id + ".invite");
  } catch {
    redirect("/?invalid=1");
  }
  (await cookies()).set("studio", raw, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: 28800,
    path: "/",
  });
  redirect("/");
}
export async function logout() {
  (await cookies()).delete("studio");
  redirect("/");
}
export async function save(input: Draft) {
  const id = await current();
  if (!id) throw Error("Sign in again");
  const file = ".data/" + id + ".json";
  const temp = file + "." + randomUUID();
  await writeFile(temp, JSON.stringify(draft.parse(input)), { mode: 0o600 });
  await rename(temp, file);
}
export async function feedback(input: string) {
  const id = await current();
  if (!id) throw Error("Sign in again");
  const body = z.string().trim().min(1).max(800).parse(input);
  await appendFile(
    ".data/feedback.jsonl",
    JSON.stringify({ body, time: new Date() }) + "\n",
    { mode: 0o600 },
  );
}
export async function aiPlan(input: Profile) {
  const id = await current();
  if (!id) throw Error("Sign in again");
  // Atomic reservation bounds requests per invitation per UTC day, even on retries.
  const stamp = new Date().toISOString().slice(0, 10);
  const p = profile.parse(input);
  for (let n = 0; n < 5; n++) {
    try {
      await writeFile(".data/" + id + "-" + stamp + "-" + n + ".quota", "", {
        flag: "wx",
      });
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw e;
    }
    return generate(p);
  }
  throw Error("Daily limit");
}
