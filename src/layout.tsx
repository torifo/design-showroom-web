import type { Child } from "hono/jsx";
import { FilterBar } from "./components/filter-bar.tsx";
import { Grid } from "./components/grid.tsx";
import { Modal, SITE_TITLE } from "./components/modal.tsx";
import { facets, STUDIES, type FilterQuery, type Page, type Study } from "./studies/manifest.ts";

// CDN 非依存。htmx.min.js をアプリから同梱配信する (オフラインでも動作)。
const HTMX_SRC = "/vendor/htmx.min.js";
const SITE_URL = "https://design-showroom.riumu.net";
const SITE_DESCRIPTION =
  `架空の店 ${STUDIES.length} 軒のウェブサイトを並べた陳列室。服・画廊・美容室・ジム・家具・海辺の本屋・文房具・古道具を、` +
  "4 つずつの作風で作りました。実物もコードも、その場で開けます。";
// 検索結果に出るサイト名。Google は入口の頁だけを読む
const SITE = JSON.stringify({
  "@context": "https://schema.org", "@type": "WebSite", name: "design showroom", url: `${SITE_URL}/`,
});

// 通信の失敗を黙らせない。次にうまくいったら消す。
const NOTICE =
  "document.getElementById('notice').textContent=event.detail.successful?''" +
  ":'読み込めませんでした。\\n通信を確かめて、もう一度どうぞ。'";
// 「戻る」で窓が外される前に閉じておき、開いたカードへフォーカスを返す。
const CLOSE_BEFORE_SAVE = "document.querySelector('dialog:modal')?.close()";
// 窓を開いたまま読み直したあとに「戻る」と、URL の業種と一覧が食い違う。そのときだけ一覧を取り直す。
const RELOAD_IF_STALE =
  "if(location.pathname==='/'&&new URLSearchParams(location.search).getAll('industry').join()" +
  "!==[...document.querySelectorAll('.filter-bar :checked')].map(i=>i.value).join())location.reload()";
// プレビューの枠の中で「一覧へ」のリンクが押されたら、枠の中に一覧を出さずに窓を閉じる。
const CLOSE_PARENT_DIALOG = "frameElement?.closest('dialog')?.close()";

interface ShellProps {
  title?: string;
  description?: string;
  path?: string;
  children: Child;
  modal?: Child;
}

/** 全ページ共通の外枠。頭 (題・説明・共有画像) + 見出し + 本文 + #modal-root。 */
function Shell({
  title = SITE_TITLE,
  description = SITE_DESCRIPTION,
  path = "/",
  children,
  modal,
}: ShellProps) {
  return (
    <html lang="ja">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="theme-color" content="#0b0a0c" />
        <link rel="canonical" href={SITE_URL + path} />
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        {path === "/" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SITE }} />}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={SITE_URL + path} />
        <meta property="og:image" content={`${SITE_URL}/og.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="design showroom の一覧。架空の店のウェブサイトが並ぶ" />
        <meta name="twitter:card" content="summary_large_image" />
        <script dangerouslySetInnerHTML={{ __html: CLOSE_PARENT_DIALOG }} />
        <link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossorigin="" />
        <link rel="stylesheet" href="/app.css" />
        <meta name="htmx-config" content='{"timeout":20000}' />
        <script src={HTMX_SRC} defer />
      </head>
      <body
        hx-on--after-request={NOTICE}
        hx-on--before-history-save={CLOSE_BEFORE_SAVE}
        hx-on--history-restore={RELOAD_IF_STALE}
      >
        <a class="skip" href="#main">本文へ</a>
        <div class="shell">
          <header class="shell__head">
            <p class="shell__kicker">UI DESIGN STUDIES — 意匠の書庫</p>
            <h1 class="shell__title">design showroom</h1>
          </header>
          <main id="main">{children}</main>
          <footer class="shell__foot">
            JavaScript のビルドなし。サーバーが返す HTML の差し替えだけで動いています。
          </footer>
        </div>
        <p id="notice" class="notice" role="alert" />
        {/* 履歴の保存と復元は窓だけ。一覧 (札・読み込んだ枚数・位置) はそのまま残る。 */}
        <div id="modal-root" hx-history-elt="">{modal}</div>
      </body>
    </html>
  );
}

interface DashboardProps {
  query: FilterQuery;
  page: Page;
  /** 詳細の URL を直接開いたときだけ渡す。同じ一覧の上に窓を重ねる。 */
  detail?: { study: Study; source: string };
}

/** ダッシュボード完全ページ。filter-bar + grid(page1) + #modal-root。 */
export function Dashboard({ query, page, detail }: DashboardProps) {
  return (
    <Shell
      {...(detail && {
        title: detailTitle(detail.study),
        description: `架空の店「${detail.study.title}」のウェブデザイン。実物とコードを開けます。`,
        path: `/showroom/${detail.study.id}`,
        modal: <Modal {...detail} />,
      })}
    >
      <p class="shell__lead">
        <span>架空の店 {STUDIES.length} 軒のサイトを並べました。</span>
        <span>押すと、実物とコードが開きます。</span>
      </p>
      <FilterBar industries={facets().industries} selected={query} total={page.total} />
      <section id="showroom-grid" aria-label="店の一覧">
        <Grid items={page.items} hasNext={page.hasNext} query={query} />
      </section>
    </Shell>
  );
}

/** 知らない URL の案内 (404)。 */
export function NotFound() {
  return (
    <Shell title="ページが見つかりません｜design showroom">
      <div class="empty">
        <p>ページが見つかりません。</p>
        <a class="btn" href="/">店の一覧へ</a>
      </div>
    </Shell>
  );
}

export const detailTitle = (study: Study) => `${study.title}｜design showroom`;

/** doctype 付きで JSX を完全 HTML 文字列にする。 */
export function htmlDoc(node: { toString(): string }): string {
  return "<!DOCTYPE html>" + node.toString();
}
