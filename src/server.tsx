import { Hono } from "hono";

const app = new Hono();

// Wave 3 で各ルートを実装する。Wave 1 は起動確認用の最小エンドポイント。
app.get("/", (c) => c.text("design-showroom: up"));

export default {
  port: Number(process.env.PORT ?? 3000),
  fetch: app.fetch,
};
