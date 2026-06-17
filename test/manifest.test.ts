import { describe, expect, test } from "bun:test";
import {
  filterStudies,
  paginate,
  getStudyById,
  PAGE_SIZE,
  STUDIES,
  type Study,
} from "../src/studies/manifest.ts";

// テスト用の合成データ (本物の manifest 件数に依存しない)
function make(id: string, industry: Study["industry"], tone: string): Study {
  return { id, title: id, industry, tone, summary: id };
}

const sample: Study[] = [
  make("a-min", "apparel", "minimal"),
  make("a-str", "apparel", "street"),
  make("f-urb", "furniture", "urban"),
  make("g-dig", "art-gallery", "digital"),
];

describe("filterStudies", () => {
  test("空フィルタは全件を返す", () => {
    expect(filterStudies(sample, [], [])).toHaveLength(4);
  });

  test("業種で絞り込む (カテゴリ内 OR)", () => {
    const r = filterStudies(sample, ["apparel", "furniture"], []);
    expect(r.map((s) => s.id).sort()).toEqual(["a-min", "a-str", "f-urb"]);
  });

  test("トーンで絞り込む", () => {
    const r = filterStudies(sample, [], ["minimal"]);
    expect(r.map((s) => s.id)).toEqual(["a-min"]);
  });

  test("業種 AND トーン", () => {
    const r = filterStudies(sample, ["apparel"], ["street"]);
    expect(r.map((s) => s.id)).toEqual(["a-str"]);
  });

  test("合致なしは空", () => {
    expect(filterStudies(sample, ["beauty-salon"], [])).toHaveLength(0);
  });
});

describe("paginate", () => {
  const many: Study[] = Array.from({ length: 23 }, (_, i) =>
    make(`s-${i}`, "apparel", "minimal"),
  );

  test("page1 は PAGE_SIZE 件・hasNext=true", () => {
    const p = paginate(many, 1);
    expect(p.items).toHaveLength(PAGE_SIZE);
    expect(p.items[0]!.id).toBe("s-0");
    expect(p.hasNext).toBe(true);
  });

  test("中間 page も hasNext=true", () => {
    const p = paginate(many, 2);
    expect(p.items[0]!.id).toBe("s-10");
    expect(p.hasNext).toBe(true);
  });

  test("最終 page は端数・hasNext=false", () => {
    const p = paginate(many, 3);
    expect(p.items).toHaveLength(3);
    expect(p.hasNext).toBe(false);
  });

  test("範囲外 page は空・hasNext=false", () => {
    const p = paginate(many, 99);
    expect(p.items).toHaveLength(0);
    expect(p.hasNext).toBe(false);
  });

  test("総件数が PAGE_SIZE 以下なら hasNext=false", () => {
    expect(paginate(sample, 1).hasNext).toBe(false);
  });
});

describe("getStudyById", () => {
  test("既知 id を返す", () => {
    expect(getStudyById(STUDIES[0]!.id)?.id).toBe(STUDIES[0]!.id);
  });

  test("未知 id は undefined", () => {
    expect(getStudyById("does-not-exist")).toBeUndefined();
  });
});
