// スタディの単一情報源。フィルタ・ページネーション・ルーティングはすべてここを参照する。

export const PAGE_SIZE = 10;

export type Industry =
  | "apparel"
  | "art-gallery"
  | "beauty-salon"
  | "fitness-gym"
  | "furniture"
  | "seaside-bookshop"
  | "stationery"
  | "vintage-sundries";

/** 画面に出す業種の名前。 */
export const INDUSTRY_LABEL: Record<Industry, string> = {
  apparel: "服",
  "art-gallery": "画廊",
  "beauty-salon": "美容室",
  "fitness-gym": "ジム",
  furniture: "家具",
  "seaside-bookshop": "海辺の本屋",
  stationery: "文房具",
  "vintage-sundries": "古道具",
};

export interface Study {
  /** url-safe で一意。例 "apparel-minimal" */
  id: string;
  title: string;
  industry: Industry;
  /** 例 "minimal" | "street" | "noir" | "wabi" */
  tone: string;
  summary: string;
}

export interface FilterQuery {
  /** 空 = 全業種 */
  industries: Industry[];
  /** 空 = 全トーン */
  tones: string[];
  /** 1 始まり */
  page: number;
}

export interface Page {
  /** 最大 PAGE_SIZE 件 */
  items: Study[];
  /** 続きがあるか (無限スクロールの sentinel を出すか) */
  hasNext: boolean;
  /** 条件に合う全件数 (ページをまたいだ数) */
  total: number;
}

/**
 * カテゴリ間は AND、カテゴリ内は OR。
 * industries が非空なら study.industry ∈ industries、tones が非空なら study.tone ∈ tones。
 * 各カテゴリが空ならその軸は無条件。
 */
export function filterStudies(
  studies: Study[],
  industries: Industry[],
  tones: string[],
): Study[] {
  return studies.filter((s) => {
    const industryOk = industries.length === 0 || industries.includes(s.industry);
    const toneOk = tones.length === 0 || tones.includes(s.tone);
    return industryOk && toneOk;
  });
}

/** 1 始まりの page を size 件ずつに区切る。範囲外は空配列・hasNext=false。 */
export function paginate(items: Study[], page: number, size: number = PAGE_SIZE): Page {
  const start = (Math.max(1, page) - 1) * size;
  const slice = items.slice(start, start + size);
  return { items: slice, hasNext: start + size < items.length, total: items.length };
}

export function getStudyById(id: string): Study | undefined {
  return STUDIES.find((s) => s.id === id);
}

/** フィルタ → ページネーションを一括で行う。 */
export function queryStudies(q: FilterQuery): Page {
  return paginate(filterStudies(STUDIES, q.industries, q.tones), q.page);
}

/** 取りうる全業種 (型の網羅順)。 */
export const ALL_INDUSTRIES: Industry[] = [
  "apparel",
  "art-gallery",
  "beauty-salon",
  "fitness-gym",
  "furniture",
  "seaside-bookshop",
  "stationery",
  "vintage-sundries",
];

/** 現在 STUDIES に存在する業種・トーンを重複なしで返す (フィルタバーの選択肢)。 */
export function facets(): { industries: Industry[]; tones: string[] } {
  const industries = ALL_INDUSTRIES.filter((ind) =>
    STUDIES.some((s) => s.industry === ind),
  );
  const tones = [...new Set(STUDIES.map((s) => s.tone))].sort();
  return { industries, tones };
}

/** URLSearchParams → FilterQuery。未知の業種は無視する。 */
export function parseQuery(params: URLSearchParams): FilterQuery {
  const industries = params
    .getAll("industry")
    .filter((v): v is Industry => (ALL_INDUSTRIES as string[]).includes(v));
  const tones = params.getAll("tone");
  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);
  return { industries, tones, page };
}

/** FilterQuery → クエリ文字列 (sentinel の hx-get に使う)。 */
export function serializeQuery(q: FilterQuery): string {
  const p = new URLSearchParams();
  for (const ind of q.industries) p.append("industry", ind);
  for (const tone of q.tones) p.append("tone", tone);
  p.set("page", String(q.page));
  return p.toString();
}

/** FilterQuery → 一覧の頁の URL。1 ページ目には page を付けない。 */
export function listUrl(q: FilterQuery): string {
  const p = new URLSearchParams(serializeQuery(q));
  if (q.page === 1) p.delete("page");
  return p.size ? `/?${p}` : "/";
}

