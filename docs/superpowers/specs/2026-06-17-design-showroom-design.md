# design-showroom 設計仕様 (Design Spec)

- **日付**: 2026-06-17
- **ステータス**: 承認済み (ブレインストーミング完了)
- **配置**: `~/dev/web/design-showroom`

## 1. 概要 & コア思想

React/Vue などの重厚なフロントエンドフレームワークやクライアント側ビルドステップ
(WebPack/Vite 等) を一切使わず、サーバーが返す HTML フラグメント (断片) の差し替えだけで
30 以上の UI デザインスタディを快適にブラウズできる軽量ショールーム。

「ピュア HTML/CSS・JS ビルドなし」の思想は **クライアント側** で維持する:
ブラウザに届くのはピュア HTML/CSS と HTMX (CDN) のみ。サーバー側だけ Bun ネイティブの
TSX でフラグメントをレンダリングする。

## 2. 技術スタック

| 層 | 採用 | 備考 |
|---|---|---|
| ランタイム | Bun | TSX をネイティブ実行 |
| サーバー | Hono | HTML/TSX フラグメントを返す SSR |
| クライアント | HTMX (CDN) + ピュア CSS | フレームワーク/ビルドなし |
| アニメーション | CSS View Transitions API | JS ゼロで遷移補間 |
| デプロイ | 単一 Bun サーバー | Cloudflare 不使用。ホスティングは後日決定 |

構成は `~/dev/web/chrono-variant` を踏襲する
(README + tech-stack バッジ、`.kiro/specs`、`.gitignore`、`src`/`test`)。

## 3. 画面構成 & ユーザーフロー

- **メインダッシュボード**: 画面上部にフィルタ (業種・トーン)、中央にコンポーネントカードが
  並ぶグリッドレイアウト。
- **フィルタリングフロー**: チェックボックス変更の瞬間、グリッドエリア (`#showroom-grid`)
  だけが非同期でフェードアウト→フェードインしながら切り替わる。
- **無限スクロール**: 下スクロールで最後のカードが表示されると自動で次の 10 件を下部に追記。
- **詳細モーダル**: カードクリックで画面全体を暗転させ、サーバー取得の
  「プレビュー / コード / 解説」をモーダルで表示。ブラウザ URL も `/showroom/:id` に更新され、
  「戻る」ボタンも正常動作する。

## 4. ディレクトリ構成

```
design-showroom/
  src/
    server.tsx          # Hono アプリ・ルーティング
    layout.tsx          # ダッシュボードのシェル (HTMX 読込・ヘッド)
    components/
      filter-bar.tsx    # 業種・トーンのフィルタフォーム
      card.tsx          # ショールームカード (グリッド 1 枚)
      grid.tsx          # #showroom-grid フラグメント + 無限スクロール番兵
      modal.tsx         # 詳細モーダル (プレビュー/コード/解説タブ)
    studies/
      manifest.ts       # 全スタディのメタデータ
      <id>/index.tsx    # 各デザインスタディ本体 (自己完結フルページ)
      <id>/styles.css   # 各スタディの CSS
  test/
  docs/superpowers/specs/
```

## 5. ルーティング (Hono)

| メソッド/パス | 返すもの |
|---|---|
| `GET /` | ダッシュボード全体 (フィルタ + グリッド 1 ページ目) |
| `GET /components?industry=&tone=&page=N` | グリッドの HTML フラグメント (カード群 + 最後尾に番兵) |
| `GET /showroom/:id` | 詳細モーダルのフラグメント (URL を `/showroom/:id` に push) |
| `GET /studies/:id` | スタディ本体のフルページ (モーダル内 iframe プレビュー & 別タブ用) |
| `GET /studies/:id/source` | スタディの TSX ソースをテキストで返す (コードタブ用) |

## 6. HTMX 挙動

- **動的フィルタリング**:
  ```html
  <form hx-get="/components" hx-target="#showroom-grid"
        hx-trigger="change" hx-swap="innerHTML transition:true">
  ```
  → View Transitions API でフェード。
- **無限スクロール**: グリッド末尾の番兵 div に
  ```html
  <div hx-get="/components?page=N+1" hx-trigger="revealed" hx-swap="afterend"></div>
  ```
- **モーダル**: カードに
  ```html
  <article hx-get="/showroom/:id" hx-target="#modal-root" hx-push-url="true">
  ```
  → 暗転オーバーレイ + 戻るボタン対応。
- View Transitions の補間は CSS 側 (`::view-transition-*`) で定義し、JS はゼロ。

## 7. データモデル (manifest.ts)

```ts
type Study = {
  id: string;        // url-safe, e.g. "apparel-minimal"
  title: string;
  industry: string;  // apparel | art-gallery | beauty-salon | ...
  tone: string;      // minimal | street | noir | wabi | ...
  summary: string;   // カード/モーダル解説
};
```

30 枚は既存 `design-*` スキル群 (8 業種 × 約 4 トーン) を審美ソースに 1 枚ずつビルドする。
`industry` / `tone` がそのままフィルタ分類になる。

業種候補: apparel, art-gallery, beauty-salon, fitness-gym, furniture, seaside-bookshop,
stationery, vintage-sundries。

## 8. テスト方針

- Hono のルートを `bun test` で検証:
  - 各エンドポイントがフラグメント/正しいステータスを返す
  - フィルタクエリで件数が変わる
  - ページネーションが機能する
  - 存在しない id で 404
- 30 スタディは manifest 駆動のスモークテスト: 全 id が `/studies/:id` で 200 を返す。

## 9. v1 スコープ & 段階化

v1 ゴール: 基盤 (上記ルート + HTMX 挙動) + 30 スタディすべて。

実装は次の順で段階化する:
1. 基盤を先に通す (ルーティング、レイアウト、フィルタ、無限スクロール、モーダル、
   View Transitions) — ダミー数枚で end-to-end 動作確認。
2. スタディを業種ごとにバッチ投入 (1 業種 = 約 4 トーン)。

## 10. 非対象 (Out of Scope / YAGNI)

- 認証・ユーザー管理
- DB (manifest はコード内の静的データ)
- Cloudflare / 特定ホスティング設定 (後日決定)
- クライアント側ビルドパイプライン (思想上、明確に排除)
