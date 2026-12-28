import test from "node:test";
import assert from "node:assert/strict";
import { plan, week } from "../lib/planner";
const input = {
  brand: "Mali",
  topic: "Coffee",
  audience: "students",
  goal: "bookings",
  lang: "en" as const,
};
test("one complete week with a consistent brand and goal", () => {
  const w = plan(input);
  assert.equal(w.days.length, 7);
  assert.equal(new Set(w.days.map((d) => d.hook)).size, 7);
  assert.match(w.days[0].hook, /Mali/);
  assert.match(w.strategy, /bookings/);
});
test("Albanian copy and distinct profiles", () => {
  const w = plan({ ...input, brand: "Deti", lang: "sq" });
  assert.match(w.days[0].hook, /dita te Deti/);
  assert.ok(!JSON.stringify(w).includes("Mali"));
});
test("reject empty profiles and incomplete provider responses", () => {
  assert.throws(() => plan({ ...input, topic: "   " }));
  assert.throws(() => week.parse({ ...plan(input), days: [] }));
});
