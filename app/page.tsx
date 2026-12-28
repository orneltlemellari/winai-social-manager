import { readFile } from "node:fs/promises";
import { current } from "../lib/session";
import { draft } from "../lib/state";
import { login } from "./actions";
import Studio from "./studio";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ invalid?: string }>;
}) {
  const id = await current();
  if (!id)
    return (
      <main className="login">
        <form action={login}>
          <small>WINAI LABS / CREATOR STUDIO</small>
          <h1>Weekbook.</h1>
          <p>Your private weekly planner.</p>
          <label>
            Invitation code · Kodi i ftesës
            <input name="invite" required type="password" autoComplete="off" />
          </label>
          {(await searchParams).invalid && (
            <p role="alert">Invalid invitation · Kod i pasaktë</p>
          )}
          <button className="primary">Enter studio →</button>
        </form>
      </main>
    );
  const raw = await readFile(".data/" + id + ".json", "utf8").catch((e) => {
    if (e.code !== "ENOENT") throw e;
  });
  return (
    <Studio
      initial={raw ? draft.parse(JSON.parse(raw)) : null}
      enabled={!!(process.env.CHAT_ENDPOINT && process.env.CHAT_MODEL)}
    />
  );
}
