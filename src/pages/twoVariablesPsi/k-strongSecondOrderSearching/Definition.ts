import { OMEGA, ONE, ZERO, Psi, type T, Zero } from "../../../notations/twoVariablesPsi/models/Definition";
import type { Hyoki } from "../../../notations/twoVariablesPsi/models/Intersection";

// 記事の共終数 cof を dom として扱う。
export class strongSecondOrderSearchingTwo implements Hyoki {
  fund(s: T, t: T): T {
    if (s.isZero())
      return ZERO;
    else if (s.isPsi()) {
      const a = s.sub;
      const b = s.arg;
      const domb = this.dom(b);
      if (domb.isZero()) {
        const doma = this.dom(a);
        if (doma.isZero() || doma.equal(ONE))
          return t;
        else
          return Psi.of(this.fund(a, t), b);
      } else if (domb.equal(ONE)) {
        if (this.dom(t).equal(ONE))
          return this.fund(s, this.fund(t, ZERO)).plus(Psi.of(a, this.fund(b, ZERO)));
        else
          return ZERO;
      } else {
        if (domb.lessThan(s) || this.dom(s).equal(s))
          return Psi.of(a, this.fund(b, t));
        else {
          const d = asPsi(bp(s)).arg;
          const f = asPsi(bp(domb)).arg;
          const h = f.lessThan(d) ? d : f;
          const cpb = asPsi(cp(b));
          if (!cpb.arg.isZero())
            throw Error("cp(b)がψ_g(0)の形ではない");
          const g = this.fund(cpb.sub, ZERO);
          const gamma = this.gamma(h, g, t);
          return Psi.of(a, this.fund(b, Psi.of(g, gamma)));
        }
      }
    } else if (s.isAdd())
      return s.init.plus(this.fund(s.last, t));
    else
      throw new Error("fund: 知らない型です");
  }

  dom(s: T): Zero | Psi {
    if (s.isZero())
      return ZERO;
    else if (s.isPsi()) {
      const domb = this.dom(s.arg);
      if (domb.isZero()) {
        const doma = this.dom(s.sub);
        if (doma.isZero() || doma.equal(ONE))
          return s;
        else
          return doma;
      } else if (domb.equal(ONE))
        return OMEGA;
      else {
        if (domb.lessThan(s))
          return domb;
        else {
          const bps = asPsi(bp(s));
          const d = bps.arg;
          const f = asPsi(bp(domb)).arg;
          if (f.lessThan(d)) {
            if (bps.equal(s))
              return s;
            else
              return dsc(s.arg, s);
          } else
            return OMEGA;
        }
      }
    } else if (s.isAdd())
      return this.dom(s.last);
    else
      throw new Error("dom: 知らない型です");
  }

  // Γ_0 = 0, Γ_{t} = h[ψ_g(Γ_{t[0]})]（t が後続のとき）
  private gamma(h: T, g: T, t: T): T {
    if (this.dom(t).equal(ONE))
      return this.fund(h, Psi.of(g, this.gamma(h, g, this.fund(t, ZERO))));
    else
      return ZERO;
  }
}

function asPsi(s: T): Psi {
  if (!s.isPsi())
    throw Error("項の型がpsiではない");
  return s;
}

// 切る部分
function cp(s: T): T {
  if (s.isZero())
    return ZERO;
  else if (s.isPsi()) {
    const cpb = cp(s.arg);
    if (cpb.isZero()) {
      const cpa = cp(s.sub);
      if (cpa.isZero() || cpa.equal(ONE))
        return s;
      else
        return cpa;
    } else
      return cpb;
  } else if (s.isAdd())
    return cp(s.last);
  else
    throw new Error("cp: 知らない型です");
}

// 悪い部分
function bp(s: T): T {
  if (s.isZero())
    return ZERO;
  else if (s.isPsi()) {
    const b = s.arg;
    const bpb = bp(b);
    if (bpb.isZero()) {
      const bpa = bp(s.sub);
      if (bpa.isZero() || bpa.equal(ONE))
        return s;
      else
        return bpa;
    } else {
      if (cp(b).lessThan(s))
        return bpb;
      else if (asPsi(bpb).arg.lessThan(b))
        return s;
      else
        return bpb;
    }
  } else if (s.isAdd())
    return bp(s.last);
  else
    throw new Error("bp: 知らない型です");
}

// 直系判定
function dsc(s: T, t: Psi): Psi {
  if (s.isZero())
    return t;
  else if (s.isPsi()) {
    if (t.sub.lessThan(s.sub)) {
      const bpb = bp(s.arg);
      if (bp(s).equal(bpb) && !bpb.isZero())
        return dsc(s.arg, t);
      else
        return t;
    } else
      return OMEGA;
  } else if (s.isAdd())
    return dsc(s.last, t);
  else
    throw new Error("dsc: 知らない型です");
}
