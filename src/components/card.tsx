import type { Study } from "../studies/manifest.ts";

/**
 * グリッド 1 枚。クリックで詳細モーダルを #modal-root に読み込み、URL を push する。
 * view-transition-name を id 単位で振り、グリッド差し替え時に個別補間させる。
 */
export function Card({ study }: { study: Study }) {
  // id から決定的に色相を導出し、カードごとに異なる色味のサムネイルにする。
  const hue = [...study.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 360;
  return (
    <article
      class="card"
      style={`--vt-name: card-${study.id}; --hue: ${hue}`}
      hx-get={`/showroom/${study.id}`}
      hx-target="#modal-root"
      hx-push-url="true"
    >
      <div class="card__preview">
        <img
          class="card__preview-img"
          src={`/studies/${study.id}/thumb.png`}
          alt={`${study.title} thumbnail`}
          loading="lazy"
        />
        <span class="card__preview-tone">{study.tone}</span>
      </div>
      <div class="card__body">
        <h3 class="card__title">{study.title}</h3>
        <p class="card__summary">{study.summary}</p>
        <div class="card__meta">
          <span class="tag tag--industry">{study.industry}</span>
          <span class="tag">{study.tone}</span>
        </div>
      </div>
    </article>
  );
}
