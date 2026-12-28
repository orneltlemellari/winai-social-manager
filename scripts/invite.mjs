import { randomBytes, createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
const code = randomBytes(24).toString("hex");
const id = createHash("sha256").update(code).digest("hex");
await mkdir(".data", { recursive: true, mode: 0o700 });
await writeFile(".data/" + id + ".invite", "", { mode: 0o600, flag: "wx" });
console.log("Private invitation (keep secret): " + code);
console.log("Revoke by deleting .data/" + id + ".invite");
