import { OMEGA, ONE, ZERO, type Psi, type T, type Zero } from "../../../notations/multiVariablesPsi/models/Definition";
import type { Hyoki } from "../../../notations/multiVariablesPsi/models/Intersection";

// 多変数亜関数。Subsp の Subsp/multi/new/defs.lean と同じ規則：
// 最も右の 0 でない引数 a_i が後続型で i > 0 なら Ω 型（[t] は t）、
// a_i が Ω 型なら、亞と違ってその Ω を外へは伝えず、その場で入れ子にして ω 型にする。
export class subspeciesMulti implements Hyoki {
  fund(s: T, t: T): T {
    if (s.isZero())
      return ZERO;
    else if (s.isPsi()) {
      const i_0 = s.findIdx(x => !x.equal(ZERO));
      if (i_0 === null)
        return ZERO;
      const domi_0 = this.dom(s.elem(i_0));
      if (domi_0.equal(ONE)) {
        if (i_0 > 0)
          return t;
        if (this.dom(t).equal(ONE)) {
          const alpha = s.replace(0, this.fund(s.elem(0), ZERO));
          return this.fund(s, this.fund(t, ZERO)).plus(alpha);
        }
        return ZERO;
      } else if (domi_0.equal(OMEGA)) {
        return s.replace(i_0, this.fund(s.elem(i_0), t));
      } else {
        if (!domi_0.isPsi())
          throw Error("なんでだよ");
        const j_0 = domi_0.findIdx(x => !x.equal(ZERO));
        if (j_0 === null || j_0 === 0)
          throw Error("なんでだよ");
        const Gamma = (() => {
          if (!this.dom(t).equal(ONE))
            return ZERO;
          const p = this.fund(s, this.fund(t, ZERO));
          if (!p.isPsi())
            throw Error("なんでだよ");
          return p.elem(i_0);
        })();
        const beta = domi_0
          .replace(j_0, this.fund(domi_0.elem(j_0), ZERO))
          .replace(j_0 - 1, Gamma);
        return s.replace(i_0, this.fund(s.elem(i_0), beta));
      }
    } else if (s.isAdd()) {
      return s.init.plus(this.fund(s.last, t));
    } else
      throw new Error("fund: 知らない型です");
  }

  dom(s: T): Zero | Psi {
    if (s.isZero())
      return ZERO;
    else if (s.isPsi()) {
      const i_0 = s.findIdx(x => !x.equal(ZERO));
      if (i_0 === null)
        return ONE;
      const domi_0 = this.dom(s.elem(i_0));
      if (domi_0.equal(ONE) && i_0 > 0)
        return s;
      return OMEGA;
    } else if (s.isAdd())
      return this.dom(s.last);
    else
      throw new Error("dom: 知らない型です");
  }
}
