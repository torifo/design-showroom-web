import { INDUSTRY_LABEL, type Study } from "../studies/manifest.ts";

export const SITE_TITLE = "design showroom｜架空の店のウェブデザイン";

interface Props {
  study: Study;
  /** スタディの HTML ソース (コードタブに表示)。 */
  source: string;
}

// 一覧から開いた窓 (htmx が push した履歴) は 1 つ戻して閉じる。枠の中でリンクを押すと履歴が増えるので、
// 自分の頁の履歴だけを数える navigation を先に使う。URL を直接開いた窓は、下にある一覧の URL に替える。
// 「戻る」で htmx が先に窓を外したとき (isConnected が false) は何もしない。
const ON_CLOSE =
  "if(!this.isConnected)return;" +
  "if(history.state?.htmx)(window.navigation??history).back();" +
  `else{this.remove();history.replaceState(null,'','/');document.title='${SITE_TITLE}'}`;

// open 付きで届いた dialog を、背面を止めるモーダルに開き直す。頁の読み込み・HTMX の差し替え・履歴の復元のどれでも動く。
const SHOW_MODAL =
  "(d=>{d.open=false;d.showModal()})(document.currentScript.previousElementSibling)";

// 実物が届いたら地を白に戻す (地の色を持たない頁の下に、待つ間の絵を透けさせない)。枠の中にいるときも Esc で閉じる。
const ON_PREVIEW_LOAD =
  "this.style.background='#fff';this.contentDocument?.addEventListener('keydown',e=>{" +
  "if(e.key==='Escape'&&!this.contentDocument.querySelector(':popover-open'))this.closest('dialog').close()})";

/**
 * 詳細モーダル。プレビュー(iframe)/コード/解説の 3 タブを CSS ラジオで切り替える (JS なし)。
 * 閉じる操作 (×・Esc・外側) はすべて dialog の close に集まり、URL を一覧状態に同期する。
 */
export function Modal({ study, source }: Props) {
  const page = `/studies/${study.id}`;
  return (
    <>
      <dialog class="modal" open closedby="any" aria-labelledby="modal-title" onclose={ON_CLOSE}>
        <div class="modal__head">
          <h2 class="modal__title" id="modal-title" tabindex={-1} autofocus>
            {study.title}
          </h2>
          <form method="dialog">
            <button class="btn btn--icon" aria-label="閉じる">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 3l10 10M13 3 3 13" />
              </svg>
            </button>
          </form>
        </div>

        <div class="modal__tabs">
          <label class="modal__tab">
            <input type="radio" name="modal-tab" id="mtab-preview" checked />
            <span>プレビュー</span>
          </label>
          <label class="modal__tab">
            <input type="radio" name="modal-tab" id="mtab-code" />
            <span>コード</span>
          </label>
          <label class="modal__tab">
            <input type="radio" name="modal-tab" id="mtab-desc" />
            <span>解説</span>
          </label>
        </div>

        <a class="btn btn--primary modal__open" href={page} target="_blank" rel="noopener">
          別のタブで開く
        </a>

        <div class="modal__body">
          <div
            class="modal__panel modal__panel--preview"
            style={`background-image: url(${page}/thumb.jpg)`}
          >
            <p class="modal__wait" aria-hidden="true">読み込んでいます…</p>
            <iframe
              class="modal__preview"
              src={page}
              loading="lazy"
              title={`${study.title}のプレビュー`}
              onload={ON_PREVIEW_LOAD}
            />
          </div>
          <div class="modal__panel modal__panel--code">
            <pre class="modal__code" tabindex={0} role="region" aria-label={`${study.title}のコード`}>
              <code>{source}</code>
            </pre>
          </div>
          <div class="modal__panel modal__panel--desc">
            <img src={`${page}/thumb.jpg`} alt={`${study.title}の最初の画面`} width="960" height="600" />
            <dl>
              <dt>業種</dt>
              <dd>{INDUSTRY_LABEL[study.industry]}</dd>
              <dt>作風</dt>
              <dd>{study.tone}</dd>
              <dt>ひとこと</dt>
              <dd>{study.summary}</dd>
            </dl>
          </div>
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: SHOW_MODAL }} />
    </>
  );
}
