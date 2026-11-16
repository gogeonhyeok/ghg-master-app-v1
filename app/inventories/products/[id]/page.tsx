import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getInventory } from "../../data";
import InventoryTheme, { InventoryThemeToggle } from "../../InventoryTheme";
import { formatProductPrice, productPreview } from "../../product-preview";
import ProductPurchase from "./ProductPurchase";
import pageStyles from "../../page.module.css";
import styles from "./product.module.css";

export const metadata: Metadata = {
  title: "Product | SEVER Northern Market",
  description: "Discover a find from the SEVER collection and try a secure Stripe sandbox purchase.",
};
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inventory = await getInventory(id);
  if (!inventory) notFound();
  const product = { ...inventory, ...productPreview(inventory.id) };

  return (
    <InventoryTheme>
      <article className={pageStyles.container}>
        <div className={pageStyles.topbar}>
          <nav className={pageStyles.nav} aria-label="Breadcrumb"><Link href="/inventories">← Collection</Link><span>/</span><span>Product</span></nav>
          <InventoryThemeToggle />
        </div>
        <header className={styles.masthead}>
          <Link href="/inventories" className={styles.brand} aria-label="SEVER collection"><span aria-hidden="true">✳</span><span lang="ru">СЕВЕР.</span></Link>
          <p>THE NORTHERN MARKET <span>/ WINTER COLLECTION</span></p>
        </header>
        <div className={styles.detailGrid}>
          <div>
            <div className={styles.photo}>
              <span className={styles.photoBadge}>Northern pick</span>
              {product.photo ? <Image src={product.photo} alt={product.name} fill sizes="(max-width: 800px) 90vw, 55vw" unoptimized priority /> : (
                <div className={styles.placeholder}><span aria-hidden="true">{product.name.slice(0, 1).toUpperCase()}</span><p>No photo yet</p></div>
              )}
            </div>
            <div className={styles.northernNote}><span aria-hidden="true">✳</span><div><strong lang="ru">С теплом, с севера.</strong><p>With warmth, from the north.</p></div></div>
          </div>
          <div className={styles.details}>
            <p className={styles.eyebrow}>SEVER COLLECTION / STOREFRONT PREVIEW</p>
            <h1>{product.name}</h1>
            <div className={styles.rating} aria-label={`Sample rating: ${product.rating} out of 5, ${product.reviews} reviews`}><span aria-hidden="true">★★★★★</span><strong>{product.rating}</strong><span>({product.reviews} sample reviews)</span></div>
            <div className={styles.pricing}><strong>{formatProductPrice(product.price)}</strong><s>{formatProductPrice(product.originalPrice)}</s><span>−{Math.round((1 - product.price / product.originalPrice) * 100)}%</span></div>
            <p className={styles.priceNote}>Illustrative price · RUB · Quantity 1</p>
            <div className={styles.description}><h2>About this find</h2><p>{product.description || "An everyday find from your inventory."}</p></div>
            <ProductPurchase key={product.id} product={{ id: product.id, name: product.name, amount: product.amount, currency: product.currency }} />
          </div>
        </div>
        <footer className={styles.footer}><p>Prices, discounts, and ratings are mock examples. Purchases use Stripe test mode.</p><Link href="/inventories">Explore more finds ↗</Link></footer>
      </article>
    </InventoryTheme>
  );
}
