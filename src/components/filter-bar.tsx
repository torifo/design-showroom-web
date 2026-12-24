import { INDUSTRY_LABEL, type FilterQuery, type Industry } from "../studies/manifest.ts";

interface Props {
  industries: Industry[];
  selected: Pick<FilterQuery, "industries">;
  total: number;
}

// 通信に失敗したら、押した札を元に戻す (一覧は変わっていないので、札と一覧を食い違わせない)。
const REVERT_ON_FAILURE =
  "if(!event.detail.successful){const t=event.detail.requestConfig.triggeringEvent.target;t.checked=!t.checked}";

/** 条件に合う店の数。絞り込みの応答では oob で中身だけを差し替え、読み上げにも伝える。 */
export function Count({ total, oob }: { total: number; oob?: boolean }) {
  return (
    <p id="count" class="filter-bar__count" role="status" hx-swap-oob={oob ? "innerHTML" : undefined}>
      {total} 軒
    </p>
  );
}

/**
 * 業種フィルタ。チェック変更で #showroom-grid だけを差し替える (View Transitions でフェード)。
 * トーンは各スタディ固有 (1:1) でファセットにならないためカードのタグ表示に留め、フィルタからは外している。
 */
export function FilterBar({ industries, selected, total }: Props) {
  return (
    <form
      class="filter-bar"
      action="/"
      autocomplete="off"
      hx-get="/components"
      hx-target="#showroom-grid"
      hx-trigger="change"
      hx-swap="innerHTML transition:true"
      hx-on--after-request={REVERT_ON_FAILURE}
    >
      <fieldset class="filter-group">
        <legend class="filter-group__legend">業種で絞る</legend>
        <div class="filter-group__options">
          {industries.map((ind) => (
            <label class="chip">
              <input
                type="checkbox"
                name="industry"
                value={ind}
                checked={selected.industries.includes(ind)}
              />
              <svg class="chip__check" viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2 6.4 4.8 9.2 10 3.2" />
              </svg>
              <span>{INDUSTRY_LABEL[ind]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Count total={total} />
    </form>
  );
}
