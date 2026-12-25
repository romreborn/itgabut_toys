"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/productShared";
import { decorate } from "@/lib/decorate";
import ProductImage from "@/components/ProductImage";
import ProductCard from "@/components/ProductCard";
import { SHOPEE_URL } from "@/lib/constants";
import { categoryLabel, categorySlug } from "@/lib/categories";
import { discountPct, rupiah } from "@/lib/format";

export default function ProductDetail({
  product,
  related,
  posts = [],
  ofc = null,
}: {
  product: Product;
  related: Product[];
  /** Blog posts that link this product, shown as "related articles". */
  posts?: { slug: string; title: string; date: string }[];
  /** Opened-and-checked characters of this series on /ofc, when there are any. */
  ofc?: { id: string; count: number; minPrice: number; names: string[] } | null;
}) {
  const { t } = useLanguage();
  const { addToCart } = useCart();
  const p = decorate(product, t);
  const relatedDecorated = related.map((r) => decorate(r, t));
  // Pre-orders carry their arrival estimate in `cond`; for ready stock that field is often stale, so it stays hidden.
  const statusLabel = p.avail === "preorder" && p.cond ? `${p.availLabel} · ${p.cond}` : p.availLabel;
  const paragraphs = (p.description ?? "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);

  // Buying info answered from the product's own catalog fields, so every product page gets
  // question-led, product-specific text without hand-written copy.
  const fill = (tpl: string, v: Record<string, string | number>) =>
    Object.entries(v).reduce((acc, [k, val]) => acc.split(`{${k}}`).join(String(val)), tpl);
  const setSize = p.isBlind ? p.setSize : null;
  const priceAnswer = [
    fill(t.aPrice, { name: p.name, sale: p.priceLabel, pct: discountPct(p.promo), list: p.listLabel }),
    setSize ? fill(t.aPriceSet, { n: setSize, total: rupiah(p.salePrice * setSize) }) : "",
  ]
    .filter(Boolean)
    .join(" ");
  const stockAnswer =
    p.avail === "ready"
      ? t.aStockReady
      : p.avail === "preorder"
      ? [t.aStockPre, p.cond ? fill(t.aStockPreEta, { eta: p.cond }) : "", t.aStockPreCta].filter(Boolean).join(" ")
      : t.aStockSold;
  const blindAnswer = p.isBlind ? [t.aBlindYes, setSize ? fill(t.aBlindSet, { n: setSize }) : ""].filter(Boolean).join(" ") : t.aBlindNo;
  const info = [
    { q: fill(t.qPrice, { name: p.name }), a: priceAnswer },
    { q: fill(t.qStock, { name: p.name }), a: stockAnswer },
    { q: fill(t.qBlind, { name: p.name }), a: blindAnswer },
  ];

  return (
    <section className="container" style={{ padding: "26px 20px 10px" }}>
      <Link
        href="/#katalog"
        style={{
          display: "inline-block",
          marginBottom: 18,
          padding: "9px 15px",
          border: "2px solid var(--ink)",
          borderRadius: 11,
          background: "#fff",
          fontSize: 13,
          fontWeight: 700,
          boxShadow: "3px 3px 0 var(--ink)",
          color: "var(--ink)",
        }}
      >
        ← {t.back}
      </Link>
      <Link
        href={`/katalog/${categorySlug(p.ip)}`}
        style={{
          display: "inline-block",
          marginBottom: 18,
          marginLeft: 10,
          padding: "9px 15px",
          border: "2px solid var(--ink)",
          borderRadius: 11,
          background: "var(--peach)",
          fontSize: 13,
          fontWeight: 700,
          boxShadow: "3px 3px 0 var(--ink)",
          color: "var(--ink)",
        }}
      >
        Semua {categoryLabel(p.ip)}
      </Link>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 30, alignItems: "flex-start" }}>
        <div className="card" style={{ flex: "1 1 340px", minWidth: 0, borderRadius: 20, boxShadow: "6px 6px 0 var(--ink)", overflow: "hidden" }}>
          <div style={{ aspectRatio: "1" }}>
            <ProductImage name={p.name} seed={`prod-${p.slug}`} imageUrl={p.imageUrl} priority />
          </div>
        </div>
        <div style={{ flex: "1 1 380px", minWidth: 0 }}>
          <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 14 }}>
            <span className="pill" style={{ background: "var(--peach)" }}>{p.ip}</span>
            <span className="pill">{p.typeLabel}</span>
          </div>
          <h1
            className="font-display"
            style={{ fontSize: "clamp(26px,3.6vw,40px)", fontWeight: 800, lineHeight: 1.1, letterSpacing: "-.8px", margin: "0 0 16px" }}
          >
            {p.name}
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 600, color: "var(--muted-3)", marginBottom: 2 }}>
            <s>{p.listLabel}</s>
            <span
              style={{
                padding: "2px 8px",
                border: "2px solid var(--ink)",
                borderRadius: 8,
                background: p.promo ? "#1F7A3A" : "var(--peach)",
                color: p.promo ? "#fff" : "var(--orange-dark)",
                fontSize: 12.5,
                fontWeight: 800,
              }}
            >
              {p.discountLabel}
            </span>
            {p.promo && (
              <span
                style={{
                  padding: "2px 8px",
                  border: "2px solid var(--ink)",
                  borderRadius: 8,
                  background: "#1F7A3A",
                  color: "#fff",
                  fontSize: 12.5,
                  fontWeight: 800,
                  letterSpacing: ".5px",
                }}
              >
                {t.promoBadge}
              </span>
            )}
          </div>
          <div className="font-display" style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.2, color: "var(--orange-dark)", whiteSpace: "nowrap", marginBottom: 6 }}>
            {p.priceLabel}
          </div>
          <p style={{ margin: "0 0 20px", fontSize: 13, color: "var(--muted-2)", fontWeight: 600 }}>{t.priceNote}</p>
          {p.promo && (
            <div
              style={{
                margin: "-6px 0 20px",
                padding: "11px 14px",
                border: "2px solid #1F7A3A",
                borderRadius: 12,
                background: "#E6F4EA",
                color: "#14532D",
                fontSize: 13.5,
                fontWeight: 700,
                lineHeight: 1.55,
              }}
            >
              {t.promoNote}
              {p.promoSetOnly && p.setSize ? " " + t.promoSetNote.replace("{n}", String(p.setSize)) : ""}
            </div>
          )}

          <div className="card" style={{ borderRadius: 16, overflow: "hidden", marginBottom: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "12px 16px", borderBottom: "1px solid var(--line)", fontSize: 13.5 }}>
              <span style={{ fontWeight: 600, color: "var(--muted-2)", flex: "0 0 auto" }}>{t.specStatus}</span>
              <span style={{ fontWeight: 700, textAlign: "right", flex: "1 1 auto", minWidth: 0, color: p.availFg }}>{statusLabel}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "12px 16px", borderBottom: "1px solid var(--line)", fontSize: 13.5 }}>
              <span style={{ fontWeight: 600, color: "var(--muted-2)", flex: "0 0 auto" }}>{t.specIp}</span>
              <span style={{ fontWeight: 700, textAlign: "right", flex: "1 1 auto", minWidth: 0 }}>{p.ip}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "12px 16px", borderBottom: "1px solid var(--line)", fontSize: 13.5 }}>
              <span style={{ fontWeight: 600, color: "var(--muted-2)", flex: "0 0 auto" }}>{t.specType}</span>
              <span style={{ fontWeight: 700, textAlign: "right", flex: "1 1 auto", minWidth: 0 }}>{p.typeLabel}</span>
            </div>
            {!p.isBlind && (
              <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "12px 16px", fontSize: 13.5 }}>
                <span style={{ fontWeight: 600, color: "var(--muted-2)", flex: "0 0 auto" }}>{t.specPack}</span>
                <span style={{ fontWeight: 700, textAlign: "right", flex: "1 1 auto", minWidth: 0 }}>{p.pack}</span>
              </div>
            )}
            {p.isBlind && p.setSizeLabel && (
              <div style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "12px 16px", fontSize: 13.5 }}>
                <span style={{ fontWeight: 600, color: "var(--muted-2)", flex: "0 0 auto" }}>{t.specPack}</span>
                <span style={{ fontWeight: 700, textAlign: "right", flex: "1 1 auto", minWidth: 0 }}>{p.setSizeLabel}</span>
              </div>
            )}
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
            <button
              onClick={() => addToCart(p.slug, p.name)}
              className="btn btn-yellow"
              style={{ flex: "1 1 200px" }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#2E1A10" strokeWidth={2.1} strokeLinecap="round">
                <path d="M3 4h2.2l2.3 11h10.2l2-7.5H6.4"></path>
                <circle cx="9.5" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
                <circle cx="17" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
              </svg>
              {t.addToCart}
            </button>
            <a href={p.waOrderLink} target="_blank" rel="noopener" className="btn btn-orange" style={{ flex: "1 1 200px", textAlign: "center" }}>
              {t.orderWa}
            </a>
            {/* Per-product affiliate link when set (rel="sponsored" per Google's guidance for affiliate links), else the store page. */}
            <a
              href={p.shopeeUrl || SHOPEE_URL}
              target="_blank"
              rel={p.shopeeUrl ? "sponsored noopener" : "noopener"}
              className="btn btn-white"
              style={{ flex: "1 1 160px", textAlign: "center" }}
            >
              {t.buyShopee}
            </a>
          </div>
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.7, color: "var(--muted)" }}>{t.detailPickup}</p>

          {ofc && (
            <div className="card" style={{ marginTop: 22, borderRadius: 16, background: "var(--peach)", padding: "16px 18px" }}>
              <h2 className="font-display" style={{ fontSize: 19, fontWeight: 800, margin: "0 0 6px" }}>
                {t.ofcTitle}
              </h2>
              <p style={{ margin: "0 0 12px", fontSize: 14, lineHeight: 1.65, color: "var(--muted)" }}>
                {fill(t.ofcText, { n: ofc.count, price: rupiah(ofc.minPrice) })}
              </p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                {ofc.names.map((name) => (
                  <span key={name} className="pill" style={{ background: "#fff", padding: "3px 9px", fontSize: 12, fontWeight: 700 }}>
                    {name}
                  </span>
                ))}
              </div>
              <Link href={`/ofc#${ofc.id}`} className="btn btn-orange" style={{ width: "100%" }}>
                {t.ofcCta}
              </Link>
            </div>
          )}
        </div>
      </div>

      {paragraphs.length > 0 && (
        <div style={{ marginTop: 46, maxWidth: "72ch" }}>
          <h2 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: "0 0 14px" }}>
            {t.productAboutTitle}
          </h2>
          {paragraphs.map((para, i) => (
            <p key={i} style={{ margin: "0 0 14px", fontSize: 15.5, lineHeight: 1.75, color: "var(--muted)", whiteSpace: "pre-line" }}>
              {para}
            </p>
          ))}
        </div>
      )}

      <div style={{ marginTop: 46, maxWidth: "72ch" }}>
        <h2 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: "0 0 6px" }}>
          {t.infoTitle}
        </h2>
        {info.map((item) => (
          <div key={item.q}>
            <h3 style={{ fontSize: 16.5, fontWeight: 800, margin: "18px 0 6px", color: "var(--ink)" }}>{item.q}</h3>
            <p style={{ margin: 0, fontSize: 15.5, lineHeight: 1.75, color: "var(--muted)" }}>{item.a}</p>
          </div>
        ))}
      </div>

      {posts.length > 0 && (
        <div style={{ marginTop: 40 }}>
          <h2 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: "0 0 14px" }}>
            {t.relatedPosts}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 720 }}>
            {posts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="card"
                style={{ display: "block", borderRadius: 14, padding: "14px 16px", color: "var(--ink)" }}
              >
                <span style={{ display: "block", fontWeight: 700, fontSize: 15, lineHeight: 1.4 }}>{post.title}</span>
                <span style={{ display: "block", marginTop: 4, fontSize: 12, fontWeight: 600, color: "var(--muted-3)" }}>{post.date}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {relatedDecorated.length > 0 && (
        <div style={{ marginTop: 46 }}>
          <h2 className="font-display" style={{ fontSize: 24, fontWeight: 800, margin: "0 0 16px" }}>
            {t.related}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
            {relatedDecorated.map((r) => (
              <ProductCard key={r.slug} p={r} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
