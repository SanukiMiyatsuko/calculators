import { OMEGA, ONE, ZERO, Psi, type T } from "../../../notations/twoVariablesPsi/models/Definition";
import type { Hyoki } from "../../../notations/twoVariablesPsi/models/Intersection";

// Kanrokoti氏「強2階探索表記」の強2階探索ψ関数。
// 記事の cof をこのサイトの dom として返す。
export class strongSecondOrderSearchingTwo implements Hyoki {
  private isZeroOrOne(s: T): boolean {
    return s.isZero() || s.equal(ONE);
  }

  private asPsi(s: T, name: string): Psi {
    if (!s.isPsi())
      throw new Error(`${name}がψの形になっていません`);
    return s;
  }

  // 切る部分
  cp(s: T): T {
    if (s.isZero())
      return ZERO;
    if (s.isAdd())
      return this.cp(s.last);
    if (s.isPsi()) {
      const cpb = this.cp(s.arg);
      if (cpb.isZero()) {
        const cpa = this.cp(s.sub);
        return this.isZeroOrOne(cpa) ? s : cpa;
      }
      return cpb;
    }
    throw new Error("cp: 知らない型です");
  }

  // 悪い部分
  bp(s: T): T {
    if (s.isZero())
      return ZERO;
    if (s.isAdd())
      return this.bp(s.last);
    if (s.isPsi()) {
      const b = s.arg;
      const bpb = this.bp(b);
      if (bpb.isZero()) {
        const bpa = this.bp(s.sub);
        return this.isZeroOrOne(bpa) ? s : bpa;
      }
      if (this.cp(b).lessThan(s))
        return bpb;
      const d = this.asPsi(bpb, "bp(b)").arg;
      return d.lessThan(b) ? s : bpb;
    }
    throw new Error("bp: 知らない型です");
  }

  // 直系判定
  dsc(s: T, t: Psi): T {
    if (s.isZero())
      return t;
    if (s.isAdd())
      return this.dsc(s.last, t);
    if (s.isPsi()) {
      const a = s.sub;
      const b = s.arg;
      if (t.sub.lessThan(a)) {
        const bpb = this.bp(b);
        if (this.bp(s).equal(bpb) && !bpb.isZero())
          return this.dsc(b, t);
        return t;
      }
      return OMEGA;
    }
    throw new Error("dsc: 知らない型です");
  }

  // 共終数
  dom(s: T): T {
    if (s.isZero())
      return ZERO;
    if (s.isAdd())
      return this.dom(s.last);
    if (s.isPsi()) {
      const b = s.arg;
      const cofb = this.dom(b);
      if (cofb.isZero()) {
        const cofa = this.dom(s.sub);
        return this.isZeroOrOne(cofa) ? s : cofa;
      }
      if (cofb.equal(ONE))
        return OMEGA;
      if (cofb.lessThan(s))
        return cofb;
      const d = this.asPsi(this.bp(s), "bp(s)").arg;
      const f = this.asPsi(this.bp(cofb), "bp(cof(b))").arg;
      if (f.lessThan(d)) {
        if (this.bp(s).equal(s))
          return s;
        return this.dsc(b, s);
      }
      return OMEGA;
    }
    throw new Error("cof: 知らない型です");
  }

  // t = $i (i ≥ 1) なら i、そうでなければ null
  private natural(t: T): number | null {
    if (t.isZero())
      return null;
    return t.toArray().every(x => x.equal(ONE)) ? t.toArray().length : null;
  }

  fund(s: T, t: T): T {
    if (s.isZero())
      return ZERO;
    if (s.isAdd())
      return s.init.plus(this.fund(s.last, t));
    if (!s.isPsi())
      throw new Error("fund: 知らない型です");

    const a = s.sub;
    const b = s.arg;
    const cofb = this.dom(b);
    if (cofb.isZero()) {
      if (this.isZeroOrOne(this.dom(a)))
        return t;
      return Psi.of(this.fund(a, t), b);
    }
    if (cofb.equal(ONE)) {
      const t0 = this.fund(t, ZERO);
      if (!t0.isZero() && t0.plus(ONE).equal(t))
        return this.fund(s, t0).plus(this.fund(s, ONE));
      return Psi.of(a, this.fund(b, ZERO));
    }
    if (cofb.lessThan(s) || this.dom(s).equal(s))
      return Psi.of(a, this.fund(b, t));

    const d = this.asPsi(this.bp(s), "bp(s)").arg;
    const f = this.asPsi(this.bp(cofb), "bp(cof(b))").arg;
    const cpb = this.asPsi(this.cp(b), "cp(b)");
    if (!cpb.arg.isZero())
      throw new Error("cp(b)がψ_g(0)の形になっていません");
    const g0 = this.fund(cpb.sub, ZERO);
    const h = f.lessThan(d) ? d : f;
    const i = this.natural(t);
    if (i === null)
      return Psi.of(a, this.fund(b, Psi.of(g0, ZERO)));
    let gamma = this.fund(h, Psi.of(g0, ZERO));
    for (let j = 2; j <= i; j++)
      gamma = this.fund(h, Psi.of(g0, gamma));
    return Psi.of(a, this.fund(b, Psi.of(g0, gamma)));
  }
}
