# design-showroom — Bun + Hono の本番イメージ。
# VPS ではビルドしない(GitHub Actions が GHCR に push 済みを pull する)。
# DB は無く、依存は hono のみ。playwright 等の devDependencies は本番に含めない。

# ---- deps: 本番依存だけを取得 ----
FROM oven/bun:1 AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# ---- final: 実行イメージ ----
FROM oven/bun:1-slim AS final
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# 本番依存とアプリ本体(サーバ・コンポーネント・studies/HTML・サムネ・public 資産)
COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock tsconfig.json ./
COPY src ./src

# oven/bun イメージの非 root ユーザで実行
USER bun

EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD bun -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["bun", "run", "src/server.tsx"]
