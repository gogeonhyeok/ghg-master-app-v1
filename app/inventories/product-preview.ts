// Shared display and sandbox pricing; these values never modify inventory records.
export const PRODUCT_CURRENCY = "rub";

export function productPreview(id: string) {
  const seed = Array.from(id).reduce((hash, character) => (hash * 31 + character.charCodeAt(0)) >>> 0, 7);
  const price = 990 + (seed % 90) * 100;
  return {
    price,
    amount: price * 100,
    currency: PRODUCT_CURRENCY,
    originalPrice: Math.ceil(price * 1.25 / 100) * 100,
    rating: (4.2 + (seed % 8) / 10).toFixed(1),
    reviews: 12 + seed % 280,
  };
}

export function formatProductPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency: PRODUCT_CURRENCY, maximumFractionDigits: 0,
  }).format(price);
}
