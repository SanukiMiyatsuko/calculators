import { describe, expect, it } from "vitest";
import { Parser as TwoParser } from "../src/notations/twoVariablesPsi/models/Parse";
import { toKatex as twoToKatex } from "../src/notations/twoVariablesPsi/models/Characterization";
import { Parser as MultiParser } from "../src/notations/multiVariablesPsi/models/Parse";
import { Parser as SeqParser } from "../src/notations/seqInSeq/models/Parse";
import { arrToSeq, ZERO } from "../src/notations/seqInSeq/models/Definition";

describe("パーサー", () => {
  it("読み残しがあればエラーにする", () => {
    for (const s of ["w)abc", "1w", "w+1)", "p_{0}(0)p_{0}(0)"])
      expect(() => new TwoParser(s).parse(), s).toThrow(/余分な文字/);
    for (const s of ["p(0,1)x", "p(0,1))"])
      expect(() => new MultiParser(s).parse(), s).toThrow(/余分な文字/);
    for (const s of ["[0]]", "1w", "[0,0]x"])
      expect(() => new SeqParser(s).parse(), s).toThrow(/余分な文字/);
  });

  it("正しい入力はこれまでどおり読める", () => {
    expect(new TwoParser("p_{0}(p_{0}(0))+1").parse().toString()).toBe("p_{0}(p_{0}(0))+p_{0}(0)");
    expect(new TwoParser(" ψ_{0} ( w ) ").parse().toString()).toBe("p_{0}(p_{0}(p_{0}(0)))");
    expect(new MultiParser("p(0, 1)").parse().toString()).toBe("p(0,p())");
    expect(new SeqParser("[0, [1]]").parse().toString()).toBe(new SeqParser("[0,[1]]").parse().toString());
  });

  it("数字の間の空白はエラーにする（12 として読まない）", () => {
    expect(() => new TwoParser("1 2").parse()).toThrow(/数字の間に空白/);
    expect(() => new MultiParser("1 0").parse()).toThrow(/数字の間に空白/);
  });

  it("入力の終わりで頭の文字を読み進めない", () => {
    expect(() => new MultiParser("").parse()).toThrow();
  });
});

describe("入れ子数列", () => {
  const P = (s: string) => new SeqParser(s).parse();
  it("相手が自分の前半部分でも比較できる", () => {
    expect(P("2").lessThan(P("1"))).toBe(false);
    expect(P("1").lessThan(P("2"))).toBe(true);
    expect(P("[0,1]").lessThan(P("[0]"))).toBe(false);
    expect(P("[0]").lessThan(P("[0,1]"))).toBe(true);
    expect(P("[0,1]").lessThan(P("[0,1]"))).toBe(false);
  });
  it("findLast は元の添字を渡す", () => {
    const seq = arrToSeq([ZERO, P("1"), P("2")]);
    if (!seq.isCons()) throw new Error("Cons ではありません");
    const got: number[] = [];
    const found = seq.findLast((x, i) => { got.push(i); return x.equal(P("1")); });
    expect(got).toEqual([2, 1]);
    expect(found?.equal(P("1"))).toBe(true);
  });
});

describe("toKatex", () => {
  it("頭の文字を正規表現として扱わない", () => {
    expect(() => twoToKatex("+_0(0)", "+")).not.toThrow();
    expect(() => twoToKatex("(_0(0)", "(")).not.toThrow();
  });
  it("KaTeX の命令の中の文字を書き換えない", () => {
    expect(twoToKatex("ω+o_0(0)", "o")).toBe("\\omega+\\text{o}_0(0)");
    expect(twoToKatex("Γ+G_0(0)", "G")).toBe("\\Gamma+\\text{G}_0(0)");
  });
  it("頭が ψ のときはこれまでどおり \\psi", () => {
    expect(twoToKatex("ψ_0(ω)", "ψ")).toBe("\\psi_0(\\omega)");
  });
});
