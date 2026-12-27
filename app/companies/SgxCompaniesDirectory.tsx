import Link from "next/link";
import DirectoryPagination from "../_components/DirectoryPagination";
import { maxPage } from "../_lib/singapore-directory";
import { sgxCompaniesUrl, type SgxCompaniesPage } from "./sgx";
import styles from "../_components/singapore-directory.module.css";

const count = new Intl.NumberFormat("en-SG");
const timestamp = new Intl.DateTimeFormat("en-SG", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Singapore",
});

export default function SgxCompaniesDirectory({ data, page, size }: { data: SgxCompaniesPage | null; page: number; size: number }) {
  const href = sgxCompaniesUrl(page, size);
  return (
    <section className={styles.directory} aria-labelledby="sgx-directory-heading">
      <header className={styles.toolbar}>
        <div><p className={styles.eyebrow}>SGX / EQUITIES &amp; REITS</p><h2 id="sgx-directory-heading">SGX-listed companies</h2>
          <p className={styles.description}>{data ? `${count.format(data.total)} listings · Ordered by symbol` : "Company names, stock symbols and market capitalization"}</p></div>
        <a className={styles.button} href={href}>Refresh ↻</a>
      </header>
      <div className={styles.controls}>
        <p>Stocks and REITs classified by Moomoo. Multiple listings may share an issuer.</p>
        <form action="/companies" method="get" className={styles.pageSize}>
          <input type="hidden" name="source" value="sgx" /><input type="hidden" name="page" value="1" />
          <label htmlFor="sgx-size">Per page</label><input id="sgx-size" name="size" type="number" min="1" max="100" step="1" required defaultValue={size} key={size} />
          <button type="submit">Apply</button>
        </form>
      </div>
      {!data ? <section className={styles.state} role="status"><h3>SGX company data is temporarily unavailable.</h3><p>The listings could not be loaded. Please try again in a moment.</p><a className={styles.button} href={href}>Try again</a></section> : <>
        <p className={styles.coverage}>Market cap is shown as supplied by Moomoo; currency is not specified. M = million, B = billion. Retrieved <time dateTime={data.source.retrievedAt}>{timestamp.format(new Date(data.source.retrievedAt))} SGT</time>.</p>
        {data.companies.length ? <div className={styles.tableScroll} role="region" aria-label="SGX company listings" tabIndex={0}>
          <table className={styles.table}>
            <caption>SGX-listed stocks and REITs, ordered by symbol</caption>
            <thead><tr><th scope="col">Company</th><th scope="col">Symbol</th><th scope="col">Exchange</th><th scope="col">Type</th><th scope="col">Market cap</th></tr></thead>
            <tbody>{data.companies.map((company) => <tr key={company.symbol}>
              <th scope="row"><strong><a href={company.url} target="_blank" rel="noopener noreferrer">{company.name} ↗</a></strong><small>View on Moomoo</small></th>
              <td className={styles.mono}>{company.symbol}</td><td>{company.exchange}</td>
              <td><span className={styles.badge}>{company.securityType}</span></td><td className={styles.date}>{company.marketCap?.trim() || "—"}</td>
            </tr>)}</tbody>
          </table>
        </div> : <section className={styles.state} role="status"><h3>{data.total ? "No listings on this page." : "No SGX listings available."}</h3><p>{data.total ? "Return to the first page to continue browsing." : "Listings will appear here when they are available from Moomoo."}</p>{page > 1 && <Link prefetch={false} className={styles.button} href={sgxCompaniesUrl(1, size)}>Return to page 1</Link>}</section>}
        <DirectoryPagination {...data} shown={data.companies.length} path="/companies" parameter="" filters={{ source: "sgx" }} label="SGX listings pagination" noun="listings" />
        {data.total > 0 && <form action="/companies" method="get" className={styles.jump}>
          <input type="hidden" name="source" value="sgx" /><input type="hidden" name="size" value={size} />
          <label htmlFor="sgx-page">Go to page</label><input id="sgx-page" name="page" type="number" min="1" max={Math.min(maxPage, Math.max(1, Math.ceil(data.total / size)))} step="1" defaultValue={page <= Math.ceil(data.total / size) ? page : 1} key={href} required /><button type="submit">Go →</button>
        </form>}
      </>}
    </section>
  );
}
