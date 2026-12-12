export class ParseError extends Error {
  constructor(pos: number, input: string, message: string) {
    const start = Math.max(0, pos - 5);
    const end = Math.min(input.length, pos + 5);
    super(`${message} (pos=${pos}, context="${input.slice(start, end)}")`);
    this.name = "ParseError";
  }
}

const VALID_CHARS = /^[0-9+ωwΩWI{}(),_]$/;

export abstract class ParserInter<A> {
  protected readonly _str: string;
  protected _pos: number;
  constructor(str: string) {
    // 空白は読み飛ばすが、数字と数字の間の空白は「1 2」が 12 になってしまうのでエラーにする
    const spaced = /\d\s+\d/.exec(str);
    if (spaced)
      throw new ParseError(spaced.index + 2, str, `数字の間に空白があります`);
    this._str = str.replace(/\s/g, "");
    this._pos = 0;
  }

  /** 入力全体を読み、読み残しがあればエラーにする */
  parse(): A {
    const result = this.parseMain();
    if (this._pos < this._str.length)
      throw new ParseError(this._pos + 1, this._str, `余分な文字 '${this._str[this._pos]}' があります`);
    return result;
  }

  protected abstract parseMain(): A;

  protected consume(op: RegExp): boolean {
    const ch = this._str[this._pos];
    if (ch === undefined || !op.test(ch))
      return false;
    this._pos += 1;
    return true;
  }

  protected consumeStrHead(): boolean {
    const ch = this._str[this._pos];
    if (ch === undefined || VALID_CHARS.test(ch))
      return false;
    this._pos += 1;
    return true;
  }

  protected expect(op: RegExp) {
    const ch = this._str[this._pos];
    if (ch === undefined)
      throw new ParseError(this._pos + 1, this._str, `これ以上文字がありません`);
    if (!op.test(ch))
      throw new ParseError(this._pos + 1, this._str, `期待された文字 '${op}' が見つかりませんでした`);
    this._pos += 1;
  }

  protected expectStrHead() {
    const ch = this._str[this._pos];
    if (ch === undefined)
      throw new ParseError(this._pos + 1, this._str, `これ以上文字がありません`);
    if (VALID_CHARS.test(ch))
      throw new ParseError(this._pos + 1, this._str, `ラベルに適さない文字が見つかりました`);
    this._pos += 1;
  }

  protected parseNat(): A {
    let nat = 0;
    while (this._pos < this._str.length) {
      const ch = this._str[this._pos];
      if (!/^\d$/.test(ch))
        break;
      nat = nat * 10 + parseInt(ch);
      this._pos += 1;
    }
    return this.fromNat(nat);
  }

  protected abstract fromNat(nat: number): A;
}