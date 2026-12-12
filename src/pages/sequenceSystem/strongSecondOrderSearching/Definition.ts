import { Base, Nil } from "../../../notations/sequenceSystem/models/Definition";
import type { Hyoki, Result, Sequence } from "../../../notations/sequenceSystem/models/Intersection";

// 強2階探索数列（Kanrokoti/強2階探索表記）。
// 記事の定義に合わせて、内部では 1 始まりの添字で計算する。
export class strongSecondOrderSearching implements Hyoki {
  expand(s: Sequence, t: number): Result {
    return expand(s, t);
  }
}

// 左辞書式順序で a < b
function lessThan(a: readonly number[], b: readonly number[]): boolean {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++)
    if (a[i] !== b[i])
      return a[i] < b[i];
  return a.length < b.length;
}

function expand(s: Sequence, t: number): Result {
  if (s.isNil())
    return {
      badroot: null,
      badpart: null,
      result: Nil.of()
    };
  const arr = s.arr;
  const L = arr.length;
  const S = (k: number): number => arr[k - 1];
  // (S_k)_{k=from}^{L}
  const suffix = (from: number): number[] => arr.slice(from - 1);
  const last = S(L);
  const init = s.init;
  if (last <= 0)
    return {
      badroot: null,
      badpart: null,
      result: init
    };
  // ∀k < Length, S_Length ≤ S_k なら、末尾を 1 減らすだけ
  if (arr.slice(0, -1).every(x => last <= x))
    return {
      badroot: null,
      badpart: null,
      result: init.push(last - 1)
    };

  // 親探索
  const ps = (x: number): number => {
    for (let i = x - 1; i >= 1; i--)
      if (lessThan(suffix(i), suffix(x)))
        return i;
    return 1;
  };
  // 世代 gen(i) = ps^i(Length)
  const genMemo: number[] = [L];
  const gen = (i: number): number => {
    while (genMemo.length <= i)
      genMemo.push(ps(genMemo[genMemo.length - 1]));
    return genMemo[i];
  };
  // 親付き最大悪い部分添字
  const pmbpMemo = new Map<number, number>();
  const pmbp = (x: number): number => {
    if (L <= x)
      return L;
    const memo = pmbpMemo.get(x);
    if (memo !== undefined)
      return memo;
    const next = pmbp(x + 1);
    const value = S(x) < last && lessThan(suffix(next + 1), suffix(x + 1)) ? x : next;
    pmbpMemo.set(x, value);
    return value;
  };
  // 世代別 pmbp と世代別最大悪い部分
  const gbp = (i: number): number => pmbp(gen(i));
  const GBP = (i: number): number[] => suffix(gbp(i) + 1);
  const isBgr = (i: number): boolean => {
    if (!lessThan(GBP(i - 1), GBP(i)))
      return true;
    const g = gen(i);
    const end = gbp(i);
    for (let j = g + 1; j <= end; j++)
      if (S(j) <= S(g))
        return true;
    return false;
  };
  // 悪い世代根
  const bgr = (() => {
    for (let i = 2; i <= L; i++)
      if (isBgr(i))
        return i;
    return L;
  })();
  const goodEnd = gbp(bgr); // 良い部分は S_1 から S_goodEnd まで
  const G = arr.slice(0, goodEnd);
  const B = arr.slice(goodEnd, L - 1).concat([last - 1]);
  const result = G.concat(...Array.from({ length: t + 1 }, () => B));
  return {
    badroot: goodEnd - 1,
    badpart: Base.fromArray(B),
    result: Base.fromArray(result),
  };
}
