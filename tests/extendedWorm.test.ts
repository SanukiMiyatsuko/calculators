import { describe, expect, it } from "vitest";
import { Parser } from "../src/notations/seqInSeq/models/Parse";
import { extendedWorm } from "../src/pages/extendedSequenceSystem/extendedWorm/Definition";
import { extendedSideWorm } from "../src/pages/extendedSequenceSystem/extendedSideWorm/Definition";

const P = (s: string) => new Parser(s).parse();
const cases = ["[2,1]", "[1,2,1,2]", "[[0,0],[0]]", "[2,2]", "[1,1,0,1,1]", "[w,1]", "[[0,0],0,[0]]", "[[1],[0,0]]"];

describe.each([
  ["拡張ワーム", new extendedWorm()],
  ["拡張横ワーム", new extendedSideWorm()],
])("%s", (_name, h) => {
  it.each(cases)("%s の展開が例外を出さず、元の列より小さい", c => {
    const s = P(c);
    const seq = [0, 1, 2].map(n => h.expand(s, n));
    for (const x of seq) expect(x.lessThan(s)).toBe(true);
  });
});
