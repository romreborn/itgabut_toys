export function rupiah(n: number): string {
  return "Rp " + n.toLocaleString("id-ID");
}

/**
 * Store-wide discount, baked into every selling price: the catalog shows the list price struck
 * through next to the sale price, and the cart and checkout charge the sale price.
 */
export const DISCOUNT_RATE = 0.1;
/** Deeper discount for products listed in `@/data/promo`, applied instead of DISCOUNT_RATE. */
export const PROMO_RATE = 0.25;

export function discountRate(promo = false): number {
  return promo ? PROMO_RATE : DISCOUNT_RATE;
}

export function discountPct(promo = false): number {
  return Math.round(discountRate(promo) * 100);
}

export function discountLabel(promo = false): string {
  return `-${discountPct(promo)}%`;
}

export function salePrice(price: number, promo = false): number {
  return Math.round(price * (1 - discountRate(promo)));
}

/** "diskon 10%", or "diskon 10% (25% untuk produk promo)" when the list mixes in promo products. */
export function discountPhrase(products: { promo: boolean }[]): string {
  const base = `diskon ${discountPct()}%`;
  return products.some((p) => p.promo) ? `${base} (${discountPct(true)}% untuk produk promo)` : base;
}
