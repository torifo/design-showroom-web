import { chromium } from "playwright";
import { STUDIES } from "../src/studies/manifest.ts";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1120, height: 700 }, deviceScaleFactor: 1 });
let ok = 0, warn = 0;
for (const s of STUDIES) {
  const url = `http://localhost:3000/studies/${s.id}`;
  try {
    await page.goto(url, { waitUntil: "load", timeout: 20000 });
  } catch {
    warn++;
    console.log("  ! load-timeout", s.id);
  }
  try {
    await page.evaluate(() => (document as any).fonts?.ready);
  } catch {}
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `src/studies/${s.id}/thumb.png`, clip: { x: 0, y: 0, width: 1120, height: 700 } });
  ok++;
  process.stdout.write(`\r  shot ${ok}/${STUDIES.length}`);
}
await browser.close();
console.log(`\n done. ok=${ok} warn(load-timeout)=${warn}`);
