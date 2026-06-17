import { describe, expect, test } from "bun:test";
import { app } from "../src/server.tsx";

const get = (path: string) => app.request(path);
const cardCount = (html: string) => (html.match(/class="card"/g) || []).length;

describe("GET /", () => {
  test("200 でダッシュボード完全ページ", async () => {
    const res = await get("/");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain('hx-get="/components"'); // filter-bar
    expect(html).toContain('id="showroom-grid"');
    expect(html).toContain('id="modal-root"');
    expect(html).toContain("/vendor/htmx.min.js"); // 同梱 HTMX
    expect(cardCount(html)).toBeGreaterThan(0);
  });
});

describe("GET /app.css", () => {
  test("200 / text/css", async () => {
    const res = await get("/app.css");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/css");
  });
});

describe("GET /vendor/htmx.min.js (同梱 HTMX)", () => {
  test("200 / javascript", async () => {
    const res = await get("/vendor/htmx.min.js");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("javascript");
    expect(await res.text()).toContain("htmx");
  });
});

describe("GET /components (FR-002)", () => {
  test("フィルタ無しは全件 (3)", async () => {
    expect(cardCount(await (await get("/components")).text())).toBe(3);
  });

  test("業種フィルタで絞り込む", async () => {
    expect(cardCount(await (await get("/components?industry=apparel")).text())).toBe(1);
  });

  test("業種カテゴリ内は OR", async () => {
    const html = await (await get("/components?industry=apparel&industry=art-gallery")).text();
    expect(cardCount(html)).toBe(2);
  });

  test("業種 AND トーンで 0 件 → 空状態", async () => {
    const html = await (await get("/components?industry=apparel&tone=wabi")).text();
    expect(cardCount(html)).toBe(0);
    expect(html).toContain("該当する");
  });

  test("範囲外 page は空 (カードも空状態も無し)", async () => {
    const html = await (await get("/components?page=2")).text();
    expect(cardCount(html)).toBe(0);
    expect(html).not.toContain("該当する");
  });

  test("現状 3 件では番兵を出さない (hasNext=false)", async () => {
    const html = await (await get("/components")).text();
    expect(html).not.toContain('hx-trigger="revealed"');
  });
});

describe("GET /showroom/:id (FR-003)", () => {
  test("既知 id は 200 + モーダル", async () => {
    const res = await get("/showroom/apparel-minimal");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("modal__preview");
    expect(html).toContain("mtab-code");
    expect(html).toContain("history.back()");
  });

  test("未知 id は 404", async () => {
    expect((await get("/showroom/does-not-exist")).status).toBe(404);
  });
});

describe("GET /studies/:id (FR-004 / US-005)", () => {
  test("本体フルページ 200", async () => {
    const res = await get("/studies/apparel-minimal");
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("/studies/apparel-minimal/styles.css");
    expect(html).toContain("Apparel — Minimal");
  });

  test("未知 id は 404", async () => {
    expect((await get("/studies/does-not-exist")).status).toBe(404);
  });

  test("styles.css は 200 / text/css", async () => {
    const res = await get("/studies/apparel-minimal/styles.css");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/css");
  });

  test("source は 200 / text/plain でソースを返す", async () => {
    const res = await get("/studies/apparel-minimal/source");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect(await res.text()).toContain("export default");
  });

  test("未知 id の source は 404", async () => {
    expect((await get("/studies/does-not-exist/source")).status).toBe(404);
  });
});
