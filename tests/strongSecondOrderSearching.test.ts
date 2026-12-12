import { describe, expect, it } from "vitest";
import { Base } from "../src/notations/sequenceSystem/models/Definition";
import { strongSecondOrderSearching } from "../src/pages/sequenceSystem/strongSecondOrderSearching/Definition";

const lt = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i];
  return a.length < b.length;
};
const h = new strongSecondOrderSearching();
const E = (s: number[], n: number) => h.expand(Base.fromArray(s), n);

describe("強2階探索数列", () => {
  it("記事の定義を手で追った例", () => {
    // (0,0,2): ps(3)=2, pmbp(2)=2, bgr=2 で G=(0,0), B=(1)
    expect(E([0, 0, 2], 0).result.arr).toEqual([0, 0, 1]);
    expect(E([0, 0, 2], 2).result.arr).toEqual([0, 0, 1, 1, 1]);
    expect(E([0, 0, 2], 0).badroot).toBe(1);
  });

  it("末尾が 0 なら取り除き、末尾がほかのどの項以下でもあれば 1 減らすだけ", () => {
    expect(E([0, 1, 0], 3).result.arr).toEqual([0, 1]);
    expect(E([2, 3, 1], 3).result.arr).toEqual([2, 3, 0]);
  });

  it("(0,0,n) から辿れる列で、展開が元の列より小さく、n について増える", { timeout: 120000 }, () => {
    const seen = new Set<string>();
    const q: number[][] = [[0, 0, 2], [0, 0, 3], [0, 0, 4], [0, 0, 5]];
    const bad: string[] = [];
    while (q.length && seen.size < 8000) {
      const s = q.shift()!;
      const k = s.join(",");
      if (seen.has(k) || s.length === 0 || s.length > 26) continue;
      seen.add(k);
      const rs = [0, 1, 2, 3].map(t => E(s, t).result.arr);
      rs.forEach((r, t) => { if (!lt(r, s)) bad.push(`${k}[${t}] = ${r.join(",")}`); });
      for (let t = 1; t < rs.length; t++)
        if (lt(rs[t], rs[t - 1])) bad.push(`${k} が減る`);
      for (const r of rs.slice(0, 3)) q.push(r);
    }
    expect(seen.size).toBe(8000);
    expect(bad.slice(0, 5)).toEqual([]);
  });
});
