import { describe, expect, it } from "vitest";
import { OMEGA, ONE, Psi, ZERO, type T } from "../src/notations/twoVariablesPsi/models/Definition";
import { strongSecondOrderSearchingTwo } from "../src/pages/twoVariablesPsi/k-strongSecondOrderSearching/Definition";

const h = new strongSecondOrderSearchingTwo();
const nat = (n: number): T => {
  let r: T = ZERO;
  for (let i = 0; i < n; i++) r = r.plus(ONE);
  return r;
};
const p = (a: T, b: T) => Psi.of(a, b);
const lam = (n: number): Psi => n === 0 ? ONE : p(lam(n - 1), ZERO);
const OM1 = p(ONE, ZERO); // ψ_1(0)

describe("強2階探索ψ関数", () => {
  it("記事の定義を手で追った例", () => {
    // ψ_0(1+1)[$2] = s[$1]+s[$1] = ψ_0(1)+ψ_0(1)、[$1] と [0] は ψ_0(1)
    const s = p(ZERO, nat(2));
    expect(h.fund(s, nat(2)).equal(OMEGA.plus(OMEGA))).toBe(true);
    expect(h.fund(s, ONE).equal(OMEGA)).toBe(true);
    expect(h.fund(s, ZERO).equal(OMEGA)).toBe(true);
    expect(h.dom(s).equal(OMEGA)).toBe(true);
    // ψ_{ψ_1(0)}(0)[t] = ψ_t(0)
    const u = p(OM1, ZERO);
    expect(h.fund(u, nat(2)).equal(p(nat(2), ZERO))).toBe(true);
    expect(h.dom(u).equal(OM1)).toBe(true);
    // ψ_0(ψ_0(ψ_1(0)))[$2] = ψ_0(ψ_0(ψ_0(ψ_0(1))))
    const v = p(ZERO, p(ZERO, OM1));
    expect(h.fund(v, nat(2)).equal(p(ZERO, p(ZERO, p(ZERO, OMEGA))))).toBe(true);
    // 足し算は最後の項だけ展開する
    expect(h.fund(OMEGA.plus(s), ONE).equal(OMEGA.plus(OMEGA))).toBe(true);
  });

  it("標準形の起点から辿れる項で、展開がもとの項より小さく n について増える", { timeout: 120000 }, () => {
    const seen = new Set<string>();
    const q: T[] = [0, 1, 2, 3].map(n => p(ZERO, p(ZERO, lam(n))));
    const bad: string[] = [];
    let gammaCase = 0;
    while (q.length && seen.size < 5000) {
      const s = q.length % 2 ? q.pop()! : q.shift()!;
      const k = s.toString();
      if (seen.has(k) || k.length > 400) continue;
      seen.add(k);
      const c = h.dom(s);
      const rs = [0, 1, 2, 3].map(n => h.fund(s, nat(n)));
      if (c.equal(ONE)) {
        if (!rs[0].lessThan(s)) bad.push(`後者 ${k}`);
      } else if (!c.isZero()) {
        if (!c.equal(OMEGA)) bad.push(`共終数が ω でない ${k}`);
        rs.forEach((r, n) => { if (!r.lessThan(s)) bad.push(`${k}[${n}] が小さくない`); });
        for (let n = 2; n < 4; n++)
          if (!rs[n - 1].lessThan(rs[n])) bad.push(`${k}[${n}] が増えない`);
        if (rs[1].lessThan(rs[0])) bad.push(`${k}[1] が減る`);
      }
      const last = s.isZero() ? null : s.toArray()[s.toArray().length - 1];
      if (last) {
        const cb = h.dom(last.arg);
        if (!cb.isZero() && !cb.equal(ONE) && !cb.lessThan(last) && !h.dom(last).equal(last)) gammaCase++;
      }
      for (const r of rs.slice(0, 3)) q.push(r);
    }
    expect(seen.size).toBe(5000);
    expect(gammaCase).toBeGreaterThan(0);
    expect(bad.slice(0, 5)).toEqual([]);
  });
});
