import Page from "../../../notations/twoVariablesPsi/page/twoVariablesPsi";
import styles from "../../Inter.module.css";
import { strongSecondOrderSearchingTwo } from "./Definition";

const StrongSecondOrderSearchingTwo = () => {
  return (
    <>
      <main className={styles.main}>
        <h1 className={styles.subHead}>強2階探索ψ関数計算機</h1>
        <Page
          HEAD="ψ"
          hyoki={new strongSecondOrderSearchingTwo}
        />
      </main>
      <footer className={styles.footer}>
        <p>
          <a className={styles.a} href="https://googology.fandom.com/ja/wiki/%E3%83%A6%E3%83%BC%E3%82%B6%E3%83%BC%E3%83%96%E3%83%AD%E3%82%B0:Kanrokoti/%E5%BC%B72%E9%9A%8E%E6%8E%A2%E7%B4%A2%E8%A1%A8%E8%A8%98#%E5%BC%B72%E9%9A%8E%E6%8E%A2%E7%B4%A2%CF%88%E9%96%A2%E6%95%B0" target="_blank" rel="noreferrer">ユーザーブログ:Kanrokoti/強2階探索表記#強2階探索ψ関数 | 巨大数研究 Wiki | Fandom</a> (2026/12/12 閲覧)<br />
          このページは<a className={styles.a} href="https://creativecommons.org/licenses/by-sa/3.0/legalcode" target="_blank" rel="noreferrer">Creative Commons Attribution-ShareAlike 3.0 Unported License</a>の下に公開されます。
        </p>
      </footer>
    </>
  );
};

export default StrongSecondOrderSearchingTwo;
