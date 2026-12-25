"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useLanguage } from "@/context/LanguageContext";
import { PRICE_BUCKETS } from "@/lib/productShared";
import { rupiah } from "@/lib/format";
import { waLink } from "@/lib/constants";
import ProductImage from "@/components/ProductImage";
import { ofcCartKey, ofcOrderMessage, type OfcItem, type OfcSeries } from "@/data/ofc";

const PER_PAGE = 24;

export type OfcCatalogSeries = OfcSeries & { imageUrl: string | null };

interface Entry {
  key: string;
  series: OfcCatalogSeries;
  item: OfcItem;
  /** Position in the owner's list, for the default "by series" order. */
  order: number;
}

interface FilterState {
  q: string;
  secret: boolean;
  ips: string[];
  series: string[];
  prices: string[];
  sort: string;
  page: number;
}

const INITIAL: FilterState = { q: "", secret: false, ips: [], series: [], prices: [], sort: "seri", page: 1 };

function toggleValue<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : list.concat([v]);
}

function inBucket(price: number, k: string): boolean {
  return price >= PRICE_BUCKETS[k][0] && price < PRICE_BUCKETS[k][1];
}

const shortName = (s: OfcSeries) => s.name.replace(/^Blokees /, "");

const optionStyle = { display: "flex", alignItems: "center", gap: 9, padding: "6px 8px", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer" } as const;
const checkboxStyle = { width: 15, height: 15, accentColor: "var(--orange)", margin: 0, flex: "0 0 auto" } as const;

export default function OfcCatalog({ series }: { series: OfcCatalogSeries[] }) {
  const { t } = useLanguage();
  const [state, setState] = useState<FilterState>(INITIAL);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const entries = useMemo<Entry[]>(() => {
    let order = 0;
    return series.flatMap((s) => s.items.map((item) => ({ key: ofcCartKey(s, item), series: s, item, order: order++ })));
  }, [series]);

  // "Beli OFC" on a product page links to /ofc#<series id>: open the catalog filtered to that series.
  useEffect(() => {
    const applyHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!series.some((s) => s.id === id)) return;
      setState({ ...INITIAL, series: [id] });
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [series]);

  const matches = (e: Entry, skip?: keyof FilterState) => {
    const q = state.q.trim().toLowerCase();
    if (q && !`${e.item.name} ${e.series.name} ${e.series.ip}`.toLowerCase().includes(q)) return false;
    if (skip !== "secret" && state.secret && !e.item.secret) return false;
    if (skip !== "ips" && state.ips.length && !state.ips.includes(e.series.ip)) return false;
    if (skip !== "series" && state.series.length && !state.series.includes(e.series.id)) return false;
    if (skip !== "prices" && state.prices.length && !state.prices.some((k) => inBucket(e.item.price, k))) return false;
    return true;
  };

  const count = (skip: keyof FilterState, pred: (e: Entry) => boolean) => entries.filter((e) => matches(e, skip) && pred(e)).length;

  const ipOptions = Array.from(new Set(series.map((s) => s.ip)))
    .sort()
    .map((ip) => ({ value: ip, label: ip, count: count("ips", (e) => e.series.ip === ip), checked: state.ips.includes(ip) }));

  // Series list follows the IP filter so it stays short once an IP is picked.
  const seriesOptions = series
    .filter((s) => !state.ips.length || state.ips.includes(s.ip) || state.series.includes(s.id))
    .map((s) => ({ value: s.id, label: shortName(s), count: count("series", (e) => e.series.id === s.id), checked: state.series.includes(s.id) }));

  const priceOptions = Object.keys(PRICE_BUCKETS)
    .filter((k) => entries.some((e) => inBucket(e.item.price, k)))
    .map((k) => ({
      value: k,
      label: t.price.find((x) => x[0] === k)?.[1] ?? k,
      count: count("prices", (e) => inBucket(e.item.price, k)),
      checked: state.prices.includes(k),
    }));

  const secretCount = count("secret", (e) => !!e.item.secret);

  const sortOptions: [string, string][] = [["seri", t.ofcSortSeries], ...t.sorts.filter(([v]) => v === "murah" || v === "mahal" || v === "az")];

  const sorted = useMemo(() => {
    const list = entries.filter((e) => matches(e));
    const cmp: Record<string, (a: Entry, b: Entry) => number> = {
      seri: (a, b) => a.order - b.order,
      murah: (a, b) => a.item.price - b.item.price,
      mahal: (a, b) => b.item.price - a.item.price,
      az: (a, b) => a.item.name.localeCompare(b.item.name),
    };
    return list.sort(cmp[state.sort] ?? cmp.seri);
  }, [entries, state]); // eslint-disable-line react-hooks/exhaustive-deps

  const pageCount = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const page = Math.min(state.page, pageCount);
  const start = (page - 1) * PER_PAGE;
  const visible = sorted.slice(start, start + PER_PAGE);

  const setPage = (n: number) => {
    setState((s) => ({ ...s, page: n }));
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (state.secret) chips.push({ key: "secret", label: "Secret", remove: () => setState((s) => ({ ...s, secret: false, page: 1 })) });
  state.ips.forEach((v) => chips.push({ key: "i" + v, label: v, remove: () => setState((s) => ({ ...s, ips: toggleValue(s.ips, v), page: 1 })) }));
  state.series.forEach((v) => {
    const s = series.find((x) => x.id === v);
    chips.push({ key: "s" + v, label: s ? shortName(s) : v, remove: () => setState((st) => ({ ...st, series: toggleValue(st.series, v), page: 1 })) });
  });
  state.prices.forEach((v) =>
    chips.push({ key: "r" + v, label: t.price.find((x) => x[0] === v)?.[1] ?? v, remove: () => setState((s) => ({ ...s, prices: toggleValue(s.prices, v), page: 1 })) }),
  );

  const win: (number | "…")[] = [];
  for (let n = 1; n <= pageCount; n++) {
    if (n === 1 || n === pageCount || Math.abs(n - page) <= 1) win.push(n);
    else if (win[win.length - 1] !== "…") win.push("…");
  }

  const rangeLabel = sorted.length ? `${start + 1}-${Math.min(start + PER_PAGE, sorted.length)}` : "0";
  const reset = () => setState(INITIAL);

  const filterGroup = (title: string, options: { value: string; label: string; count: number; checked: boolean }[], key: "ips" | "series" | "prices", scroll = false) => (
    <>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 1, marginBottom: 18, ...(scroll && { maxHeight: 260, overflow: "auto", paddingRight: 4 }) }}>
        {options.map((opt) => (
          <label key={opt.value} style={optionStyle}>
            <input
              type="checkbox"
              checked={opt.checked}
              onChange={() => setState((s) => ({ ...s, [key]: toggleValue(s[key], opt.value), page: 1 }))}
              style={checkboxStyle}
            />
            <span style={{ flex: 1, lineHeight: 1.3 }}>{opt.label}</span>
            <span style={{ fontSize: 11, color: "var(--muted-3)" }}>{opt.count}</span>
          </label>
        ))}
      </div>
    </>
  );

  return (
    <section ref={sectionRef} id="stok-ofc" style={{ scrollMarginTop: 90 }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <h2 className="font-display" style={{ fontSize: "clamp(24px,3vw,36px)", fontWeight: 800, letterSpacing: "-.8px", margin: "0 0 6px" }}>
            Karakter OFC yang tersedia
          </h2>
          <p style={{ margin: 0, fontSize: 14.5, color: "var(--muted)" }}>
            {entries.length} karakter dari {series.length} seri. Cari nama karakter, atau saring per IP dan seri.
          </p>
        </div>
        <div style={{ display: "flex", gap: 9, alignItems: "center", flexWrap: "wrap" }}>
          <label htmlFor="ofc-sort" style={{ fontSize: 12.5, fontWeight: 700, color: "var(--muted-2)" }}>
            {t.sortBy}
          </label>
          <select
            id="ofc-sort"
            value={state.sort}
            onChange={(e) => setState((s) => ({ ...s, sort: e.target.value, page: 1 }))}
            style={{ padding: "11px 14px", border: "2px solid var(--ink)", borderRadius: 12, background: "#fff", fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}
          >
            {sortOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={() => setFiltersOpen((o) => !o)}
        aria-expanded={filtersOpen}
        className="catalog-filter-toggle"
        style={{
          width: "100%",
          marginBottom: 16,
          padding: "13px 16px",
          border: "2px solid var(--ink)",
          borderRadius: 12,
          background: filtersOpen ? "var(--orange)" : "#fff",
          color: filtersOpen ? "#fff" : "var(--ink)",
          fontSize: 14,
          fontWeight: 700,
          cursor: "pointer",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "3px 3px 0 var(--ink)",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
          {t.filterToggle}
          {chips.length > 0 && (
            <span
              style={{
                display: "inline-flex",
                minWidth: 19,
                height: 19,
                padding: "0 5px",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                background: filtersOpen ? "#fff" : "var(--orange)",
                color: filtersOpen ? "var(--orange-dark)" : "#fff",
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              {chips.length}
            </span>
          )}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transform: filtersOpen ? "rotate(180deg)" : "none", transition: "transform .2s ease" }}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <aside
          className={`card sticky-aside catalog-filter${filtersOpen ? " is-open" : ""}`}
          style={{ flex: "0 1 260px", minWidth: 236, position: "sticky", top: 92, padding: 18 }}
        >
          <div style={{ position: "relative", marginBottom: 18 }}>
            <input
              type="search"
              value={state.q}
              onChange={(e) => setState((s) => ({ ...s, q: e.target.value, page: 1 }))}
              placeholder={t.ofcSearchHint}
              aria-label={t.ofcSearchHint}
              style={{
                width: "100%",
                padding: "12px 14px 12px 38px",
                border: "2px solid var(--ink)",
                borderRadius: 12,
                background: "var(--bg)",
                fontSize: 14,
                fontWeight: 600,
                color: "var(--ink)",
              }}
            />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--muted-2)" strokeWidth={2.4} style={{ position: "absolute", left: 13, top: 15 }} aria-hidden="true">
              <circle cx="11" cy="11" r="7"></circle>
              <path d="M20 20l-4-4"></path>
            </svg>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "9px 10px",
              marginBottom: 18,
              border: "2px solid var(--ink)",
              borderRadius: 11,
              background: state.secret ? "var(--yellow-dark)" : "#fff",
              fontSize: 13.5,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <input type="checkbox" checked={state.secret} onChange={() => setState((s) => ({ ...s, secret: !s.secret, page: 1 }))} style={checkboxStyle} />
            <span style={{ flex: 1 }}>{t.ofcFilterSecret}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "var(--muted-3)" }}>{secretCount}</span>
          </label>

          {filterGroup(t.ofcFilterIp, ipOptions, "ips")}
          {filterGroup(t.ofcFilterSeries, seriesOptions, "series", true)}
          {filterGroup(t.filterPrice, priceOptions, "prices")}

          <button
            onClick={reset}
            style={{
              width: "100%",
              padding: 11,
              border: "2px dashed var(--muted-3)",
              borderRadius: 12,
              background: "transparent",
              fontSize: 13,
              fontWeight: 700,
              color: "var(--muted-2)",
              cursor: "pointer",
            }}
          >
            {t.resetAll}
          </button>
          <button
            onClick={() => setFiltersOpen(false)}
            className="catalog-filter-apply"
            style={{
              width: "100%",
              marginTop: 9,
              padding: 12,
              border: "2px solid var(--ink)",
              borderRadius: 12,
              background: "var(--orange)",
              color: "var(--ink)",
              fontSize: 13.5,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "3px 3px 0 var(--ink)",
            }}
          >
            {t.filterApply}
          </button>
        </aside>

        <div style={{ flex: "1 1 440px", minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap", marginBottom: 16 }}>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--muted)" }}>
              {t.showing} <strong style={{ color: "var(--ink)" }}>{rangeLabel}</strong> {t.of} {sorted.length}
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  onClick={chip.remove}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    padding: "6px 11px",
                    border: "2px solid var(--ink)",
                    borderRadius: 999,
                    background: "var(--peach)",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {chip.label} <span style={{ color: "var(--orange-dark)" }}>✕</span>
                </button>
              ))}
            </div>
          </div>

          {sorted.length === 0 && (
            <div style={{ border: "2px dashed var(--muted-3)", borderRadius: 18, padding: "52px 24px", textAlign: "center", background: "#fff" }}>
              <div className="font-display" style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>
                {t.ofcEmptyTitle}
              </div>
              <p style={{ margin: "0 0 18px", fontSize: 14, color: "var(--muted)" }}>{t.ofcEmptyBody}</p>
              <button
                onClick={reset}
                style={{
                  padding: "12px 20px",
                  border: "2px solid var(--ink)",
                  borderRadius: 12,
                  background: "var(--orange)",
                  color: "var(--ink)",
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: "pointer",
                  boxShadow: "3px 3px 0 var(--ink)",
                }}
              >
                {t.resetAll}
              </button>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(205px, 1fr))", gap: 18 }}>
            {visible.map((e) => (
              <OfcCard key={e.key} entry={e} />
            ))}
          </div>

          {pageCount > 1 && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, flexWrap: "wrap", marginTop: 32 }}>
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                aria-label="Halaman sebelumnya"
                style={{
                  padding: "10px 15px",
                  border: "2px solid var(--ink)",
                  borderRadius: 11,
                  background: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  color: page <= 1 ? "#C0AFA2" : "var(--ink)",
                }}
              >
                ←
              </button>
              {win.map((n, idx) =>
                n === "…" ? (
                  <span key={"d" + idx} style={{ minWidth: 42, padding: "10px 12px", fontSize: 13, fontWeight: 800, textAlign: "center", color: "var(--muted-3)" }}>
                    …
                  </span>
                ) : (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    style={{
                      minWidth: 42,
                      padding: "10px 12px",
                      border: "2px solid var(--ink)",
                      borderRadius: 11,
                      fontSize: 13,
                      fontWeight: 800,
                      cursor: "pointer",
                      background: n === page ? "var(--orange)" : "#fff",
                      color: n === page ? "#fff" : "var(--ink)",
                    }}
                  >
                    {n}
                  </button>
                ),
              )}
              <button
                onClick={() => setPage(Math.min(pageCount, page + 1))}
                aria-label="Halaman berikutnya"
                style={{
                  padding: "10px 15px",
                  border: "2px solid var(--ink)",
                  borderRadius: 11,
                  background: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  color: page >= pageCount ? "#C0AFA2" : "var(--ink)",
                }}
              >
                →
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function OfcCard({ entry: { key, series, item } }: { entry: Entry }) {
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const badge = { position: "absolute", top: 9, padding: "4px 9px", border: "2px solid var(--ink)", borderRadius: 999, fontSize: 10, fontWeight: 800, letterSpacing: ".5px", pointerEvents: "none" } as const;

  return (
    <article className="card" style={{ borderRadius: 18, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ position: "relative", aspectRatio: "1", borderBottom: "2px solid var(--ink)" }}>
        <ProductImage name={`${item.name} ${shortName(series)}`} seed={`ofc-${key}`} imageUrl={series.imageUrl} />
        <div style={{ ...badge, left: 9, background: "var(--orange)", color: "var(--ink)" }}>OFC</div>
        {item.secret && <div style={{ ...badge, right: 9, background: "var(--ink)", color: "var(--yellow)" }}>SECRET</div>}
      </div>
      <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: ".7px", color: "var(--orange-dark)", textTransform: "uppercase" }}>{series.ip}</span>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "var(--green-dark)", whiteSpace: "nowrap" }}>{t.ofcStockLeft.replace("{n}", String(item.stock))}</span>
        </div>
        <h3 className="font-display" style={{ margin: 0, fontSize: 17, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-.2px", color: "var(--ink)" }}>
          {item.name}
        </h3>
        <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, color: "var(--muted-2)" }}>
          {series.productSlug ? (
            <Link href={`/produk/${series.productSlug}`} title={t.ofcViewProduct} style={{ color: "var(--muted-2)", textDecoration: "underline", textUnderlineOffset: 2 }}>
              {shortName(series)}
            </Link>
          ) : (
            shortName(series)
          )}
        </div>
        <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 9, paddingTop: 6 }}>
          <div className="font-display" style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.2, whiteSpace: "nowrap", color: "var(--orange-dark)" }}>
            {rupiah(item.price)}
          </div>
          <div style={{ display: "flex", gap: 7 }}>
            <a
              href={waLink(ofcOrderMessage(series, item))}
              target="_blank"
              rel="noopener"
              aria-label={`${t.ofcCta}: ${item.name}, ${series.name}`}
              style={{
                flex: 1,
                display: "grid",
                placeItems: "center",
                padding: "10px 10px",
                border: "2px solid var(--ink)",
                borderRadius: 11,
                background: "var(--ink)",
                color: "var(--bg)",
                fontSize: 12.5,
                fontWeight: 700,
                textAlign: "center",
              }}
            >
              {t.ofcCta}
            </a>
            <button
              onClick={() => addToCart(key, `OFC ${item.name}`)}
              title={t.ofcAddCart}
              aria-label={`${t.ofcAddCart}: OFC ${item.name}`}
              style={{
                flex: "0 0 auto",
                width: 44,
                height: 41,
                display: "grid",
                placeItems: "center",
                border: "2px solid var(--ink)",
                borderRadius: 11,
                background: "var(--yellow)",
                cursor: "pointer",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2E1A10" strokeWidth={2.1} strokeLinecap="round" aria-hidden="true">
                <path d="M3 4h2.2l2.3 11h10.2l2-7.5H6.4"></path>
                <circle cx="9.5" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
                <circle cx="17" cy="19" r="1.6" fill="#2E1A10" stroke="none"></circle>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
