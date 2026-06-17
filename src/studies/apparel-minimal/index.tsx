import { raw } from "hono/html";

// design-apparel-minimal (FORM) を審美ソースにした自己完結スタディ。
// 架空ブランド「FORM」— quiet luxury / 建築事務所ポートフォリオ的な静けさ。
const REVEAL_JS = `
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.1,rootMargin:'0px 0px -40px'});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
`;

export default function ApparelMinimal() {
  return (
    <>
      <nav>
        <a class="logo" href="#">FORM</a>
        <div class="nav-links">
          <a href="#collection">Collection</a>
          <a href="#philosophy">Philosophy</a>
          <a href="#materials">Materials</a>
          <a href="#">Cart 0</a>
        </div>
      </nav>
      <main>
        <section class="hero">
          <div>
            <p class="label">Quiet Luxury / SS 2026</p>
            <h1>FORM</h1>
          </div>
          <div class="measure-strip" aria-hidden="true">
            <span>shoulder 48</span>
            <span>hem 62</span>
            <span>wool 92</span>
          </div>
          <div class="hero-row">
            <p>Clothing reduced to line, fabric, proportion.</p>
            <p>
              <span class="np">余白、輪郭、素材だけで</span>
              <span class="np">成立する服。</span>
              <span class="np">装飾を足さず、</span>
              <span class="np">必要な構造だけを残す。</span>
            </p>
          </div>
        </section>

        <section class="section" id="collection">
          <p class="label">Collection</p>
          <div class="collection-grid reveal">
            <article class="product">
              <div class="product-img">
                <img src="https://picsum.photos/seed/form1/640/853" alt="Structured shirt" />
              </div>
              <div class="product-info">
                <span>Structured Shirt</span>
                <span class="price">¥18,000</span>
              </div>
            </article>
            <article class="product">
              <div class="product-img">
                <img src="https://picsum.photos/seed/form2/640/853" alt="Wool straight trouser" />
              </div>
              <div class="product-info">
                <span>Wool Straight Trouser</span>
                <span class="price">¥24,000</span>
              </div>
            </article>
            <article class="product">
              <div class="product-img">
                <img src="https://picsum.photos/seed/form3/640/853" alt="Cotton shell coat" />
              </div>
              <div class="product-info">
                <span>Cotton Shell Coat</span>
                <span class="price">¥42,000</span>
              </div>
            </article>
            <article class="product">
              <div class="product-img">
                <img src="https://picsum.photos/seed/form4/640/853" alt="Fine knit top" />
              </div>
              <div class="product-info">
                <span>Fine Knit Top</span>
                <span class="price">¥16,000</span>
              </div>
            </article>
          </div>
        </section>

        <section class="section philosophy" id="philosophy">
          <div>
            <p class="label">Philosophy</p>
            <h2>
              LESS,
              <br />
              TRUE.
            </h2>
          </div>
          <p>余分な装飾を削り、身体と空間の間に残る線だけを見る。FORMは、長く着るための静かな構造です。</p>
        </section>

        <section class="section" id="materials">
          <p class="label">Materials</p>
          <h2>
            FABRIC
            <br />
            INDEX
          </h2>
          <dl class="materials-grid reveal">
            <div class="material">
              <dt>Organic Cotton</dt>
              <dd>Wakayama, Japan</dd>
              <dd>Dense, dry touch, washable.</dd>
            </div>
            <div class="material">
              <dt>Fine Wool</dt>
              <dd>Ichinomiya, Japan</dd>
              <dd>Soft drape, natural temperature control.</dd>
            </div>
            <div class="material">
              <dt>Linen Blend</dt>
              <dd>Shiga, Japan</dd>
              <dd>Structured surface, low sheen.</dd>
            </div>
          </dl>
        </section>

        <section class="section feature">
          <div class="feature-img reveal">
            <img src="https://picsum.photos/seed/form-feature/1200/750" alt="FORM feature product" />
          </div>
          <div class="feature-copy">
            <p class="label">Focus</p>
            <h2>
              SHELL
              <br />
              COAT
            </h2>
            <p>一枚の布を建築的に扱う。肩線を抑え、前立てを細く、ポケットを線の中へ収めた全天候型コート。</p>
          </div>
        </section>
      </main>
      <footer>
        <span>© 2026 FORM</span>
        <span>Design Study — design-apparel-minimal / 架空ブランド</span>
      </footer>
      {raw(`<script>${REVEAL_JS}</script>`)}
    </>
  );
}
