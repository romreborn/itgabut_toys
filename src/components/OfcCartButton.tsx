"use client";

import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";

/** Adds one OFC character to the regular cart, keyed by `ofcCartKey` from `@/data/ofc`. */
export default function OfcCartButton({ cartKey, name }: { cartKey: string; name: string }) {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  return (
    <button
      type="button"
      onClick={() => addToCart(cartKey, name)}
      className="btn btn-white"
      style={{ padding: "8px 12px", fontSize: 13.5, borderRadius: 11, flex: "1 1 0" }}
      aria-label={`${t.ofcAddCart}: ${name}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2E1A10" strokeWidth={2.1} strokeLinecap="round" aria-hidden="true">
        <path d="M3 4h2.2l2.3 11h10.2l2-7.5H6.4"></path>
        <circle cx="9.5" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
        <circle cx="17" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
      </svg>
      {t.ofcAddCart}
    </button>
  );
}
