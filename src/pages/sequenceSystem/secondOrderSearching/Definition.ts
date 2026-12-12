import { Nil } from "../../../notations/sequenceSystem/models/Definition";
import type { Hyoki, Result, Sequence } from "../../../notations/sequenceSystem/models/Intersection";

export class secondOrderSearching implements Hyoki {
  expand(s: Sequence, t: number): Result {
    return expand(s, t);
  }
}

function expand(s: Sequence, t: number): Result {
  if (s.isNil())
    return {
      badroot: null,
      badpart: null,
      result: Nil.of()
    };
  const init = s.init;
  const last = s.last;
  if (last <= 0)
    return {
      badroot: null,
      badpart: null,
      result: init
    };
  const sp = (x: number): number => {
    let i = x;
    while (i > -1) {
      if (s.slice(i).lex(s.slice(x)))
        break;
      i--;
    }
    return i;
  }
  const p = (x: number): number => {
    if (x <= 0)
      return s.lastIdx;
    return sp(p(x - 1));
  }
  // pbp は p(i) の値、prev はその一つ前の p(i-1) の値
  const [pbp, prev] = ((): [number, number] => {
    let i = 1;
    let pre = p(i - 1);
    let cur = p(i);
    while (cur > -1) {
      if (s.slice(cur + 1).lex(s.slice(pre + 1)))
        return [cur, pre];
      i++;
      pre = cur;
      cur = p(i);
    }
    return [cur, pre];
  })();
  // 元記事どおり、S[p(pbp-1)+1..] と比べる
  const br = (() => {
    let i = pbp + 1;
    while (i < s.lastIdx) {
      if (!s.slice(i + 1).lex(s.slice(prev + 1)))
        break;
      i++;
    }
    return i;
  })();
  const replaced = init.push(last - 1);
  const BP = replaced.slice(br + 1);
  return {
    badroot: br,
    badpart: BP,
    result: replaced.concat(BP.cycle(t)),
  };
}