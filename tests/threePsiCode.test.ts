import { describe, expect, it } from "vitest";
import { Parser } from "../src/notations/psiCode/models/Parse";
import { ZERO, type T } from "../src/notations/psiCode/models/Definition";
import { threePsiCode } from "../src/pages/psiCode/threePsiCode/Definition";

const P = (s: string) => new Parser(s).parseTerm();
const nat = (n: number): T => (n === 0 ? ZERO : P(String(n)));

describe("3-ψコード", () => {
  const h = new threePsiCode();
  const code = "FRM"; // 画面で "MRF" と入れたときに内部で使う並び
  const M = "p(1,0,0)";

  it("dom(b_j) = sm(G) の分岐で b_j[BP(Γ, sm(G))] になり、列が元の項に届く", () => {
    const s = P(`p(0,0,p(0,${M}+${M},0))`);
    // 元記事の定義での s[0]
    const article0 = P(`p(0,0,p(0,${M}+p(0,${M},0),0))`);
    expect(article0.lessThan(s)).toBe(true);
    const seq = [0, 1, 2, 3].map(n => h.fund(s, nat(n), code));
    for (const x of seq) expect(x.lessThan(s)).toBe(true);
    for (let n = 1; n < seq.length; n++) expect(seq[n - 1].lessThan(seq[n])).toBe(true);
    // 直す前は s[0..4] がすべて article0 より小さく、s に届かなかった
    expect(article0.lessThan(seq[3]) || article0.equal(seq[3])).toBe(true);
  });
});
