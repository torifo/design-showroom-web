import type { Study } from "../studies/manifest.ts";

interface Props {
  study: Study;
  /** スタディの TSX ソース (コードタブに表示)。 */
  source: string;
}

/**
 * 詳細モーダル。プレビュー(iframe)/コード/解説の 3 タブを CSS ラジオで切り替える (JS なし)。
 * 閉じる操作は history.back() で hx-push-url の履歴を 1 つ戻し、URL を一覧状態に同期する。
 */
export function Modal({ study, source }: Props) {
  return (
    <div
      class="modal-overlay"
      onclick="if(event.target===this)history.back()"
    >
      <div class="modal" role="dialog" aria-modal="true" aria-label={study.title}>
        <input class="modal__radio" type="radio" name="modal-tab" id="mtab-preview" checked />
        <input class="modal__radio" type="radio" name="modal-tab" id="mtab-code" />
        <input class="modal__radio" type="radio" name="modal-tab" id="mtab-desc" />

        <div class="modal__head">
          <strong>{study.title}</strong>
          <button class="modal__close" type="button" aria-label="閉じる" onclick="history.back()">
            ×
          </button>
        </div>

        <div class="modal__tabs">
          <label class="modal__tab" for="mtab-preview">プレビュー</label>
          <label class="modal__tab" for="mtab-code">コード</label>
          <label class="modal__tab" for="mtab-desc">解説</label>
        </div>

        <div class="modal__body">
          <div class="modal__panel modal__panel--preview">
            <iframe
              class="modal__preview"
              src={`/studies/${study.id}`}
              loading="lazy"
              title={`${study.title} preview`}
            />
          </div>
          <div class="modal__panel modal__panel--code">
            <pre class="modal__code">
              <code>{source}</code>
            </pre>
          </div>
          <div class="modal__panel modal__panel--desc">
            <div class="card__meta">
              <span class="tag">{study.industry}</span>
              <span class="tag">{study.tone}</span>
            </div>
            <p>{study.summary}</p>
            <p>
              <a href={`/studies/${study.id}`} target="_blank" rel="noopener">
                別タブで開く ↗
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
