import type { FilterQuery, Industry } from "../studies/manifest.ts";

interface Props {
  industries: Industry[];
  selected: Pick<FilterQuery, "industries">;
}

/**
 * 業種フィルタ。チェック変更で #showroom-grid だけを差し替える (View Transitions でフェード)。
 * トーンは各スタディ固有 (1:1) でファセットにならないためカードのタグ表示に留め、フィルタからは外している。
 */
export function FilterBar({ industries, selected }: Props) {
  return (
    <form
      class="filter-bar"
      hx-get="/components"
      hx-target="#showroom-grid"
      hx-trigger="change"
      hx-swap="innerHTML transition:true"
    >
      <div class="filter-group">
        <span class="filter-group__legend">業種 / Industry</span>
        <div class="filter-group__options">
          {industries.map((ind) => (
            <label class="chip">
              <input
                type="checkbox"
                name="industry"
                value={ind}
                checked={selected.industries.includes(ind)}
              />
              {ind}
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
