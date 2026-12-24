# design-showroom Design

## Overview

Bun + Hono による SSR。サーバーは TSX を JSX レンダリングして HTML フラグメントを返し、
ブラウザは HTMX (同梱・CDN 非依存) でフラグメントを差し替える。クライアント側ビルドは持たない。
スタディは TSX コンポーネントとして実装し、静的 manifest がフィルタ・ページネーション・
ルーティングの単一情報源になる。遷移は CSS View Transitions API で補間する (JS ゼロ)。

要件カバレッジ: US-001→FR-001/002、US-002→FR-002、US-003→FR-002、
US-004→FR-003/004、US-005→FR-004、FR-005/006 はデータ基盤。

## Architecture

### Components

- **server.tsx**: Hono アプリ本体。全ルートを定義し manifest を読んでフラグメントを組み立てる。
- **layout.tsx**: ダッシュボードのシェル。`<head>` (HTMX 同梱・グローバル CSS・View Transition 定義)、
  `#showroom-grid`、`#modal-root` を含む完全 HTML を返す (FR-001)。`#modal-root` は `hx-history-elt` で、
  履歴の保存と復元はモーダルだけに限る (一覧は DOM に残るので、閉じても絞り込みと位置が変わらない)。
- **components/filter-bar.tsx**: 業種・トーンのチェックボックスフォーム。
  `hx-get="/components" hx-target="#showroom-grid" hx-trigger="change" hx-swap="innerHTML transition:true"`。
- **components/card.tsx**: カード 1 枚。`<a href="/showroom/:id" hx-boost="true" hx-target="#modal-root">`
  (URL は push される。別タブで開く操作も普通のリンクとして効く)。
- **components/grid.tsx**: カード群 + (続きがあれば) 末尾に無限スクロール番兵を描画するフラグメント。
- **components/modal.tsx**: `<dialog>` + プレビュー(iframe)/コード/解説タブ。閉じる操作はすべて `close` に集め、
  一覧から開いたときは履歴を 1 つ戻し、直接開いたときは URL を `/` に替える。
- **studies/manifest.ts**: `Study[]` と検索ヘルパ (filter/paginate/getById)。
- **studies/&lt;id&gt;/index.tsx + styles.css**: 各デザインスタディ本体 (自己完結フルページ)。

### Module dependency

```
server.tsx
 ├─ layout.tsx ── filter-bar.tsx, grid.tsx
 ├─ grid.tsx ──── card.tsx
 ├─ modal.tsx
 └─ studies/manifest.ts ── studies/<id>/index.tsx
```

### Data Flow: フィルタ + 無限スクロール (US-002 / US-003)

```mermaid
sequenceDiagram
  participant B as Browser (HTMX)
  participant S as Hono server
  participant M as manifest.ts
  B->>S: GET /components?industry=apparel&tone=minimal&page=1
  S->>M: filter(industries, tones) -> paginate(page, 10)
  M-->>S: { items: Study[10], hasNext: bool }
  S-->>B: <Grid> フラグメント (続きあれば末尾に sentinel)
  Note over B: hx-swap innerHTML transition:true でフェード差し替え
  B->>S: GET /components?...&page=2 (sentinel revealed)
  S-->>B: 次の <Card> 群 (afterend 追記)
```

### Data Flow: 詳細モーダルと戻る (US-004)

```mermaid
sequenceDiagram
  participant B as Browser (HTMX)
  participant S as Hono server
  B->>S: GET /showroom/apparel-minimal (card click)
  S-->>B: <Modal> フラグメント -> #modal-root, URL push /showroom/:id
  B->>S: GET /studies/apparel-minimal (iframe src)
  S-->>B: 自己完結フルページ HTML
  B->>S: GET /studies/apparel-minimal/source (コードタブ)
  S-->>B: TSX ソース (text/plain)
  Note over B: 戻るボタン -> hx-push-url 履歴を遡り #modal-root を空に
```

## Data Models

```typescript
// studies/manifest.ts
export type Industry =
  | "apparel" | "art-gallery" | "beauty-salon" | "fitness-gym"
  | "furniture" | "seaside-bookshop" | "stationery" | "vintage-sundries";

export interface Study {
  id: string;        // url-safe, 一意。例 "apparel-minimal"
  title: string;     // 表示名
  industry: Industry;
  tone: string;      // 例 "minimal" | "street" | "noir" | "wabi"
  summary: string;   // カード/モーダルの解説文
}

export interface FilterQuery {
  industries: Industry[]; // 空 = 全件
  tones: string[];        // 空 = 全件
  page: number;           // 1 始まり
}

export interface Page {
  items: Study[];   // 最大 PAGE_SIZE (=10)
  hasNext: boolean; // 続きがあるか (sentinel を出すか)
}
```

