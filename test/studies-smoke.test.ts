import { describe, expect, test } from "bun:test";
import { app } from "../src/server.tsx";
import { STUDIES } from "../src/studies/manifest.ts";

// FR-006: 全スタディが配信できること (manifest 駆動スモーク)。
describe("studies smoke (all manifest ids serve)", () => {
  test("32 件以上ある", () => {
    expect(STUDIES.length).toBeGreaterThanOrEqual(32);
  });

  test.each(STUDIES.map((s) => [s.id] as const))(
    "GET /studies/%s -> 200 text/html",
    async (id) => {
      const res = await app.request(`/studies/${id}`);
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toContain("text/html");
    },
  );

  test("全 id が一意", () => {
    expect(new Set(STUDIES.map((s) => s.id)).size).toBe(STUDIES.length);
  });
});
