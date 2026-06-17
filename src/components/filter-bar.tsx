import type { FilterQuery, Industry } from "../studies/manifest.ts";

interface Props {
  industries: Industry[];
  tones: string[];
  selected: Pick<FilterQuery, "industries" | "tones">;
}

/**
 * 業種・トーンのチェックボックスフォーム。
 * チェック変更で #showroom-grid だけを差し替える (View Transitions でフェード)。
 */
export function FilterBar({ industries, tones, selected }: Props) {
  return (
    <form
      class="filter-bar"
      hx-get="/components"
      hx-target="#showroom-grid"
      hx-trigger="change"
      hx-swap="innerHTML transition:true"
    >
      <div class="filter-group">
        <span class="filter-group__legend">業種</span>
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

      <div class="filter-group">
        <span class="filter-group__legend">トーン</span>
        <div class="filter-group__options">
          {tones.map((tone) => (
            <label class="chip">
              <input
                type="checkbox"
                name="tone"
                value={tone}
                checked={selected.tones.includes(tone)}
              />
              {tone}
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
