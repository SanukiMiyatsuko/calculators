import { describe, expect, it } from "vitest";
import { ZERO, ONE, Psi, Add, type T } from "../src/notations/otherTwoVariablesPsi/models/Definition";
import { Parser } from "../src/notations/otherTwoVariablesPsi/models/Parse";
import { mBekPsi } from "../src/pages/otherTwoVariablesPsi/mBekPsi/Definition";

const nat = (n: number): T => (n === 0 ? ZERO : Add.of(Array(n).fill(ONE)));
const P = (s: string) => new Parser(s).parseTerm();

describe("M-ベクレミシェフψ（M=3）", () => {
  const h = new mBekPsi();
  const p0 = (x: T) => Psi.of(ZERO, x);
  const p1 = (x: T) => Psi.of(ONE, x);
  const s = p0(p0(p0(p1(p0(p1(p0(p1(ZERO))))))));

  it("繰り返す部分を i で切ってから取る（元記事の step）", () => {
    expect(h.fund(s, nat(1), 3).equal(P(
      "p_{0}(p_{0}(p_{0}(p_{p_{0}(0)}(p_{0}(p_{p_{0}(0)}(p_{0}(p_{0}(p_{p_{0}(0)}(p_{0}(p_{p_{0}(0)}(p_{0}(0))))))))))))"
    ))).toBe(true);
  });

  it("列が増え続け、元の項より小さい", () => {
    const seq = [0, 1, 2, 3, 4, 5, 6].map(n => h.fund(s, nat(n), 3));
    for (const x of seq) expect(x.lessThan(s)).toBe(true);
    for (let n = 1; n < seq.length; n++) expect(seq[n - 1].lessThan(seq[n])).toBe(true);
  });
});
