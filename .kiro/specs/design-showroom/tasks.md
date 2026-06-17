# design-showroom Tasks

## Implementation Plan

段階化方針: Wave 1–4 で基盤を end-to-end で通し (ダミー数枚で検証)、Wave 5 で 30 スタディを
業種ごとにバッチ投入、Wave 6 で統合検証。1 タスク = 1 コミット相当。

### Wave 1 (parallel — no dependencies)

- [x] **Task 1.1**: プロジェクト初期化
  - What: `bun init`、Hono 追加、`package.json` の dev/start スクリプト、`tsconfig.json` に
    `jsxImportSource: "hono/jsx"`、HTMX を CDN 参照する前提を確認
  - Files: `package.json`, `tsconfig.json`, `bunfig.toml`
  - Done when: `bun run dev` で空の Hono が起動し 200 を返す
  - Depends on: none

- [x] **Task 1.2**: manifest データモデル + ヘルパ
  - What: `Study`/`Industry`/`FilterQuery`/`Page` 型、`filter`(AND/OR)、`paginate`(PAGE_SIZE=10,
    hasNext)、`getById`。スタディは数件のダミーで開始
  - Files: `src/studies/manifest.ts`
  - Done when: `bun test` で filter/paginate/getById の単体テストが通る
  - Depends on: none

- [x] **Task 1.3**: グローバル CSS + View Transition 定義
  - What: ダッシュボードのレイアウト CSS、`::view-transition-*` のフェード定義、
    モーダル暗転オーバーレイ、カードグリッド
  - Files: `src/public/app.css`
  - Done when: CSS が単体で構文エラーなく、主要クラスが定義済み
  - Depends on: none

### Wave 2 (after Wave 1)

- [x] **Task 2.1**: filter-bar コンポーネント
  - What: 業種・トーンのチェックボックスフォーム。
    `hx-get/-target/-trigger/-swap="innerHTML transition:true"`
  - Files: `src/components/filter-bar.tsx`
  - Done when: manifest の業種/トーンを列挙したフォーム TSX を返す
  - Depends on: Task 1.2

- [x] **Task 2.2**: card + grid コンポーネント
  - What: `card.tsx` (`hx-get="/showroom/:id"`, push-url)、`grid.tsx` (card 群 + 続きがあれば
    末尾 sentinel `hx-trigger="revealed"`)、0 件時の空状態
  - Files: `src/components/card.tsx`, `src/components/grid.tsx`
  - Done when: items/hasNext を渡すと正しい数のカードと sentinel 有無を描画
  - Depends on: Task 1.2

- [x] **Task 2.3**: modal コンポーネント
  - What: 暗転オーバーレイ + プレビュー(iframe `/studies/:id`)/コード(`/studies/:id/source`)/
    解説タブ。タブ切替は HTMX かピュア CSS で
  - Files: `src/components/modal.tsx`
  - Done when: Study を渡すと 3 タブを含むモーダル TSX を返す
  - Depends on: Task 1.2

### Wave 3 (after Wave 2)

- [x] **Task 3.1**: layout シェル + `GET /`
  - What: `<head>` (HTMX CDN, app.css) + filter-bar + grid page1 + `#modal-root` を含む
    完全 HTML。`GET /` ルート
  - Files: `src/layout.tsx`, `src/server.tsx`
  - Done when: `GET /` が 200 で filter-bar と最大 10 カードを含む (FR-001)
  - Depends on: Task 2.1, 2.2

- [x] **Task 3.2**: `GET /components` ルート
  - What: クエリ (industry[], tone[], page) をパースし filter→paginate→grid フラグメント。
    複数指定対応
  - Files: `src/server.tsx`
  - Done when: フィルタで件数変化・page2 で次バッチ・末尾 sentinel 有無が統合テストで通る
    (FR-002, US-002, US-003)
  - Depends on: Task 2.1, 2.2

- [x] **Task 3.3**: `GET /showroom/:id` ルート
  - What: getById→modal フラグメント。未知 id は 404
  - Files: `src/server.tsx`
  - Done when: 既知 id で 200 + modal、未知 id で 404 (FR-003, US-004)
  - Depends on: Task 2.3

- [x] **Task 3.4**: `GET /studies/:id` + `/studies/:id/source` ルート
  - What: id を manifest でホワイトリスト照合し、本体フルページ / TSX ソース(text/plain) を返す。
    未知 id は 404。パストラバーサル排除
  - Files: `src/server.tsx`
  - Done when: 既知 id で本体 200・source が text/plain、未知 id で 404 (FR-004, US-005)
  - Depends on: Task 1.2

### Wave 4 (after Wave 3)

- [x] **Task 4.1**: 基盤 end-to-end 統合テスト
  - What: `/`, `/components` (フィルタ/ページ/空状態), `/showroom/:id`, `/studies/:id`,
    `/source` を bun test で網羅
  - Files: `test/routes.test.ts`
  - Done when: 全ルートテストが緑
  - Depends on: Task 3.1, 3.2, 3.3, 3.4

- [ ] **Task 4.2**: 基盤の手動クロスブラウザ確認
  - What: Chrome/Safari/Firefox で View Transition・無限スクロール・モーダル・戻るを確認
    (グレースフルデグレード含む)
  - Files: (確認のみ)
  - Done when: 3 ブラウザで主要フローが破綻しない
  - Depends on: Task 4.1

### Wave 5 (after Wave 4 — スタディ投入、業種ごとに並列可)

各タスク: 該当業種の `design-*` スキルを審美ソースに、約4トーン分の
`src/studies/<id>/index.tsx` + `styles.css` を作成し manifest に登録。
Done when: 各 id が `/studies/:id` で 200、カード/モーダルに表示される。

- [x] **Task 5.1**: apparel (minimal/street/trend/vintage) — Depends on: Task 4.1
- [x] **Task 5.2**: art-gallery (bluechip/digital/emerging/institutional) — Depends on: Task 4.1
- [x] **Task 5.3**: beauty-salon (ivoire/noir/rouge/wabi) — Depends on: Task 4.1
- [x] **Task 5.4**: fitness-gym (reshape/salon/studio/totonoi) — Depends on: Task 4.1
- [x] **Task 5.5**: furniture (artisan/luxury/nordic/urban) — Depends on: Task 4.1
- [x] **Task 5.6**: seaside-bookshop (fuyunagi/minato/sangosho/shiosai) — Depends on: Task 4.1
- [x] **Task 5.7**: stationery (blueprint/character/mono/notebook) — Depends on: Task 4.1
- [x] **Task 5.8**: vintage-sundries (kottou/mingei/showa-retro/zakka) — Depends on: Task 4.1

### Wave 6 (after Wave 5)

- [x] **Task 6.1**: 全スタディ スモークテスト
  - What: manifest 駆動で全 Study.id が `/studies/:id` 200 を返すことを検証 (FR-006)
  - Files: `test/studies-smoke.test.ts`
  - Done when: 30+ 件すべて 200
  - Depends on: Task 5.1–5.8

- [x] **Task 6.2**: README + tech-stack バッジ
  - What: chrono-variant 流の README (Bun/Hono/HTMX バッジ、起動手順、コア体験)
  - Files: `README.md`
  - Done when: 起動手順どおりに動く
  - Depends on: Task 6.1

## Progress

- Total: 22 tasks | Completed: 21 | In Progress: 0
- Wave 1: 3 / Wave 2: 3 / Wave 3: 4 / Wave 4: 2 / Wave 5: 8 / Wave 6: 2