// 全 32 スタディ (8 業種 × 4 トーン)。各 design-* スキルの index.html を src/studies/<id>/index.html に同梱。
export const STUDIES: Study[] = [
  { id: "apparel-minimal", title: "FORM", industry: "apparel", tone: "minimal", summary: "Quiet structure" },
  { id: "apparel-street", title: "ARCH", industry: "apparel", tone: "street", summary: "Wear What You Mean" },
  { id: "apparel-trend", title: "LUEUR", industry: "apparel", tone: "trend", summary: "Glow in your own light" },
  { id: "apparel-vintage", title: "FRAY", industry: "apparel", tone: "vintage", summary: "Worn with intention" },
  { id: "art-gallery-bluechip", title: "NORE", industry: "art-gallery", tone: "bluechip", summary: "Museum-grade contemporary art" },
  { id: "art-gallery-digital", title: "HEX", industry: "art-gallery", tone: "digital", summary: "Generative Art On-Chain" },
  { id: "art-gallery-emerging", title: "HALF", industry: "art-gallery", tone: "emerging", summary: "Works by people we know." },
  { id: "art-gallery-institutional", title: "MASS", industry: "art-gallery", tone: "institutional", summary: "Museum of Modern and Contemporary Art" },
  { id: "beauty-salon-ivoire", title: "MAISON IVOIRE", industry: "beauty-salon", tone: "ivoire", summary: "銀座 / 白の彩度を編むメゾン" },
  { id: "beauty-salon-noir", title: "MAISON D’OMBRE", industry: "beauty-salon", tone: "noir", summary: "夜のメゾン" },
  { id: "beauty-salon-rouge", title: "MAISON ROUGE", industry: "beauty-salon", tone: "rouge", summary: "L'art de se préparer." },
  { id: "beauty-salon-wabi", title: "椿 TSUBAKI", industry: "beauty-salon", tone: "wabi", summary: "整いの儀 / 頭浴 / 髪 / 着付け / 結い" },
  { id: "fitness-gym-reshape", title: "FORGE STUDIO", industry: "fitness-gym", tone: "reshape", summary: "静かに、確実に、鍛え直す。" },
  { id: "fitness-gym-salon", title: "MIDNIGHT CLUB", industry: "fitness-gym", tone: "salon", summary: "Where the city slows down." },
  { id: "fitness-gym-studio", title: "ATELIER FIT", industry: "fitness-gym", tone: "studio", summary: "Work. Train. Repeat. / コワーキングに、ジムが内蔵されている。" },
  { id: "fitness-gym-totonoi", title: "蒼 AOI WELLNESS HOUSE", industry: "fitness-gym", tone: "totonoi", summary: "整えるジム / サウナ / ピラティス / 瞑想" },
  { id: "furniture-artisan", title: "BURL", industry: "furniture", tone: "artisan", summary: "Workshop Catalogue" },
  { id: "furniture-luxury", title: "VELA", industry: "furniture", tone: "luxury", summary: "Chapters in Furniture" },
  { id: "furniture-nordic", title: "HVILE", industry: "furniture", tone: "nordic", summary: "The Art of Being Home" },
  { id: "furniture-urban", title: "BLOC", industry: "furniture", tone: "urban", summary: "Furniture for Dense Living" },
  { id: "seaside-bookshop-fuyunagi", title: "冬凪書房", industry: "seaside-bookshop", tone: "fuyunagi", summary: "日本海側の冬に読む本屋" },
  { id: "seaside-bookshop-minato", title: "港綴じ", industry: "seaside-bookshop", tone: "minato", summary: "瀬戸内の小さな港の本屋" },
  { id: "seaside-bookshop-sangosho", title: "珊瑚礁の頁", industry: "seaside-bookshop", tone: "sangosho", summary: "南の島の小さな本屋" },
  { id: "seaside-bookshop-shiosai", title: "汐彩文庫", industry: "seaside-bookshop", tone: "shiosai", summary: "湘南の朝に開く本屋" },
  { id: "stationery-blueprint", title: "0.3mm", industry: "stationery", tone: "blueprint", summary: "DRAFT.SUPPLY / 製図 / 専門学生のための文房具" },
  { id: "stationery-character", title: "POCO POCO", industry: "stationery", tone: "character", summary: "かわいい文房具のお店" },
  { id: "stationery-mono", title: "BLANK STORE", industry: "stationery", tone: "mono", summary: "余白と道具" },
  { id: "stationery-notebook", title: "1ページ目", industry: "stationery", tone: "notebook", summary: "IPPAGE / 筆記用具の専門店" },
  { id: "vintage-sundries-kottou", title: "古美術 一徳", industry: "vintage-sundries", tone: "kottou", summary: "IKKOKU / 江戸期の和骨董 / 染付 / 軸物" },
  { id: "vintage-sundries-mingei", title: "土と糸", industry: "vintage-sundries", tone: "mingei", summary: "TSUCHI to ITO / 民藝の古道具と仕事" },
  { id: "vintage-sundries-showa-retro", title: "喫茶 三日月", industry: "vintage-sundries", tone: "showa-retro", summary: "KISSA MIKAZUKI / 昭和レトロの古道具と古レコード" },
  { id: "vintage-sundries-zakka", title: "日々雑貨 hibi-zakka", industry: "vintage-sundries", tone: "zakka", summary: "古道具と手しごとの雑貨店" },
];
