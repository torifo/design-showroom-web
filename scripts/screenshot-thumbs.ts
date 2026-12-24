import { chromium } from "playwright";
import { STUDIES } from "../src/studies/manifest.ts";

// カード表示幅 (~290–580px) に合わせた軽量サムネ。960x600 (16:10) / JPEG q80。
const W = 960;
const H = 600;
// 撮る相手のサーバー。3000 番をほかで使っているときは BASE_URL で替える。
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
let ok = 0, warn = 0;
for (const s of STUDIES) {
  const url = `${BASE_URL}/studies/${s.id}`;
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
  await page.screenshot({
    path: `src/studies/${s.id}/thumb.jpg`,
    type: "jpeg",
    quality: 80,
    clip: { x: 0, y: 0, width: W, height: H },
  });
  ok++;
  process.stdout.write(`\r  shot ${ok}/${STUDIES.length}`);
}
await browser.close();
console.log(`\n done. ok=${ok} warn(load-timeout)=${warn}`);
