import { Card } from "./card.tsx";
import { listUrl, serializeQuery, type FilterQuery, type Study } from "../studies/manifest.ts";

interface Props {
  items: Study[];
  hasNext: boolean;
  /** このフラグメントが描画している現在のクエリ (page 含む)。 */
  query: FilterQuery;
}

/**
 * 無限スクロールの番兵。画面内に入ると次ページを取得し、自身を
 * [次のカード群 + 新しい番兵] で置き換える (outerHTML)。
 * これによりトリガの二重発火を避ける。通信に失敗すると残るので、押してやり直せる。
 */
function Sentinel({ query }: { query: FilterQuery }) {
  const next = { ...query, page: query.page + 1 };
  return (
    <a
      class="btn sentinel"
      href={listUrl(next)}
      hx-get={`/components?${serializeQuery(next)}`}
      hx-trigger="revealed, click"
      hx-target="this"
      hx-swap="outerHTML"
    >
      <span class="sentinel__idle">続きを見る</span>
      <span class="sentinel__busy">読み込んでいます…</span>
    </a>
  );
}

/**
 * #showroom-grid の中身。フィルタ時は innerHTML で全置換、
 * 無限スクロール時は Sentinel が outerHTML で自身を本フラグメントに置換する。
 */
export function Grid({ items, hasNext, query }: Props) {
  if (items.length === 0) {
    // page 1 で 0 件 = 空状態。page>1 の 0 件 (範囲外) は何も描かず番兵を消す。
    return query.page === 1 ? (
      <div class="empty">
        <p>該当する店がありません。</p>
        <a class="btn" href="/">すべての店を見る</a>
      </div>
    ) : (
      <></>
    );
  }
  return (
    <>
      {items.map((study, i) => (
        <Card study={study} eager={query.page === 1 && i < 4} />
      ))}
      {hasNext ? <Sentinel query={query} /> : null}
    </>
  );
}
