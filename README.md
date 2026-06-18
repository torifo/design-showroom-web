# デザインショールーム(design-showroom-web)

<!-- tech-stack:start (auto-generated) -->
<p align="center">
  <img src="https://img.shields.io/badge/Bun-000000?style=for-the-badge&logo=bun&logoColor=white" alt="Bun">
  <img src="https://img.shields.io/badge/Hono-E36002?style=for-the-badge&logo=hono&logoColor=white" alt="Hono">
  <img src="https://img.shields.io/badge/htmx-3366CC?style=for-the-badge&logo=htmx&logoColor=white" alt="htmx">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/View_Transitions-2C2C2C?style=for-the-badge" alt="View Transitions">
</p>
<!-- tech-stack:end -->

クライアント側のビルドステップやフロントエンドフレームワークを使わず、サーバーが返す
**HTML フラグメント(断片)の差し替えだけ**で 30 以上の UI デザインスタディをブラウズする
軽量ショールーム。ブラウザに届くのは**ピュア HTML/CSS と HTMX(同梱)のみ**。
サーバー側だけ Bun ネイティブの TSX でフラグメントをレンダリングする。

## コア体験
- **JS ビルドなし**: WebPack/Vite 等のクライアント側パイプラインを排除。素の HTML/CSS + HTMX。
- **動的フィルタリング**: 業種チェックボックスの変更で `#showroom-grid` だけを差し替え。
- **滑らかな遷移**: CSS View Transitions API による補間。**遷移用 JS は 1 行も書かない**。
- **無限スクロール**: 末尾の番兵が画面内に入ると次バッチを自動追記(`hx-trigger="revealed"`)。
- **詳細モーダル**: カードクリックで暗転 → プレビュー/コード/解説。URL も `/showroom/:id` に更新され、
  ブラウザの「戻る」で閉じられる(`hx-push-url`)。
- **グレースフルデグレード**: View Transitions 非対応ブラウザでもフラグメント差し替えは機能する。

## スタック
- **言語/ランタイム**: TypeScript / Bun(TSX をネイティブ実行)
- **Web サーバ**: Hono(HTML/TSX フラグメントを返す SSR)
- **フロント**: HTMX(`/vendor/htmx.min.js` で同梱配信・CDN 非依存)+ ピュア CSS。フレームワーク/ビルドなし
- **アニメーション**: CSS View Transitions API + CSS マイクロインタラクション
- **書体**: 自前ホストの可変フォント Bricolage Grotesque(`/fonts/*`・CDN 非依存)
- **データ**: `src/studies/manifest.ts` の静的 manifest(DB なし)

## 開発セットアップ

