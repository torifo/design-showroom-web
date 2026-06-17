import { Hono } from "hono";
import { Dashboard, htmlDoc } from "./layout.tsx";
import { Grid } from "./components/grid.tsx";
import { Modal } from "./components/modal.tsx";
import {
  facets,
  getStudyById,
  parseQuery,
  queryStudies,
} from "./studies/manifest.ts";

export const app = new Hono();

const STUDIES_DIR = `${import.meta.dir}/studies`;

// ---------- 静的: シェル CSS ----------
app.get("/app.css", async (c) => {
  const file = Bun.file(`${import.meta.dir}/public/app.css`);
  c.header("Content-Type", "text/css; charset=utf-8");
  return c.body(await file.arrayBuffer());
});

// ---------- 静的: 同梱 HTMX (CDN 非依存) ----------
app.get("/vendor/htmx.min.js", async (c) => {
  const file = Bun.file(`${import.meta.dir}/public/vendor/htmx.min.js`);
  c.header("Content-Type", "application/javascript; charset=utf-8");
  c.header("Cache-Control", "public, max-age=31536000, immutable");
  return c.body(await file.arrayBuffer());
});

// ---------- 静的: 同梱フォント (woff2) ----------
app.get("/fonts/:file", async (c) => {
  const name = c.req.param("file");
  if (!/^[a-z0-9._-]+\.woff2$/i.test(name)) return c.notFound(); // ホワイトリスト
  const file = Bun.file(`${import.meta.dir}/public/fonts/${name}`);
  if (!(await file.exists())) return c.notFound();
  c.header("Content-Type", "font/woff2");
  c.header("Cache-Control", "public, max-age=31536000, immutable");
  return c.body(await file.arrayBuffer());
});

// ---------- FR-001: ダッシュボード ----------
app.get("/", (c) => {
  const f = facets();
  const page = queryStudies({ industries: [], tones: [], page: 1 });
  const grid = <Grid items={page.items} hasNext={page.hasNext} query={{ industries: [], tones: [], page: 1 }} />;
  return c.html(htmlDoc(<Dashboard industries={f.industries} grid={grid} />));
});

// ---------- FR-002: グリッドフラグメント (フィルタ + 無限スクロール) ----------
app.get("/components", (c) => {
  const q = parseQuery(new URL(c.req.url).searchParams);
  const page = queryStudies(q);
  return c.html(<Grid items={page.items} hasNext={page.hasNext} query={q} />);
});

// ---------- FR-003: 詳細モーダル ----------
app.get("/showroom/:id", async (c) => {
  const study = getStudyById(c.req.param("id"));
  if (!study) return c.notFound();
  const srcFile = Bun.file(`${STUDIES_DIR}/${study.id}/index.html`);
  const source = (await srcFile.exists()) ? await srcFile.text() : "<!-- source unavailable -->";
  return c.html(<Modal study={study} source={source} />);
});

// ---------- FR-004: スタディ本体 / ソース ----------
// 各スタディは自己完結した静的 HTML ページ (design-* スキルの index.html を同梱)。
app.get("/studies/:id/source", async (c) => {
  const study = getStudyById(c.req.param("id"));
  if (!study) return c.notFound();
  const file = Bun.file(`${STUDIES_DIR}/${study.id}/index.html`);
  if (!(await file.exists())) return c.text("source missing", 500);
  c.header("Content-Type", "text/plain; charset=utf-8");
  return c.body(await file.text());
});

// サムネ: 実スタディページのスクリーンショット (scripts/screenshot-thumbs.ts で生成、960x600 JPEG)。
app.get("/studies/:id/thumb.jpg", async (c) => {
  const study = getStudyById(c.req.param("id"));
  if (!study) return c.notFound();
  const file = Bun.file(`${STUDIES_DIR}/${study.id}/thumb.jpg`);
  if (!(await file.exists())) return c.notFound();
  c.header("Content-Type", "image/jpeg");
  c.header("Cache-Control", "public, max-age=3600");
  return c.body(await file.arrayBuffer());
});

app.get("/studies/:id", async (c) => {
  const study = getStudyById(c.req.param("id"));
  if (!study) return c.notFound();
  // id は manifest 照合済み (ホワイトリスト)。ファイルパスをクエリから組まない。
  const file = Bun.file(`${STUDIES_DIR}/${study.id}/index.html`);
  if (!(await file.exists())) return c.notFound();
  c.header("Content-Type", "text/html; charset=utf-8");
  return c.body(await file.text());
});

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
