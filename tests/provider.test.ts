import test from "node:test";
import assert from "node:assert/strict";
import { generate } from "../lib/provider";
import { plan } from "../lib/planner";
const brief = {
  brand: "Test",
  topic: "Music",
  goal: "Shares",
  audience: "Local",
  lang: "en" as const,
};
test("AI mode checks configuration and validates model JSON", async () => {
  delete process.env.CHAT_MODEL;
  await assert.rejects(generate(brief), /disabled/);
  process.env.CHAT_MODEL = "mock";
  process.env.CHAT_ENDPOINT = "https://example.invalid";
  const mock = (value: unknown) => async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(value) } }],
    });
  await assert.rejects(generate(brief, mock({ days: [] })));
  assert.deepEqual(await generate(brief, mock(plan(brief))), plan(brief));
  await assert.rejects(
    generate(brief, async () => new Response(null, { status: 503 })),
  );
});
