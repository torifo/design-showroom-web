# design-showroom Requirements

## Overview

クライアント側のビルドステップやフロントエンドフレームワークを使わず、サーバーが返す
HTML フラグメントの差し替えだけで 30 以上の UI デザインスタディをブラウズできる軽量
ショールーム。ブラウザに届くのはピュア HTML/CSS と HTMX (同梱・CDN 非依存) のみ。サーバーは
Bun + Hono で TSX フラグメントをレンダリングする。

## User Stories

### US-001: デザイン一覧をブラウズする
**As a** ショールーム閲覧者 **I want to** カードグリッドでデザインスタディを一覧する
**So that** 多数の UI 事例を一目で見比べられる

**Acceptance Criteria:**
- WHEN 閲覧者が `/` にアクセスする THE SYSTEM SHALL フィルタバーとカードグリッドの
  1 ページ目 (最大 10 件) を含むダッシュボードを返す
- WHEN ダッシュボードが描画される THE SYSTEM SHALL 各カードにタイトル・業種・トーン・
  プレビューを表示する
- IF 該当するスタディが 0 件である THEN THE SYSTEM SHALL 「該当なし」を示す空状態を返す

### US-002: 業種・トーンでフィルタする
**As a** ショールーム閲覧者 **I want to** 業種とトーンでカードを絞り込む
**So that** 目的に近いデザインだけを見られる

**Acceptance Criteria:**
- WHEN 閲覧者がフィルタのチェックボックスを変更する THE SYSTEM SHALL `#showroom-grid`
  だけを差し替えるグリッドフラグメントを返す
- WHEN グリッドが差し替わる THE SYSTEM SHALL View Transitions API による
  フェードアウト→フェードインで遷移する (JS を書かずに `hx-swap="innerHTML transition:true"`)
- IF 複数の業種またはトーンが選択される THEN THE SYSTEM SHALL いずれかに合致する
  スタディ (OR 条件、カテゴリ間は AND) を返す
- WHEN フィルタが未選択である THE SYSTEM SHALL 全スタディを対象とする
- WHEN フィルタが変わる THE SYSTEM SHALL 件数を表示し、選んだ業種を URL (`/?industry=`) に反映する。
  その URL を開くと同じ一覧を返す
- IF 通信に失敗する THEN THE SYSTEM SHALL 知らせを表示し、押したチェックを元に戻す

### US-003: 無限スクロールで追加読み込みする
**As a** ショールーム閲覧者 **I want to** スクロールするだけで次のカードが読み込まれる
**So that** ページ送り操作なしで全件を見られる

**Acceptance Criteria:**
- WHEN 最後のカード末尾の番兵要素が画面内に入る (`hx-trigger="revealed"`)
  THE SYSTEM SHALL 次ページ (最大 10 件) のカードフラグメントを返し既存グリッドの末尾に追記する
- WHEN 現在のフィルタ条件で残りのスタディが無い THE SYSTEM SHALL 追加カードを返さず
  番兵要素も付けない
- IF 追加読み込み時もフィルタ条件が指定されている THEN THE SYSTEM SHALL 同じフィルタ条件で
  ページネーションする
- IF 追加読み込みの通信に失敗する THEN THE SYSTEM SHALL 「続きを見る」を残し、押すとやり直せるようにする

### US-004: 詳細モーダルでコードと解説を見る
**As a** ショールーム閲覧者 **I want to** カードをクリックして詳細を開く
**So that** デザインのプレビュー・ソースコード・解説を確認できる

**Acceptance Criteria:**
- WHEN 閲覧者がカードをクリックする THE SYSTEM SHALL `/showroom/:id` の詳細モーダル
  フラグメントを `#modal-root` に返し、画面全体を暗転させる
- WHEN モーダルが開く THE SYSTEM SHALL ブラウザ URL を `/showroom/:id` に更新する
  (`hx-push-url="true"`)
- WHEN モーダルが表示される THE SYSTEM SHALL プレビュー (iframe)・コード・解説の
  3 つの内容を提供する