フィルタ論理: カテゴリ間は AND、カテゴリ内は OR。
`industries` が非空なら `study.industry ∈ industries`、`tones` が非空なら `study.tone ∈ tones`、
両方満たすものを返す。各カテゴリが空ならその軸は無条件。

## API Design

| Method | Endpoint | 返すもの | 要件 |
|--------|----------|---------|------|
| GET | `/?industry=` | ダッシュボード完全 HTML (filter-bar + grid page 1) | FR-001 |
| GET | `/components?industry=&tone=&page=N` | グリッドフラグメント (card×≤10 + 任意 sentinel) | FR-002 |
| GET | `/showroom/:id` | HTMX にはモーダルフラグメント (push-url)、それ以外は完全 HTML。`Vary: HX-Request` | FR-003 |
| GET | `/studies/:id` | スタディ本体フルページ | FR-004 |
| GET | `/studies/:id/source` | TSX ソース (text/plain) | FR-004 |

- `industry` / `tone` クエリは複数指定可 (`?industry=apparel&industry=furniture`)。
- `page` 省略時は 1。1 ページ目の応答は `HX-Replace-Url` で一覧の URL を、`hx-swap-oob` で件数を更新する。

## Error Handling

- **未知の `:id`** (`/showroom/:id`, `/studies/:id`, `/source`) や未知の URL: HTTP 404 と、一覧へ戻る案内 (US-005)。
- **通信の失敗・20 秒の時間切れ**: 画面の下に知らせを出す。押したチェックは元に戻し、番兵は「続きを見る」として残す。
- **`page` が範囲外/不正**: items 空・`hasNext=false` の空グリッドを 200 で返す (US-003 末尾)。
- **フィルタ結果 0 件 (page 1)**: 空状態メッセージを含むグリッドを 200 で返す (US-001)。
- **`/source` のファイル読み取り失敗**: 404 (manifest にあるが実体欠落は 500)。

## Security Considerations

- 認証なし (公開ショールーム、out of scope)。
- 入力は `:id` と列挙クエリのみ。`:id` は manifest 照合でホワイトリスト化し、
  パストラバーサルを排除 (ファイルパスを直接クエリから組まない)。
- `/source` は manifest にある id のスタディファイルのみ読み取る。
- iframe プレビューは同一オリジンの `/studies/:id` を指す。

## UI Rules (2026-12)

| 項目 | 決まり |
|---|---|
| ボタン・札 | 文字は標準 16px / 小 14px、高さ 46px、太さ 600、角丸は丸端 (`--r-pill`)。塗りの主ボタンは 1 画面に 1 つ |
| 文字 | 12px 以上。説明の文字は `--muted`、押せる物の輪郭は `--line-strong` |
| 一覧 | 640px 未満は 2 列で絵・名前・業種だけ、以上は 290px 以上の列で「ひとこと」も出す |
| 詳細 | 640px 未満と、横向きのスマホ (高さ 500px 以下) は画面いっぱい |
| 動き | 0.15〜0.35 秒。タブの選択は紙がめくれる動き (UI Moments「Leaf Tabs」)。動きを減らす設定ではすべて止める |

## Testing Strategy

- **Unit (manifest)**: filter (AND/OR ロジック)、paginate (PAGE_SIZE 境界、hasNext)、getById。
- **Integration (Hono routes, bun test)**:
  - `GET /` が 200 + filter-bar + 最大 10 カードを含む
  - `GET /components` がフィルタで件数変化・page 2 で次バッチ・末尾 sentinel 有無
  - `GET /showroom/:id` が、HTMX にはフラグメント・直接開くと完全ページ・未知 id で 404
  - `GET /studies/:id` が 200/未知 id で 404、`/source` が text/plain
  - 0 件フィルタで空状態 200
- **Smoke (manifest 駆動)**: 全 Study.id が `/studies/:id` で 200 を返す (FR-006)。
- **手動クロスブラウザ**: Chrome/Safari/Firefox で View Transition と無限スクロール挙動を確認
  (非対応でも差し替えが動くグレースフルデグレード)。
