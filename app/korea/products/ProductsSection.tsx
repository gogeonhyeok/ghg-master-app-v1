import type { KoreanProductsResult } from "./types";
import styles from "./ProductsSection.module.css";

const won = new Intl.NumberFormat("en-SG", { style: "currency", currency: "KRW", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-SG", { dateStyle: "medium", timeZone: "UTC" });

export default function KoreanProductsSection({ result, title = "Korean products", refreshHref = "/inventories#korean-products" }: {
  result: KoreanProductsResult;
  title?: string;
  refreshHref?: string;
}) {
  return <section id="korean-products" className={styles.section} aria-labelledby="korean-products-title">
    <header className={styles.sectionHeading}>
      <div><h2 id="korean-products-title">{title}</h2><p>Food and drink announcements, with Korean originals and English translations.</p></div>
      <a className={styles.button} href={refreshHref}>Refresh</a>
    </header>
    {!result.ok ? <div className={styles.message} role="status">
      <h3>Couldn’t load products.</h3><p>{result.message}</p>
      <a className={styles.button} href={refreshHref}>Try again</a>
    </div> : result.products.length === 0 ? <div className={styles.message} role="status">
      <h3>No products yet.</h3><p>Product announcements will appear here when they are available.</p>
    </div> : <>
      <p className={styles.count}>{result.products.length} {result.products.length === 1 ? "product" : "products"} · Latest 100, ordered by newest crawl</p>
      <div className={styles.tableScroll} role="region" aria-label="Korean product listing" tabIndex={0}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>Korean products and their release details</caption>
          <thead><tr>
            <th scope="col">Product</th><th scope="col">Manufacturer</th><th scope="col">Description</th>
            <th scope="col">Release date</th><th scope="col">Price (KRW)</th><th scope="col">Source</th>
          </tr></thead>
          <tbody>{result.products.map(product => <tr key={product.id}>
            <th scope="row">
              <span lang="ko">{product.productName}</span>
              {product.productNameEN && <span className={styles.translation}>{product.productNameEN}</span>}
            </th>
            <td>
              <span lang="ko">{product.manufacturer || "Not listed"}</span>
              {product.manufacturerEN && <span className={styles.translation}>{product.manufacturerEN}</span>}
            </td>
            <td className={styles.description}>
              <p lang="ko">{product.description || "No description available."}</p>
              {product.descriptionEN && <p className={styles.translation}>{product.descriptionEN}</p>}
            </td>
            <td className={styles.nowrap}>{product.releaseDate
              ? <time dateTime={product.releaseDate}>{date.format(new Date(`${product.releaseDate}T00:00:00Z`))}</time>
              : "Not announced"}</td>
            <td className={styles.nowrap}>{product.priceKRW === null ? "Not listed" : won.format(product.priceKRW)}</td>
            <td>{product.sourceUrl ? <a className={styles.source} href={product.sourceUrl} target="_blank" rel="noopener noreferrer"
              aria-label={`Read the source for ${product.productNameEN || product.productName} (opens in a new tab)`}>Article ↗</a> : "—"}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </>}
  </section>;
}
