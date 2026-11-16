import Link from "next/link";
import InventoryTheme from "../../InventoryTheme";
import pageStyles from "../../page.module.css";
import styles from "./product.module.css";

export default function ProductNotFound() {
  return <InventoryTheme><div className={pageStyles.container}><div className={styles.message}><h1>This find is no longer here.</h1><p>The product may have been removed, or the link is incomplete.</p><Link href="/inventories">Back to the collection</Link></div></div></InventoryTheme>;
}
