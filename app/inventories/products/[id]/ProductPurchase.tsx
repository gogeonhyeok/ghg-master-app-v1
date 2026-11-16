"use client";

import StripeCheckout, { type CheckoutProduct } from "../../../payment/StripeCheckout";
import { useInventoryTheme } from "../../InventoryTheme";

export default function ProductPurchase({ product }: { product: CheckoutProduct }) {
  const { dark } = useInventoryTheme();
  return <StripeCheckout key={product.id} dark={dark} product={product} />;
}
