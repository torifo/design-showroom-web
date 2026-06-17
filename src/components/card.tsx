import type { Study } from "../studies/manifest.ts";

/**
 * グリッド 1 枚。クリックで詳細モーダルを #modal-root に読み込み、URL を push する。
 * view-transition-name を id 単位で振り、グリッド差し替え時に個別補間させる。
 */
export function Card({ study }: { study: Study }) {
  return (
    <article
      class="card"
      style={`--vt-name: card-${study.id}`}
      hx-get={`/showroom/${study.id}`}
      hx-target="#modal-root"
      hx-push-url="true"
    >
      <div class="card__preview">preview</div>
      <div class="card__body">
        <h3 class="card__title">{study.title}</h3>
        <div class="card__meta">
          <span class="tag">{study.industry}</span>
          <span class="tag">{study.tone}</span>
        </div>
        <p class="card__summary">{study.summary}</p>
      </div>
    </article>
  );
}