### 1. ツールチェーン
[Bun](https://bun.sh) が必要。macOS は:

```sh
brew install oven-sh/bun/bun
```

### 2. 依存とテスト
```sh
bun install
bun test            # manifest単体 + ルート統合 + 全32スモーク(61件)
```

### 3. 起動
```sh
bun run dev                 # http://localhost:3000(ホットリロード)
PORT=9000 bun run start     # ポート変更
```

ブラウザで `/` を開き、業種で絞り込み、カードをクリックして詳細を確認する。

## 主要ルート
| メソッド/パス | 内容 |
|---|---|
| `GET /` | ダッシュボード完全ページ(フィルタ + グリッド 1 ページ目) |
| `GET /components?industry=&tone=&page=N` | グリッドフラグメント(カード群 + 任意の無限スクロール番兵) |
| `GET /showroom/:id` | 詳細モーダルフラグメント(URL を push) |
| `GET /studies/:id` | スタディ本体の自己完結フルページ(`text/html`・iframe プレビュー / 別タブ用) |
| `GET /studies/:id/source` | スタディの HTML ソース(コードタブ用、`text/plain`) |
| `GET /studies/:id/thumb.jpg` | 実ページのスクリーンショット(カード用サムネ) |

`industry` は複数指定可(OR)。トーンは各スタディ固有のためカードのタグ表示に留め、フィルタ軸からは外している(`tone` クエリ自体はサーバー側で引き続き有効)。

## プロジェクト構成
- `src/server.tsx` … Hono アプリ・全ルート
- `src/layout.tsx` … ダッシュボード / スタディページのシェル(`htmlDoc` ヘルパ)
- `src/components/filter-bar.tsx` … 業種フィルタフォーム
- `src/components/card.tsx` … グリッド 1 枚(モーダルを開く)
- `src/components/grid.tsx` … グリッド断片 + 無限スクロール番兵
- `src/components/modal.tsx` … 詳細モーダル(CSS ラジオでタブ切替)
- `src/studies/manifest.ts` … 全スタディのメタデータ + filter/paginate/facet ヘルパ
- `src/studies/<id>/index.html` … 各デザインスタディ本体(自己完結した静的 HTML)
- `src/studies/<id>/thumb.jpg` … 実ページのスクリーンショット(カード用サムネ・`bun run thumbs` で生成)
- `src/public/app.css` … ショールームのシェル CSS(グリッド / モーダル / View Transitions)
- `.kiro/specs/` … 要件・設計・タスク(SDD)

## デザインスタディ (32)

8 業種 × 4 トーン。各スタディは `design-*` スキルを審美ソースにした自己完結ページ。
カードのサムネは各ページの実スクリーンショット(`bun run thumbs`)。

- **apparel** — FORM(minimal) / ARCH(street) / LUEUR(trend) / FRAY(vintage)
- **art-gallery** — NORE(bluechip) / HEX(digital) / HALF(emerging) / MASS(institutional)
- **beauty-salon** — MAISON IVOIRE(ivoire) / MAISON D’OMBRE(noir) / MAISON ROUGE(rouge) / 椿 TSUBAKI(wabi)
- **fitness-gym** — FORGE STUDIO(reshape) / MIDNIGHT CLUB(salon) / ATELIER FIT(studio) / 蒼 AOI WELLNESS HOUSE(totonoi)
- **furniture** — BURL(artisan) / VELA(luxury) / HVILE(nordic) / BLOC(urban)
- **seaside-bookshop** — 冬凪書房(fuyunagi) / 港綴じ(minato) / 珊瑚礁の頁(sangosho) / 汐彩文庫(shiosai)
- **stationery** — 0.3mm(blueprint) / POCO POCO(character) / BLANK STORE(mono) / 1ページ目(notebook)
- **vintage-sundries** — 古美術 一徳(kottou) / 土と糸(mingei) / 喫茶 三日月(showa-retro) / 日々雑貨 hibi-zakka(zakka)


## デプロイ
GitHub Pages 等の静的ホストでは動かない(`/components` がクエリ駆動で HTML 断片を動的生成するため)。
Bun プロセスを常駐させる VPS 向け。dialect-pouch と同方式:

- **CI** (`.github/workflows/build-image.yml`): main push で Docker イメージをビルドし GHCR
  (`ghcr.io/torifo/design-showroom-web`) に push。
- **VPS** (`docker-compose.prod.yml`): イメージを pull するだけ。`global-proxy-network` 上の
  共有 nginx-proxy + acme-companion が `VIRTUAL_HOST` で自動ルーティング・自動TLS。
- 公開ドメインは `.env` の `APP_HOST` 1 つ(HTML ページも HTMX 断片もアセットも同一サーバが返す一体型)。

```sh
# VPS 設置先で .env を用意 (.env.example 参照) し:
docker compose -f docker-compose.prod.yml --env-file .env pull
docker compose -f docker-compose.prod.yml --env-file .env up -d
```

## 範囲外
認証 / ユーザー管理 / DB / クライアント側ビルドパイプライン / 特定ホスティング設定。

## ライセンス
個人プロジェクト — 閲覧・実行・学習は自由。
