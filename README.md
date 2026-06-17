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
- **動的フィルタリング**: 業種・トーンのチェックボックス変更で `#showroom-grid` だけを差し替え。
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
bun test            # manifest 単体 + ルート統合(27 件)
```

### 3. 起動
```sh
bun run dev                 # http://localhost:3000(ホットリロード)
PORT=9000 bun run start     # ポート変更
```

ブラウザで `/` を開き、業種・トーンで絞り込み、カードをクリックして詳細を確認する。

## 主要ルート
| メソッド/パス | 内容 |
|---|---|
| `GET /` | ダッシュボード完全ページ(フィルタ + グリッド 1 ページ目) |
| `GET /components?industry=&tone=&page=N` | グリッドフラグメント(カード群 + 任意の無限スクロール番兵) |
| `GET /showroom/:id` | 詳細モーダルフラグメント(URL を push) |
| `GET /studies/:id` | スタディ本体の自己完結フルページ(iframe プレビュー / 別タブ用) |
| `GET /studies/:id/styles.css` | スタディ専用 CSS |
| `GET /studies/:id/source` | スタディの TSX ソース(コードタブ用、`text/plain`) |

フィルタ論理はカテゴリ間 AND・カテゴリ内 OR。`industry`/`tone` は複数指定可。

## プロジェクト構成
- `src/server.tsx` … Hono アプリ・全ルート
- `src/layout.tsx` … ダッシュボード / スタディページのシェル(`htmlDoc` ヘルパ)
- `src/components/filter-bar.tsx` … 業種・トーンのフィルタフォーム
- `src/components/card.tsx` … グリッド 1 枚(モーダルを開く)
- `src/components/grid.tsx` … グリッド断片 + 無限スクロール番兵
- `src/components/modal.tsx` … 詳細モーダル(CSS ラジオでタブ切替)
- `src/studies/manifest.ts` … 全スタディのメタデータ + filter/paginate/facet ヘルパ
- `src/studies/<id>/{index.tsx,styles.css}` … 各デザインスタディ本体(自己完結)
- `src/public/app.css` … ショールームのシェル CSS(グリッド / モーダル / View Transitions)
- `.kiro/specs/` … 要件・設計・タスク(SDD)

## 範囲外
認証 / ユーザー管理 / DB / クライアント側ビルドパイプライン / 特定ホスティング設定。

## ライセンス
個人プロジェクト — 閲覧・実行・学習は自由。
