"use client";

import Link from "next/link";
import InventoryTheme from "../../InventoryTheme";
import pageStyles from "../../page.module.css";
import styles from "./product.module.css";

export default function ProductError({ reset }: { reset: () => void }) {
  return <InventoryTheme><div className={pageStyles.container}><div className={styles.message}><h1>This find is temporarily unavailable.</h1><p>We couldn’t load the product. Please try again shortly.</p><button type="button" onClick={reset}>Try again</button><Link href="/inventories">Back to the collection</Link></div></div></InventoryTheme>;
}
