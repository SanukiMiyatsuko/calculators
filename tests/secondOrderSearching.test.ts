import { describe, expect, it } from "vitest";
import { Base } from "../src/notations/sequenceSystem/models/Definition";
import { secondOrderSearching } from "../src/pages/sequenceSystem/secondOrderSearching/Definition";

const lt = (a: number[], b: number[]) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) return a[i] < b[i];
  return a.length < b.length;
};
const le = (a: number[], b: number[]) => !lt(b, a);

// 元記事の定義をそのまま（1 始まりの添字で）書いたもの。G⌢B を n+1 回つなげた列を返す。
function article(S: number[], n: number): number[] {
  const L = S.length;
  if (L === 0) return [];
  if (S[L - 1] === 0) return S.slice(0, -1);
  const suf = (k: number) => S.slice(k - 1);
  const sp = (x: number) => {
    let m = 1;
    for (let i = 1; i < x; i++) if (lt(suf(i), suf(x))) m = Math.max(m, i);
    return m;
  };
  const p = (i: number): number => (i === 0 ? L : sp(p(i - 1)));
  let pbp = L - 1;
  for (let i = 2; i < L - 1; i++) if (lt(suf(p(i) + 1), suf(p(i - 1) + 1))) { pbp = i; break; }
  let br = L;
  for (let i = p(pbp) + 1; i <= L; i++) if (le(suf(p(pbp - 1) + 1), suf(i + 1))) { br = i; break; }
  const G = S.slice(0, br), B = [...S.slice(br, L - 1), S[L - 1] - 1];
  let r = [...G];
  for (let k = 0; k <= n; k++) r = r.concat(B);
  return r;
}

const code = (s: number[], n: number) =>
  new secondOrderSearching().expand(Base.fromArray(s), n).result.arr;

describe("2階探索数列", () => {
  it("記事と食い違っていた例", () => {
    const s = [0, 0, 2, 2, 0, 1, 2, 2, 0, 0, 2, 2, 0, 1, 2, 2, 0, 0, 2, 2, 0, 1, 2, 1, 1, 0, 2, 2];
    for (let n = 0; n < 3; n++) expect(code(s, n)).toEqual(article(s, n));
  });

  it("(0,0,2) などから辿れる標準形で記事と一致する", { timeout: 120000 }, () => {
    const seen = new Set<string>();
    const q: number[][] = [[0, 0, 2], [0, 0, 3], [0, 0, 4]];
    const diff: string[] = [];
    while (q.length && seen.size < 6000) {
      const s = q.shift()!;
      const k = s.join(",");
      if (seen.has(k) || s.length === 0 || s.length > 28) continue;
      seen.add(k);
      for (let n = 0; n < 3; n++)
        if (code(s, n).join(",") !== article(s, n).join(",")) diff.push(`${k} [${n}]`);
      for (const m of [0, 1, 2]) q.push(article(s, m));
    }
    expect(diff.slice(0, 5)).toEqual([]);
  });
});
