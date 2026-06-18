# デプロイ手順（VPS）

GitHub Pages 等の静的ホストでは動かない（`/components` がクエリ駆動で HTML 断片を動的生成するため）。
Bun プロセスを常駐させる VPS 向け。dialect-pouch と同方式。

## アーキテクチャ
- **CI** (`.github/workflows/build-image.yml`): main push で Docker イメージをビルドし GHCR
  (`ghcr.io/torifo/design-showroom-web`) に push。VPS ではビルドしない。
- **VPS** (`docker-compose.prod.yml`): イメージを pull するだけ。`global-proxy-network` 上の
  共有 nginx-proxy + acme-companion が `VIRTUAL_HOST` で自動ルーティング・自動TLS。
- 公開ドメインは `.env` の `APP_HOST` 1 つ（HTML ページも HTMX 断片もアセットも同一サーバが返す一体型）。
- DB なし・app コンテナ 1 つ。

## 前提
| 項目 | 値 |
|---|---|
| VPS 設置先 | `/home/ubuntu/Web/design-showroom` |
| 公開ドメイン | `design-showroom.riumu.net` |
| GHCR イメージ | `ghcr.io/torifo/design-showroom-web:latest` |

## 手順

### ① DNS（A レコード）
自動TLS（acme-companion）に必須。ドメインを VPS の公開 IP に向ける。
```
design-showroom.riumu.net  A  <VPSの公開IP>
```

### ② GHCR パッケージを public に
VPS を無認証で pull させる場合（dialect-pouch と同方式）。
https://github.com/users/torifo/packages/container/design-showroom-web/settings
→ Danger Zone › Change visibility › Public

> private のまま運用する場合は、VPS で一度 `docker login ghcr.io`（`read:packages` の PAT）が必要。

### ③ ファイル設置（ローカルから）
```sh
scp docker-compose.prod.yml root@<VPS>:/home/ubuntu/Web/design-showroom/
```

### ④ VPS で `.env` 作成＋起動
```sh
cd /home/ubuntu/Web/design-showroom
cat > .env <<'EOF'
APP_HOST=design-showroom.riumu.net
IMAGE_TAG=latest
EOF
docker compose -f docker-compose.prod.yml --env-file .env pull
docker compose -f docker-compose.prod.yml --env-file .env up -d
```

### ⑤ 確認（TLS 発行に数十秒）
```sh
docker compose -f docker-compose.prod.yml ps
curl -I https://design-showroom.riumu.net
```

## 更新（再デプロイ）
main に push → CI が新イメージを GHCR へ。VPS で:
```sh
docker compose -f docker-compose.prod.yml --env-file .env pull
docker compose -f docker-compose.prod.yml --env-file .env up -d
```
