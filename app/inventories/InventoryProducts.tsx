"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { Inventory } from "./types";
import styles from "./InventoryProducts.module.css";

const rubles = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "RUB", maximumFractionDigits: 0,
});

// Stable display-only merchandising. Nothing is written to inventory records.
function productPreview(id: string) {
  const seed = Array.from(id).reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 7);
  const price = 990 + (seed % 90) * 100;
  return {
    price,
    originalPrice: Math.ceil(price * 1.25 / 100) * 100,
    rating: (4.2 + (seed % 8) / 10).toFixed(1),
    reviews: 12 + seed % 280,
  };
}

function WinterLandscape() {
  return (
    <svg className={styles.landscape} viewBox="0 0 560 260" fill="none" aria-hidden="true">
      <circle cx="418" cy="70" r="43" fill="#e5f5ff" opacity=".8" />
      <path d="M0 224 108 77l63 82 87-129 130 167L480 87l80 111v62H0Z" fill="#6693b6" />
      <path d="m108 77 30 39-22-8-13 19-17-20Zm150-47 44 57-34-17-16 22-20-21Zm222 57 28 39-25-12-12 13-9-16Z" fill="#e0eff8" />
      <path d="M0 209c113-66 201 51 310-6s160-33 250 8v49H0Z" fill="#a5c8dd" />
      <path d="M0 244c136-73 238 25 369-25 83-32 132-13 191 0v41H0Z" fill="#e8f4fc" />
      {[35, 81, 341, 384, 467, 512].map((x, i) => (
        <g key={x} transform={`translate(${x} ${125 + (i % 3) * 15}) scale(${.65 + (i % 3) * .15})`}>
          <path d="M0 80V12" stroke="#244560" strokeWidth="4" />
          <path d="m0 0-22 39h10l-21 30h66L12 39h10Z" fill="#315c79" />
          <path d="m0 0-10 18 10-5 10 5Z" fill="#e8f4fc" />
        </g>
      ))}
      {[[37, 40], [149, 24], [203, 109], [324, 37], [367, 104], [486, 32], [530, 139], [130, 177]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="white" opacity=".7" />
      ))}
    </svg>
  );
}

export default function InventoryProducts({ inventories, unavailable }: { inventories: Inventory[]; unavailable: boolean }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const products = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    const matches = inventories
      .filter((item) => `${item.name} ${item.description}`.toLocaleLowerCase().includes(search))
      .map((inventory) => ({ ...inventory, ...productPreview(inventory.id) }));
    if (sort === "price-low") matches.sort((a, b) => a.price - b.price);
    if (sort === "price-high") matches.sort((a, b) => b.price - a.price);
    if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name));
    return matches;
  }, [inventories, query, sort]);

  return (
    <section className={styles.storefront} aria-labelledby="products-title">
      <div className={styles.masthead}>
        <div className={styles.brand}>
          <span className={styles.brandIcon} aria-hidden="true">✳</span>
          <span><span className={styles.wordmark} lang="ru">СЕВЕР<span className={styles.brandDot}>.</span></span><span className={styles.brandCaption}>SEVER · THE NORTHERN MARKET</span></span>
        </div>
        <span className={styles.edition}>WINTER EDITION <span aria-hidden="true">/</span> 01</span>
      </div>

      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span aria-hidden="true">✳</span> A LITTLE NORTHERN SPIRIT</p>
          <h2 id="products-title">Cold outside.<br /><span>Good finds inside.</span></h2>
          <p>Your inventory, reimagined as a northern marketplace.</p>
          <span className={styles.collectionTag}>Зимняя коллекция <span aria-hidden="true">/</span> Winter collection</span>
        </div>
        <WinterLandscape />
      </header>

      <div className={styles.catalog}>
        <div className={styles.catalogHeading}>
          <div><p className={styles.eyebrow}>FROM YOUR INVENTORY</p><h3>Explore the collection</h3></div>
          <span className={styles.previewBadge}>Storefront preview</span>
        </div>
        <div className={styles.toolbar}>
          <div className={styles.search}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
            <input type="search" aria-label="Search products" placeholder="Find your next good find…" value={query} onChange={(event) => setQuery(event.target.value)} disabled={unavailable || inventories.length === 0} />
          </div>
          <label className={styles.sort}>Sort by
            <select value={sort} onChange={(event) => setSort(event.target.value)} disabled={unavailable || inventories.length === 0}>
              <option value="featured">Recently updated</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="name">Name: A–Z</option>
            </select>
          </label>
        </div>

        {unavailable ? (
          <div className={styles.empty}><h4>The collection is taking a snow day.</h4><p>Products will appear when the inventory connection is restored.</p></div>
        ) : inventories.length === 0 ? (
          <div className={styles.empty}><span aria-hidden="true">✳</span><h4>A fresh blanket of possibilities.</h4><p>Add your first inventory below to see it in the collection.</p></div>
        ) : (
          <>
            <p className={styles.resultCount} role="status">{products.length} {products.length === 1 ? "product" : "products"}{query.trim() ? ` matching “${query.trim()}”` : " in the collection"}</p>
            {products.length === 0 ? (
              <div className={styles.empty}><h4>No finds this time.</h4><p>Try another name or description.</p><button type="button" onClick={() => setQuery("")}>Clear search</button></div>
            ) : (
              <ul className={styles.productGrid}>
                {products.map((product) => (
                  <li key={product.id} className={styles.productCard}>
                    <div className={styles.productPhoto}>
                      <span className={styles.productBadge}>Northern pick</span>
                      {product.photo ? (
                        <Image src={product.photo} alt={product.name} fill sizes="(max-width: 620px) 85vw, (max-width: 1000px) 40vw, 25vw" unoptimized />
                      ) : (
                        <div className={styles.placeholder}><span aria-hidden="true">{product.name.slice(0, 1).toUpperCase()}</span><span>No photo yet</span></div>
                      )}
                    </div>
                    <div className={styles.productBody}>
                      <p className={styles.productLabel}>SEVER COLLECTION</p>
                      <h4>{product.name}</h4>
                      <p className={styles.description}>{product.description || "An everyday find from your inventory."}</p>
                      <div className={styles.rating} aria-label={`Sample rating: ${product.rating} out of 5, ${product.reviews} reviews`}>
                        <span className={styles.stars} aria-hidden="true">★★★★★</span><span>{product.rating}</span><span className={styles.reviews}>({product.reviews})</span>
                      </div>
                      <div className={styles.pricing}><strong>{rubles.format(product.price)}</strong><s>{rubles.format(product.originalPrice)}</s><span>−{Math.round((1 - product.price / product.originalPrice) * 100)}%</span></div>
                      <p className={styles.priceNote}>Illustrative price · RUB</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
        <p className={styles.disclaimer}><span aria-hidden="true">ⓘ</span> Same inventory, a different view. Prices, discounts, and ratings are mock examples.</p>
      </div>
      <footer className={styles.footer}><span lang="ru">С теплом, с севера.</span><span>With warmth, from the north. <span aria-hidden="true">✳</span></span></footer>
    </section>
  );
}
