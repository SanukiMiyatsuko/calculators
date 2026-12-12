// Subsp リポジトリ（Lean）の Subsp/multi/{emp,new,old,kuma}/defs.lean を TypeScript に移したもの。
// calculators の多変数ψの実装を照らし合わせるためだけに使う。
// 項は Lean と同じく P(vs, add)：vs[i] が i 番目の変数（0 が最も右の変数）、add は後ろに足される項。
import { Psi, ZERO, type T } from "../src/notations/multiVariablesPsi/models/Definition";

export type S = null | { vs: S[]; add: S };
export const Z: S = null;

const eqS = (a: S, b: S): boolean => {
  if (a === null || b === null) return a === b;
  return a.vs.length === b.vs.length && a.vs.every((x, i) => eqS(x, b.vs[i])) && eqS(a.add, b.add);
};
const get0 = (v: S[], i: number): S => (i < v.length ? v[i] : Z);
const set = (v: S[], i: number, a: S): S[] => v.map((x, j) => (j === i ? a : x));
const fnz = (v: S[]): number | null => {
  const i = v.findIndex(x => x !== null);
  return i === -1 ? null : i;
};
const trim = (v: S[]): S[] => {
  const arr = v.slice();
  while (arr.length > 0 && arr[arr.length - 1] === null) arr.pop();
  return arr;
};
export const compareS = (a: S, b: S): number => {
  if (a === null) return b === null ? 0 : -1;
  if (b === null) return 1;
  const c = compareV(a.vs, b.vs);
  return c !== 0 ? c : compareS(a.add, b.add);
};
const compareV = (a: S[], b: S[]): number => {
  const ta = trim(a), tb = trim(b);
  if (ta.length !== tb.length) return ta.length < tb.length ? -1 : 1;
  for (let i = ta.length - 1; i >= 0; i--) {
    const c = compareS(ta[i], tb[i]);
    if (c !== 0) return c;
  }
  return 0;
};
const normS = (s: S): S => (s === null ? null : { vs: normV(s.vs), add: normS(s.add) });
const normV = (v: S[]): S[] => trim(v.map(normS));
const oplus = (a: S, t: S): S => (a === null ? t : { vs: a.vs, add: oplus(a.add, t) });
const mul = (s: S, t: S): S => (t === null ? Z : oplus(s, mul(s, t.add)));
const iter = (F: (x: S) => S, t: S): S => (t === null ? Z : F(iter(F, t.add)));
export const ofNat = (n: number): S => (n === 0 ? Z : { vs: [], add: ofNat(n - 1) });

export type Dom =
  | { k: "zero" }
  | { k: "one" }
  | { k: "omega" }
  | { k: "Omega"; i?: number; l?: S[] };

export type Variant = "emp" | "new" | "old" | "kuma";

export function dom(v: Variant, s: S): Dom {
  if (s === null) return { k: "zero" };
  if (s.add !== null) return dom(v, s.add);
  const i = fnz(s.vs);
  if (i === null) return { k: "one" };
  if (v === "emp") return { k: "omega" };
  const d = dom(v, get0(s.vs, i));
  if (d.k === "one") {
    if (i === 0) return { k: "omega" };
    if (v === "new") return { k: "Omega" };
    if (v === "old") return { k: "Omega", i };
    return { k: "Omega", l: normV(s.vs) };
  }
  if (d.k === "Omega") {
    if (v === "old") return d.i! <= i ? d : { k: "omega" };
    if (v === "kuma") return compareV(s.vs, d.l!) < 0 ? { k: "omega" } : d;
  }
  return { k: "omega" };
}

export function fund(v: Variant, s: S, t: S): S {
  if (s === null) return Z;
  if (s.add !== null) return { vs: s.vs, add: fund(v, s.add, t) };
  const li = s.vs;
  const i = fnz(li);
  if (i === null) return Z;
  const a = get0(li, i);
  const d = dom(v, a);
  if (d.k === "one") {
    const updated = set(li, i, fund(v, a, Z));
    if (i === 0) return mul({ vs: updated, add: Z }, t);
    if (v === "emp") return iter(x => ({ vs: set(updated, i - 1, x), add: Z }), t);
    return { vs: set(updated, i - 1, t), add: Z };
  }
  if (d.k === "Omega") {
    const diag =
      v === "new" ||
      (v === "old" && i < d.i!) ||
      (v === "kuma" && compareV(li, d.l!) < 0);
    if (diag) {
      const F = (x: S) => fund(v, a, x);
      return { vs: set(li, i, fund(v, a, iter(F, t))), add: Z };
    }
  }
  return { vs: set(li, i, fund(v, a, t)), add: Z };
}

export const eq = eqS;

// calculators の項との変換
export function fromT(t: T): S {
  if (t.isZero()) return Z;
  const psis = t.toArray();
  let res: S = Z;
  for (let k = psis.length - 1; k >= 0; k--) res = { vs: psis[k].args.map(fromT), add: res };
  return res;
}
export function toT(s: S): T {
  if (s === null) return ZERO;
  return Psi.of(s.vs.map(toT)).plus(toT(s.add));
}
