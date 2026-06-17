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
  return { items: slice, hasNext: start + size < items.length };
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

// Wave 5 で 8 業種 × 約 4 トーン = 30+ 件に拡張する。現状は基盤検証用のダミー。
export const STUDIES: Study[] = [
  {
    id: "apparel-minimal",
    title: "Apparel — Minimal",
    industry: "apparel",
    tone: "minimal",
    summary: "余白とモノクロームで構成したクワイエットラグジュアリーなアパレル LP。",
  },
  {
    id: "art-gallery-digital",
    title: "Art Gallery — Digital",
    industry: "art-gallery",
    tone: "digital",
    summary: "「コードが作品」をテーマにしたデジタルアートギャラリー。",
  },
  {
    id: "beauty-salon-wabi",
    title: "Beauty Salon — Wabi",
    industry: "beauty-salon",
    tone: "wabi",
    summary: "侘び寂びの余韻を効かせたビューティーサロン。",
  },
];
