import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { unlinkSync } from "node:fs";
async function enter(page: Page) {
  const output = execFileSync(process.execPath, ["scripts/invite.mjs"], {
    encoding: "utf8",
  });
  await page.goto("/");
  await page
    .locator("input[name=invite]")
    .fill(output.match(/[a-f0-9]{48}/)![0]);
  await page.getByText("Enter studio").click();
  await expect(page.locator("article")).toBeVisible();
  return output.split("deleting ")[1].trim();
}
test("private creator journey", async ({ page, browser }) => {
  await page.goto("/");
  await page.locator("input[name=invite]").fill("invalid");
  await page.getByText("Enter studio").click();
  await expect(page.getByRole("alert")).toBeVisible();
  const invitation = await enter(page);
  await page.setViewportSize({ width: 1440, height: 1120 });
  await page.screenshot({ path: "docs/week.png", fullPage: true });
  await page.getByRole("button", { name: "Plan a week" }).click();
  await page.locator("[name=brand]").fill("Mali");
  await page.locator("[name=topic]").fill("kafenë e freskët");
  await page.locator("[name=audience]").fill("ata që bëjnë kafe në shtëpi");
  await page.locator("[name=goal]").fill("të marrim më shumë komente");
  await page.locator("[name=lang]").selectOption("sq");
  await page.getByRole("button", { name: "Generate", exact: true }).click();
  await expect(page.locator("textarea").first()).toHaveValue(/Mali/);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
  await page.screenshot({ path: "docs/mobile.png", fullPage: true });
  await page.getByRole("button", { name: "E mërkurë" }).click();
  await page.getByLabel("Hapja").fill("Historia ime");
  await page.getByText("Ruaj planin").click();
  await expect(page.getByRole("button", { name: "U ruajt" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "E mërkurë" }).click();
  await expect(page.getByLabel("Hapja")).toHaveValue("Historia ime");
  const downloading = page.waitForEvent("download");
  await page.getByLabel("Eksporto JSON").click();
  expect((await downloading).suggestedFilename()).toBe("weekbook.json");
  await page.getByRole("button", { name: "Përshtypje" }).click();
  await page.locator("[name=notes]").fill("Test feedback");
  await page.getByText("Dërgo").click();
  await expect(
    page.locator("aside").filter({ hasText: "Faleminderit për mendimin" }),
  ).toBeVisible();
  const other = await browser.newPage({ baseURL: "http://127.0.0.1:3098" });
  const second = await enter(other);
  await expect(other.locator("textarea").first()).toHaveValue(/Studio Kafe/);
  unlinkSync(second);
  await other.close();
  unlinkSync(invitation);
  await page.reload();
  await expect(page.getByText("Enter studio")).toBeVisible();
});
