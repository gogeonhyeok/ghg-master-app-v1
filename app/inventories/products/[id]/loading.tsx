import InventoryTheme from "../../InventoryTheme";
import pageStyles from "../../page.module.css";
import styles from "./product.module.css";

export default function ProductLoading() {
  return <InventoryTheme><div className={pageStyles.container}><p className={styles.eyebrow} role="status">Loading your northern find…</p><div className={styles.detailGrid} aria-hidden="true"><div className={styles.photo} /><div><div className={styles.skeleton} /><div className={styles.skeleton} /><div className={styles.skeleton} /></div></div></div></InventoryTheme>;
}
