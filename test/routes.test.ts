import { describe, expect, test } from "bun:test";
import { app } from "../src/server.tsx";

const get = (path: string, headers?: Record<string, string>) => app.request(path, { headers });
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

  test("業種つきの URL は、札を選んだ状態で絞った一覧を返す", async () => {
    const html = await (await get("/?industry=apparel")).text();
    expect(cardCount(html)).toBe(4);
    expect(html.match(/value="[^"]+" checked=""/g)).toEqual(['value="apparel" checked=""']);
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
    // 全 32 件 → page1 は PAGE_SIZE(10) 件
    expect(cardCount(await (await get("/components")).text())).toBe(10);
  });

  test("業種フィルタで絞り込む (apparel は 4 件)", async () => {
    expect(cardCount(await (await get("/components?industry=apparel")).text())).toBe(4);
  });

  test("業種カテゴリ内は OR (apparel + art-gallery = 8)", async () => {
    const html = await (await get("/components?industry=apparel&industry=art-gallery")).text();
    expect(cardCount(html)).toBe(8);
  });

  test("業種 AND トーンで 0 件 → 空状態", async () => {
    const html = await (await get("/components?industry=apparel&tone=wabi")).text();
    expect(cardCount(html)).toBe(0);
    expect(html).toContain("該当する");
  });

  test("範囲外 page は空 (カードも空状態も無し)", async () => {
    const html = await (await get("/components?page=99")).text();
    expect(cardCount(html)).toBe(0);
    expect(html).not.toContain("該当する");
  });

  test("絞り込みは一覧の URL と件数も返し、続きの読み込みでは返さない", async () => {
    const res = await get("/components?industry=apparel&industry=furniture");
    expect(res.headers.get("hx-replace-url")).toBe("/?industry=apparel&industry=furniture");
    expect(await res.text()).toMatch(/id="count"[^>]*hx-swap-oob[^>]*>8 軒/);
    expect((await get("/components")).headers.get("hx-replace-url")).toBe("/");
    const next = await get("/components?page=2");
    expect(next.headers.get("hx-replace-url")).toBeNull();
    expect(await next.text()).not.toContain('id="count"');
  });

  test("件数が PAGE_SIZE を超える page1 は番兵を出す (hasNext=true)", async () => {
    const html = await (await get("/components")).text();
    expect(html).toContain('hx-trigger="revealed, click"');
    expect(html).toContain('hx-get="/components?page=2"');
  });
});

describe("GET /showroom/:id (FR-003)", () => {
  test("既知 id は 200 + モーダル", async () => {
    const res = await get("/showroom/apparel-minimal", { "HX-Request": "true" });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).not.toContain("<!DOCTYPE html><html"); // 窓のフラグメントだけ
    expect(html).toContain("<title>FORM｜design showroom</title>");
    expect(html).toContain("modal__preview");
    expect(html).toContain("mtab-code");
    expect(html).toContain("(window.navigation??history).back()"); // 閉じると履歴を 1 つ戻す
  });

  test.each([
    ["URL を直接開く", undefined],
    ["HTMX の履歴の復元", { "HX-Request": "true", "HX-History-Restore-Request": "true" }],
  ] as const)("%s ときは、一覧に窓を重ねた完全ページ", async (_, headers) => {
    const res = await get("/showroom/apparel-minimal", headers);
    expect(res.headers.get("vary")).toBe("HX-Request");
    const html = await res.text();
    expect(html.startsWith("<!DOCTYPE html><html")).toBe(true);
    expect(html).toContain('href="/app.css"');
    expect(html).toContain("<title>FORM｜design showroom</title>");
    expect(html).toContain("modal__preview");
    expect(cardCount(html)).toBe(10);
  });

  test("一覧のカードは、詳細への普通のリンクでもある", async () => {
    expect(await (await get("/")).text()).toContain('<a class="card" href="/showroom/apparel-minimal"');
  });

  test("未知 id は 404 と、一覧へ戻る案内", async () => {
    const res = await get("/showroom/does-not-exist");
    expect(res.status).toBe(404);
    const html = await res.text();
    expect(html).toContain("ページが見つかりません");
    expect(html).toContain('href="/"');
  });
});

describe("GET /studies/:id (FR-004 / US-005)", () => {
  test("自己完結フルページ 200 / text/html", async () => {
    const res = await get("/studies/apparel-minimal");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html.toUpperCase()).toContain("<!DOCTYPE HTML>");
    expect(html).toContain("FORM"); // apparel-minimal のブランド
  });

  test("未知 id は 404", async () => {
    expect((await get("/studies/does-not-exist")).status).toBe(404);
  });

  test("source は 200 / text/plain で HTML ソースを返す", async () => {
    const res = await get("/studies/apparel-minimal/source");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/plain");
    expect((await res.text()).toLowerCase()).toContain("<html");
  });

  test("未知 id の source は 404", async () => {
    expect((await get("/studies/does-not-exist/source")).status).toBe(404);
  });

  test("写しの頁とソースは検索に出さず、一覧は出す", async () => {
    for (const path of ["/studies/apparel-minimal", "/studies/apparel-minimal/source"]) {
      expect((await get(path)).headers.get("x-robots-tag")).toBe("noindex");
    }
    expect((await get("/")).headers.get("x-robots-tag")).toBeNull();
  });
});
