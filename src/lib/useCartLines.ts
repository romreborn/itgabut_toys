import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { getProductsBySlugs, Product } from "@/lib/products";
import { parseSetSize } from "@/lib/decorate";
import { rupiah, salePrice } from "@/lib/format";
import { isOfcCartKey, ofcFromCartKey } from "@/data/ofc";
import { getOfcPrices } from "@/lib/ofcPrices";

export interface CartLineView {
  slug: string;
  name: string;
  ip: string;
  imageUrl?: string | null;
  price: number;
  isBlind: boolean;
  /** Promo blind box: only the whole-set variant can be bought. */
  promoSetOnly: boolean;
  /** Pieces per whole set (from `pack`), or null when a set price multiplier doesn't apply. */
  setSize: number | null;
  priceLabel: string;
  qty: string;
  variant: "single" | "set";
  variantLabel: string;
  lineLabel: string;
  lineTotal: number;
  /** OFC characters only: pieces left, which caps the quantity. Null for catalog products. */
  ofcStock: number | null;
}

function num(v: string): number {
  const n = parseInt(v, 10);
  return isNaN(n) || n < 0 ? 0 : n;
}

export function useCartLines() {
  const { cart, patchLine, removeLine } = useCart();
  const { t } = useLanguage();
  const [products, setProducts] = useState<Record<string, Product>>({});
  // Admin-set OFC prices; null until loaded, so checkout waits rather than sending a stale sheet price.
  const [ofcPrices, setOfcPrices] = useState<Record<string, number> | null>(null);
  const hasOfc = cart.some((l) => isOfcCartKey(l.slug));

  useEffect(() => {
    if (!hasOfc || ofcPrices) return;
    let cancelled = false;
    getOfcPrices().then((prices) => {
      if (!cancelled) setOfcPrices(prices);
    });
    return () => {
      cancelled = true;
    };
  }, [hasOfc, ofcPrices]);

  useEffect(() => {
    // OFC lines come from `@/data/ofc`; their series product is fetched only for its photo.
    const slugs = cart.map((l) => (isOfcCartKey(l.slug) ? ofcFromCartKey(l.slug)?.series.productSlug : l.slug));
    const missing = [...new Set(slugs.filter((s): s is string => !!s && !(s in products)))];
    if (missing.length === 0) return;
    let cancelled = false;
    getProductsBySlugs(missing).then((rows) => {
      if (cancelled) return;
      setProducts((prev) => {
        const next = { ...prev };
        for (const p of rows) next[p.slug] = p;
        // Also record slugs that came back empty so we don't refetch them forever.
        for (const s of missing) if (!next[s]) next[s] = { slug: s } as Product;
        return next;
      });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  const lines = useMemo<CartLineView[]>(() => {
    return cart.map((l) => {
      const ofc = isOfcCartKey(l.slug) ? ofcFromCartKey(l.slug) : null;
      if (ofc) {
        const price = ofcPrices?.[l.slug] ?? ofc.item.price;
        const total = price * num(l.qty);
        return {
          slug: l.slug,
          name: `OFC ${ofc.series.name}: ${ofc.item.name}`,
          ip: "OFC (Open For Check)",
          imageUrl: ofc.series.productSlug ? products[ofc.series.productSlug]?.imageUrl : null,
          price,
          isBlind: false,
          promoSetOnly: false,
          setSize: null,
          priceLabel: rupiah(price),
          qty: l.qty,
          variant: "single" as const,
          variantLabel: t.vOfc,
          lineLabel: rupiah(total),
          lineTotal: total,
          ofcStock: ofc.item.stock,
        };
      }
      const p = products[l.slug] ?? ({
        name: "",
        price: 0,
        ip: "",
        type: "Non Blind Box" as const,
        pack: "",
        imageUrl: null,
      } as Product);
      const qty = num(l.qty);
      const baseVariant: "single" | "set" =
        l.variant === "set" && p.type !== "Blind Box" ? "single" : l.variant || "single";
      const setSize = parseSetSize(p.pack);
      const promoSetOnly = !!p.promo && p.type === "Blind Box" && !!setSize;
      const variant: "single" | "set" = promoSetOnly ? "set" : baseVariant;
      const multiplier = variant === "set" && setSize ? setSize : 1;
      // Catalog prices are already shown with the store-wide discount, so the cart charges the sale price directly.
      const sale = salePrice(p.price, p.promo);
      const unitPrice = sale * multiplier;
      return {
        slug: l.slug,
        name: p.name,
        ip: p.ip,
        imageUrl: p.imageUrl,
        price: sale,
        isBlind: p.type === "Blind Box",
        promoSetOnly,
        setSize,
        priceLabel: rupiah(sale),
        qty: l.qty,
        variant,
        variantLabel: variant === "set" ? t.vSet : t.vSingle,
        lineLabel: rupiah(unitPrice * qty),
        lineTotal: unitPrice * qty,
        ofcStock: null,
      };
    });
  }, [cart, products, ofcPrices, t]);

  const subtotal = lines.reduce((a, l) => a + l.lineTotal, 0);
  const grand = subtotal;
  const cartReady =
    lines.length > 0 &&
    (!hasOfc || ofcPrices !== null) &&
    lines.every((l) => num(l.qty) >= 1 && l.variant && (l.ofcStock === null || num(l.qty) <= l.ofcStock));

  return { lines, subtotal, grand, cartReady, patchLine, removeLine };
}
