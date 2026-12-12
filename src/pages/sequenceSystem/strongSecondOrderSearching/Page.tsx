import Page from "../../../notations/sequenceSystem/page/Sequence";
import styles from "../../Inter.module.css";
import { strongSecondOrderSearching } from "./Definition"

const StrongSecondOrderSearching = () => {
  return (
    <>
      <main className={styles.main}>
        <h1 className={styles.subHead}>強2階探索数列計算機</h1>
        <p className={styles.notRdm}>
          入力は引用元のブログ記事の形式に従ってください。<br />
        </p>
        <Page
          hyoki={new strongSecondOrderSearching}
        />
      </main>
      <footer className={styles.footer}>
        <p>
          <a className={styles.a} href="https://googology.fandom.com/ja/wiki/%E3%83%A6%E3%83%BC%E3%82%B6%E3%83%BC%E3%83%96%E3%83%AD%E3%82%B0:Kanrokoti/%E5%BC%B72%E9%9A%8E%E6%8E%A2%E7%B4%A2%E8%A1%A8%E8%A8%98#%E5%BC%B72%E9%9A%8E%E6%8E%A2%E7%B4%A2%E6%95%B0%E5%88%97" target="_blank" rel="noreferrer">ユーザーブログ:Kanrokoti/強2階探索表記#強2階探索数列 | 巨大数研究 Wiki | Fandom</a> (2026/12/12 閲覧)<br />
          このページは<a className={styles.a} href="https://creativecommons.org/licenses/by-sa/3.0/legalcode" target="_blank" rel="noreferrer">Creative Commons Attribution-ShareAlike 3.0 Unported License</a>の下に公開されます。
        </p>
      </footer>
    </>
  );
};

export default StrongSecondOrderSearching;
