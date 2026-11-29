import type { Metadata } from "next";
import Link from "next/link";
import { getKoreanProducts } from "./actions";
import KoreanProductsSection from "./ProductsSection";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Korean products | Go Gun Hyuk",
  description: "Browse Korean food and drink announcements, English translations, and release details.",
};
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function KoreanProductsPage() {
  const result = await getKoreanProducts();

  return <main className={styles.page}>
    <nav className={styles.breadcrumb} aria-label="Breadcrumb">
      <Link href="/">Workspace</Link><span>/</span><span>Korean products</span>
    </nav>
    <header className={styles.header}>
      <div>
        <h1>Korean products</h1>
        <p>Food and drink announcements, with Korean originals and English translations.</p>
      </div>
    </header>

    <KoreanProductsSection result={result} title="Latest announcements" refreshHref="/korea/products#korean-products" />
  </main>;
}
