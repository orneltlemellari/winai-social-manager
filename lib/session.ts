import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { access } from "node:fs/promises";
export async function current() {
  const raw = (await cookies()).get("studio")?.value;
  if (!raw || !/^[a-f0-9]{48}$/.test(raw)) return null;
  const id = createHash("sha256").update(raw).digest("hex");
  try {
    await access(".data/" + id + ".invite");
    return id;
  } catch {
    return null;
  }
}
