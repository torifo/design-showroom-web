import type { Child } from "hono/jsx";
import { FilterBar } from "./components/filter-bar.tsx";
import type { Industry, Study } from "./studies/manifest.ts";

// CDN 非依存。htmx.min.js をアプリから同梱配信する (オフラインでも動作)。
const HTMX_SRC = "/vendor/htmx.min.js";

interface DashboardProps {
  industries: Industry[];
  tones: string[];
  grid: Child;
}

/** `GET /` が返すダッシュボード完全ページ。filter-bar + grid(page1) + #modal-root。 */
export function Dashboard({ industries, tones, grid }: DashboardProps) {
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>design-showroom</title>
        <link rel="stylesheet" href="/app.css" />
        <script src={HTMX_SRC} defer />
      </head>
      <body>
        <main class="shell">
          <header class="shell__head">
            <p class="shell__kicker">UI DESIGN STUDIES — 意匠の書庫</p>
            <h1 class="shell__title">design&shy;showroom</h1>
            <p class="shell__lead">
              JS ビルドなし。サーバーが返す HTML フラグメントの差し替えだけで、
              <br />
              30 以上の UI デザインスタディを滑らかにブラウズする。
            </p>
          </header>
          <FilterBar industries={industries} tones={tones} selected={{ industries: [], tones: [] }} />
          <div id="showroom-grid">{grid}</div>
        </main>
        <div id="modal-root" />
      </body>
    </html>
  );
}

/** `GET /studies/:id` が返すスタディ単体ページ。スタディ本体を自前 CSS と共に包む。 */
export function StudyPage({ study, body }: { study: Study; body: Child }) {
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{study.title} — design-showroom</title>
        <link rel="stylesheet" href={`/studies/${study.id}/styles.css`} />
      </head>
      <body>{body}</body>
    </html>
  );
}

/** doctype 付きで JSX を完全 HTML 文字列にする。 */
export function htmlDoc(node: { toString(): string }): string {
  return "<!DOCTYPE html>" + node.toString();
}