- WHEN 閲覧者がコードを表示する THE SYSTEM SHALL 当該スタディの TSX ソースを
  テキストとして返す (`/studies/:id/source`)
- WHEN 閲覧者がブラウザの「戻る」・×・Esc・外側のいずれかで閉じる THE SYSTEM SHALL 直前の一覧状態
  (絞り込み・読み込んだ件数・スクロール位置) に戻り、開いたカードへフォーカスを返す
- WHEN `/showroom/:id` を直接開く・読み直す THE SYSTEM SHALL 一覧にモーダルを重ねた完全な HTML を返す

### US-005: スタディ本体を単体表示する
**As a** ショールーム閲覧者 **I want to** デザインスタディを自己完結したフルページで見る
**So that** モーダル内プレビューや別タブで実物を確認できる

**Acceptance Criteria:**
- WHEN `/studies/:id` にアクセスする THE SYSTEM SHALL 当該スタディの自己完結した
  フルページ HTML を返す
- IF `:id` が manifest に存在しない THEN THE SYSTEM SHALL HTTP 404 を返す

## Functional Requirements

### FR-001: ダッシュボード配信
**Priority:** P0 **Persona:** 閲覧者
WHEN `GET /` を受ける THE SYSTEM SHALL フィルタバー + グリッド 1 ページ目を含む完全な
HTML ドキュメント (HTMX を /vendor から同梱配信) を返す。
**Rationale:** 初回表示はフラグメントではなく完全ページである必要がある。

### FR-002: グリッドフラグメント配信
**Priority:** P0 **Persona:** 閲覧者
WHEN `GET /components?industry=&tone=&page=N` を受ける THE SYSTEM SHALL フィルタ適用済み
カード群 (最大 10 件) と、続きがある場合のみ末尾に無限スクロール番兵を含むフラグメントを返す。
**Rationale:** フィルタと無限スクロールの両方が同一エンドポイントを共有する。

### FR-003: 詳細モーダル配信
**Priority:** P0 **Persona:** 閲覧者
WHEN `GET /showroom/:id` を受ける THE SYSTEM SHALL モーダルフラグメント
(プレビュー iframe・コードタブ・解説) を返す。HTMX からの要求でなければ完全ページにして返す。
**Rationale:** 詳細はオンデマンドで取得し初期ペイロードを軽くする。

### FR-004: スタディ本体・ソース配信
**Priority:** P0 **Persona:** 閲覧者
WHEN `GET /studies/:id` を受ける THE SYSTEM SHALL 自己完結フルページを返す。
WHEN `GET /studies/:id/source` を受ける THE SYSTEM SHALL TSX ソースをプレーンテキストで返す。
**Rationale:** プレビューとコード表示の実体。

### FR-005: スタディ manifest
**Priority:** P0 **Persona:** 開発者
THE SYSTEM SHALL 全スタディのメタデータ (id, title, industry, tone, summary) を
コード内の静的 manifest として保持し、フィルタ・ページネーション・ルーティングの単一情報源とする。
**Rationale:** DB なしで分類とルーティングを成立させる。

### FR-006: 30 デザインスタディ
**Priority:** P1 **Persona:** 閲覧者
THE SYSTEM SHALL 既存 `design-*` スキル群 (8 業種 × 約 4 トーン) を審美ソースとした
30 件以上の自己完結デザインスタディを提供する。
**Rationale:** ショールームの中身そのもの。

## Non-Functional Requirements

- **Performance:** グリッド/モーダルの各フラグメントは 1 リクエスト 1 ラウンドトリップで完結する。
  ページサイズは最大 10 件。
- **No client build:** クライアントに配信する JS は HTMX (同梱) と、属性に書く短い処理のみ。WebPack/Vite 等の
  クライアント側ビルドパイプラインを使用しない。
- **Cross-browser:** 遷移は CSS View Transitions に依存するが、非対応ブラウザでも
  フラグメント差し替え自体は機能する (グレースフルデグレード)。
- **Testability:** 各エンドポイントは `bun test` で検証可能で、各要件はテストケースに変換できる。
- **Out of scope:** 認証、DB、Cloudflare/特定ホスティング設定、クライアント側ビルド。
