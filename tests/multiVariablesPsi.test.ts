import { describe, expect, it } from "vitest";
import { Parser } from "../src/notations/multiVariablesPsi/models/Parse";
import { OMEGA, ONE, ZERO, type T } from "../src/notations/multiVariablesPsi/models/Definition";
import type { Hyoki } from "../src/notations/multiVariablesPsi/models/Intersection";
import { zeroMulti } from "../src/pages/multiVariablesPsi/a-zero/Definition";
import { subspeciesMulti } from "../src/pages/multiVariablesPsi/b-subspecies/Definition";
import { oldSubspeciesMulti } from "../src/pages/multiVariablesPsi/c-oldSubspecies/Definition";
import { buchholzMulti } from "../src/pages/multiVariablesPsi/d-buchholz/Definition";
import { dom as refDom, fund as refFund, fromT, toT, ofNat, compareS, type S, type Variant } from "./subspReference";

const P = (s: string) => new Parser(s).parseTerm();
const nat = (n: number): T => (n === 0 ? ZERO : P(String(n)));

const cases: [string, Variant, Hyoki][] = [
  ["〇", "emp", new zeroMulti()],
  ["亜", "new", new subspeciesMulti()],
  ["亞", "old", new oldSubspeciesMulti()],
  ["ブーフホルツ（くまくま）", "kuma", new buchholzMulti()],
];

const STARTS = [
  "p(p(1,0,0))", "p(p(p(1,0),0))", "p(p(1,0,0,0))", "p(p(p(1,0,0),0,0))",
  "p(p(p(1,0),0,0))", "p(p(0,p(1,0,0),0))", "p(p(1,0),p(1,0))", "p(p(p(2,0,0),0))",
];

// 再現できるように固定の乱数を使う
const makeRnd = (seed: number) => (n: number) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed % n;
};

describe.each(cases)("多変数%s が Subsp の定義と一致する", (_name, variant, h) => {
  it("dom の種類と、dom が ω の項の基本列", { timeout: 120000 }, () => {
    const rnd = makeRnd(20261212);
    const fails: string[] = [];
    let checked = 0;
    for (const st of STARTS) for (let run = 0; run < 12; run++) {
      let s: S = fromT(P(st));
      for (let step = 0; step < 50 && s !== null; step++) {
        const t = toT(s);
        const rd = refDom(variant, s);
        const cd = h.dom(t);
        const kind = cd.isZero() ? "zero" : cd.equal(ONE) ? "one" : cd.equal(OMEGA) ? "omega" : "Omega";
        if (kind !== rd.k) { fails.push(`dom ${t}: ${kind} / Subsp ${rd.k}`); break; }
        let next: S;
        if (rd.k === "one") {
          next = refFund(variant, s, null);
          if (compareS(fromT(h.fund(t, ZERO)), next) !== 0) fails.push(`${t}[0]`);
        } else if (rd.k === "omega") {
          for (let n = 0; n < 3; n++) {
            checked++;
            const c = fromT(h.fund(t, nat(n)));
            const r = refFund(variant, s, ofNat(n));
            if (compareS(c, r) !== 0) fails.push(`${t}[${n}] = ${toT(c)} / Subsp ${toT(r)}`);
          }
          next = refFund(variant, s, ofNat(rnd(3)));
        } else {
          next = refFund(variant, s, [null, ofNat(1), ofNat(2)][rnd(3)]);
        }
        if (compareS(next, s) >= 0) { fails.push(`減少しない ${t}`); break; }
        s = next;
      }
    }
    expect(checked).toBeGreaterThan(500);
    expect([...new Set(fails)].slice(0, 5)).toEqual([]);
  });
});

describe("多変数ψの個別の例", () => {
  const sub = new subspeciesMulti();
  it("亜(1,0) は Ω 型で、[t] は t", () => {
    const s = P("p(1,0)");
    expect(sub.dom(s).equal(s)).toBe(true);
    expect(sub.fund(s, P("p(0,1)")).equal(P("p(0,1)"))).toBe(true);
  });
  it("亜(亜(1,0)) は ω 型で、亜(亜(0,亜(…))) と入れ子になる", () => {
    const s = P("p(p(1,0))");
    expect(sub.dom(s).equal(OMEGA)).toBe(true);
    expect(sub.fund(s, ZERO).equal(P("p(p(0,0))"))).toBe(true);
    expect(sub.fund(s, P("1")).equal(P("p(p(0,p(0,0)))"))).toBe(true);
    expect(sub.fund(s, P("2")).equal(P("p(p(0,p(0,p(0,0))))"))).toBe(true);
  });
  it("足し算の項で前の部分が二重にならない", () => {
    const s = P("p(0,1)+p(p(1,0))");
    expect(sub.fund(s, P("1")).equal(P("p(0,1)+p(p(0,p(0,0)))"))).toBe(true);
  });
  it("亞とブーフホルツは t=0 でも Ω 型の項に 0 を入れて潰す", () => {
    const s = P("p(p(1,0))");
    expect(new oldSubspeciesMulti().fund(s, ZERO).equal(P("p(p(0,0))"))).toBe(true);
    expect(new buchholzMulti().fund(s, ZERO).equal(P("p(p(0,0))"))).toBe(true);
  });
});
