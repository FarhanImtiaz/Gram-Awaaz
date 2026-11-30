import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { startServer } from "../tests/helpers/server";

// Phone screenshots of the real app (demo mode) for the pitch deck.
//   npm run build && npx tsx scripts/screenshots.ts
const OUT = join(__dirname, "..", "docs", "submission", "shots");
mkdirSync(OUT, { recursive: true });

async function main() {
  const srv = await startServer(3221);
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/bin/google-chrome",
    args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--no-sandbox"],
  });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, permissions: ["microphone"], baseURL: srv.url });
  const page = await ctx.newPage();
  const shot = (n: string) => page.screenshot({ path: join(OUT, `${n}.png`) });
  await page.goto("/login");
  await page.evaluate(() =>
    localStorage.setItem("gram-awaaz-settings", JSON.stringify({ uiLang: "en-IN", operator: { name: "Priya Sharma", phone: "+919876543210", role: "Secretary", panchayat: "Ramgaon" } })),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /Open demo meeting/ }).waitFor();
  await page.waitForTimeout(600);
  await shot("home");
  await page.getByRole("button", { name: /Open demo meeting/ }).click();
  await page.getByRole("button", { name: /Resume|Start meeting/ }).click();
  await page.waitForTimeout(1500);
  for (let i = 0; i < 2; i++) { await page.getByRole("button", { name: /Next speaker/ }).click(); await page.waitForTimeout(2500); }
  await shot("record");
  await page.getByRole("button", { name: /^Decisions/ }).click();
  await page.getByText(/Decision 1 \/ \d/).waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
  await shot("readback");
  await page.getByRole("button", { name: /Read aloud/ }).click();
  await page.getByText(/“haan, haan, sahi hai”/).waitFor({ timeout: 40000 });
  await page.waitForTimeout(800);
  for (let n = 0; n < 6 && !(await page.getByRole("button", { name: /Lock meeting/ }).isVisible()); n++) {
    const no = page.getByRole("button", { name: /^No$/ });
    if (await no.isVisible()) await no.click();
    await page.waitForTimeout(1200);
  }
  await page.getByRole("button", { name: /Lock meeting/ }).click();
  await page.waitForTimeout(1800);
  await page.locator("button.btn-main:visible").click();
  await page.getByText(/GA-[A-Z0-9]+/).first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  await shot("sealed");
  await page.getByRole("button", { name: /Were you there\?/ }).click();
  const sent = await page.getByText(/Test link: \S+\/r\/[0-9a-f]{16}/).first().innerText();
  const link = (sent.match(/https?:\/\/\S+\/r\/[0-9a-f]{16}/) ?? [""])[0];
  const v = await ctx.newPage();
  await v.goto(link);
  await v.getByText(/Sunita Patil/).waitFor({ timeout: 15000 });
  await v.waitForTimeout(600);
  await v.screenshot({ path: join(OUT, "villager.png") });
  await v.locator("button.bg-no").click();
  await page.getByText(/Needs checking/).first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(6500);
  await page.getByText(/Needs checking/).first().scrollIntoViewIfNeeded();
  await shot("flagged");
  await page.getByRole("link", { name: /Check a seal/ }).click();
  await page.getByText(/Same/).first().waitFor({ timeout: 15000 });
  await shot("verify-same");
  const area = page.locator("#copy");
  await area.fill((await area.inputValue()).replace(/Ramgaon/, "Rampur"));
  await page.getByText(/Changed/).first().waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);
  await shot("verify-changed");
  await browser.close();
  srv.stop();
  console.log("screenshots written to", OUT);
}
main().catch((e) => { console.error(e); process.exit(1); });
