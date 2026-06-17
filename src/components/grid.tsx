import { Card } from "./card.tsx";
import { serializeQuery, type FilterQuery, type Study } from "../studies/manifest.ts";

interface Props {
  items: Study[];
  hasNext: boolean;
  /** このフラグメントが描画している現在のクエリ (page 含む)。 */
  query: FilterQuery;
}

/**
 * 無限スクロールの番兵。画面内に入ると次ページを取得し、自身を
 * [次のカード群 + 新しい番兵] で置き換える (outerHTML)。
 * これによりトリガの二重発火を避ける。
 */
function Sentinel({ query }: { query: FilterQuery }) {
  const next = serializeQuery({ ...query, page: query.page + 1 });
  return (
    <div
      class="sentinel"
      hx-get={`/components?${next}`}
      hx-trigger="revealed"
      hx-swap="outerHTML"
    />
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
      <div class="empty">該当するデザインスタディがありません。</div>
    ) : (
      <></>
    );
  }
  return (
    <>
      {items.map((study) => (
        <Card study={study} />
      ))}
      {hasNext ? <Sentinel query={query} /> : null}
    </>
  );
}
