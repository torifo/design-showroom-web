import { INDUSTRY_LABEL, type Study } from "../studies/manifest.ts";

/**
 * グリッド 1 枚。全体が詳細へのリンクで、HTMX が #modal-root に読み込み URL を push する。
 * hx-boost なので、別タブで開く操作や HTMX が無いときは普通のリンクとして働く。
 * 読み込み中の押し直しは無視する (履歴が 2 つ積まれ、閉じても窓が出直すのを防ぐ)。
 * view-transition-name を id 単位で振り、グリッド差し替え時に個別補間させる。
 */
export function Card({ study, eager }: { study: Study; eager?: boolean }) {
  // id から決定的に色相を導出し、触れたときの枠の色をカードごとに変える。
  const hue = [...study.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
  return (
    <a
      class="card"
      href={`/showroom/${study.id}`}
      style={`--vt-name: card-${study.id}; --hue: ${hue}`}
      hx-boost="true"
      hx-target="#modal-root"
      hx-swap="innerHTML show:none"
      hx-sync="#modal-root:drop"
    >
      <div class="card__preview">
        <img
          class="card__preview-img"
          src={`/studies/${study.id}/thumb.jpg`}
          alt=""
          width="960"
          height="600"
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </div>
      <div class="card__body">
        <h2 class="card__title">{study.title}</h2>
        <p class="card__summary">{study.summary}</p>
        <div class="card__meta">
          <span class="tag tag--industry">{INDUSTRY_LABEL[study.industry]}</span>
          <span class="tag">{study.tone}</span>
        </div>
      </div>
    </a>
  );
}
