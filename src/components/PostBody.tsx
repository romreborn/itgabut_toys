import Link from "next/link";
import { PostBlock } from "@/lib/posts";
import { getProductsBySlugs } from "@/lib/products";
import { rupiah, salePrice } from "@/lib/format";
import ProductImage from "@/components/ProductImage";
import BlogPhoto from "@/components/BlogPhoto";
import BlogFigure from "@/components/BlogFigure";
import { LightboxProvider, type LightboxImage } from "@/components/Lightbox";

/** Flattens every real photo in the post (in document order) into one lightbox-navigable list. */
function collectLightboxImages(blocks: PostBlock[]): { list: LightboxImage[]; indexOf: Map<string, number> } {
  const list: LightboxImage[] = [];
  const indexOf = new Map<string, number>();
  blocks.forEach((b, n) => {
    if (b.t === "img" && b.url) {
      indexOf.set(`img-${n}`, list.length);
      list.push({ url: b.url, alt: b.caption });
    }
    if (b.t === "gallery") {
      b.images.forEach((img, i) => {
        indexOf.set(`gallery-${n}-${i}`, list.length);
        list.push({ url: img.url, alt: img.alt });
      });
    }
  });
  return { list, indexOf };
}

/** Hostname of an absolute URL; empty for relative links like "/blog/...". */
function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

async function ProductsBlock({ label, productSlugs }: { label: string; productSlugs: string[] }) {
  const items = await getProductsBySlugs(productSlugs);
  if (items.length === 0) return null;
  return (
    <div className="card" style={{ borderRadius: 18, padding: 18, marginBottom: 22, display: "flow-root" }}>
      <div
        style={{
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: "1.1px",
          textTransform: "uppercase",
          color: "var(--orange-dark)",
          marginBottom: 12,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.map((p) => (
          <Link
            key={p.slug}
            href={`/produk/${p.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "12px 14px",
              border: "2px solid var(--ink)",
              borderRadius: 12,
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          >
            <span style={{ minWidth: 0, fontSize: 13.5, fontWeight: 700 }}>{p.name}</span>
            <span style={{ flex: "0 0 auto", textAlign: "right", whiteSpace: "nowrap" }}>
              <s style={{ display: "block", fontSize: 11.5, fontWeight: 600, color: "var(--muted-3)" }}>{rupiah(p.price)}</s>
              <span style={{ fontFamily: "var(--font-display)", fontSize: 15, fontWeight: 800, color: "var(--orange-dark)" }}>
                {rupiah(salePrice(p.price, p.promo))}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default async function PostBody({ blocks }: { blocks: PostBlock[] }) {
  const { list: lightboxImages, indexOf } = collectLightboxImages(blocks);
  return (
    <LightboxProvider images={lightboxImages}>
      {/* flow-root keeps floated photos (.blog-fig) inside the article */}
      <div style={{ display: "flow-root" }}>
      {await Promise.all(
        blocks.map(async (b, n) => {
          if (b.t === "h") {
            return (
              <h2
                key={n}
                className="font-display"
                style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-.5px", margin: "32px 0 12px" }}
              >
                {b.text}
              </h2>
            );
          }
          if (b.t === "p") {
            return (
              <p
                key={n}
                style={{ margin: "0 0 22px", fontSize: 16.5, lineHeight: 1.78, color: "#3F2A1D", whiteSpace: "pre-line" }}
              >
                {b.text}
              </p>
            );
          }
          if (b.t === "img") {
            const idx = b.url ? indexOf.get(`img-${n}`) : undefined;
            // Back-to-back photos render as one side-by-side row instead of a stack of floats,
            // which left a tall empty gap beside them when the text around them was short.
            const isPhoto = (x: PostBlock | undefined) => x?.t === "img" && !!x.url;
            if (idx !== undefined && isPhoto(blocks[n - 1])) return null;
            if (idx !== undefined && isPhoto(blocks[n + 1])) {
              let end = n;
              while (isPhoto(blocks[end + 1])) end++;
              const run = blocks.slice(n, end + 1).map((x, i) => ({ block: x as Extract<PostBlock, { t: "img" }>, at: n + i }));
              return (
                <div
                  key={n}
                  style={{ clear: "both", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", alignItems: "start", gap: 14, margin: "0 0 22px" }}
                >
                  {run.map(({ block, at }) => (
                    <figure key={at} style={{ margin: 0 }}>
                      <div className="card" style={{ borderRadius: 16, overflow: "hidden", boxShadow: "4px 4px 0 var(--ink)" }}>
                        <BlogPhoto index={indexOf.get(`img-${at}`)!} url={block.url!} alt={block.caption} sizes="(max-width: 640px) 100vw, 360px" />
                      </div>
                      <figcaption style={{ marginTop: 9, fontSize: 12.5, fontWeight: 600, color: "var(--muted-3)" }}>{block.caption}</figcaption>
                    </figure>
                  ))}
                </div>
              );
            }
            if (idx !== undefined) return <BlogFigure key={n} index={idx} url={b.url!} caption={b.caption} />;
            return (
              <figure key={n} style={{ margin: "0 0 22px" }}>
                <div className="card" style={{ borderRadius: 16, overflow: "hidden", boxShadow: "4px 4px 0 var(--ink)" }}>
                  <div style={{ aspectRatio: "16/9" }}>
                    <ProductImage name={b.caption} seed={b.id} imageUrl={null} />
                  </div>
                </div>
                <figcaption style={{ marginTop: 9, fontSize: 12.5, fontWeight: 600, color: "var(--muted-3)" }}>
                  {b.caption}
                </figcaption>
              </figure>
            );
          }
          if (b.t === "gallery") {
            return (
              <figure key={n} style={{ margin: "0 0 22px", clear: "both" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    alignItems: "start",
                    gap: 12,
                  }}
                >
                  {b.images.map((img, i) => (
                    <div
                      key={i}
                      className="card"
                      style={{ borderRadius: 16, overflow: "hidden", boxShadow: "4px 4px 0 var(--ink)" }}
                    >
                      <BlogPhoto
                        index={indexOf.get(`gallery-${n}-${i}`)!}
                        url={img.url}
                        alt={img.alt}
                        sizes="(max-width: 640px) 100vw, 360px"
                      />
                    </div>
                  ))}
                </div>
                {b.caption && (
                  <figcaption style={{ marginTop: 9, fontSize: 12.5, fontWeight: 600, color: "var(--muted-3)" }}>
                    {b.caption}
                  </figcaption>
                )}
              </figure>
            );
          }
          if (b.t === "products") {
            return <ProductsBlock key={n} label={b.label} productSlugs={b.productSlugs} />;
          }
          if (b.t === "link") {
            // Shopee links are the owner's affiliate links: mark them rel="sponsored" (Google's rule
            // for paid/affiliate links) and style them as the orange "buy" button.
            const isShopee = /(^|\.)shopee\.co\.id$/.test(hostOf(b.url));
            return (
              <a
                key={n}
                href={b.url}
                target="_blank"
                rel={isShopee ? "sponsored noopener" : "noopener"}
                className={isShopee ? "btn btn-orange" : "btn btn-yellow"}
                style={{ marginBottom: 22, boxShadow: "3px 3px 0 var(--ink)" }}
              >
                {b.label} ↗
              </a>
            );
          }
          if (b.t === "list") {
            const ListTag = b.ordered ? "ol" : "ul";
            return (
              <ListTag key={n} style={{ display: "flow-root", margin: "0 0 22px", paddingLeft: 24, fontSize: 16.5, lineHeight: 1.7, color: "#3F2A1D" }}>
                {b.items.map((item, i) => (
                  <li key={i} style={{ marginBottom: 6 }}>
                    {item}
                  </li>
                ))}
              </ListTag>
            );
          }
          if (b.t === "table") {
            return (
              <figure key={n} style={{ margin: "0 0 22px", clear: "both" }}>
                <div className="card" style={{ borderRadius: 14, overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14.5, lineHeight: 1.5 }}>
                    <thead>
                      <tr>
                        {b.headers.map((h, i) => (
                          <th
                            key={i}
                            scope="col"
                            style={{ textAlign: "left", padding: "11px 14px", background: "var(--ink)", color: "var(--bg)", fontWeight: 700 }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.rows.map((row, ri) => (
                        <tr key={ri} style={{ background: ri % 2 ? "var(--bg)" : "#fff" }}>
                          {row.map((c, ci) => {
                            const Cell = ci === 0 ? "th" : "td";
                            return (
                              <Cell
                                key={ci}
                                scope={ci === 0 ? "row" : undefined}
                                style={{ textAlign: "left", padding: "10px 14px", borderTop: "1px solid var(--line)", fontWeight: ci === 0 ? 700 : 400, color: "#3F2A1D", verticalAlign: "top" }}
                              >
                                {c}
                              </Cell>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {b.caption && (
                  <figcaption style={{ marginTop: 9, fontSize: 12.5, fontWeight: 600, color: "var(--muted-3)" }}>{b.caption}</figcaption>
                )}
              </figure>
            );
          }
          if (b.t === "faq") {
            return (
              <div key={n} style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
                {b.items.map((item, i) => (
                  <details
                    key={i}
                    className="card"
                    style={{ borderRadius: 14, padding: "14px 16px" }}
                  >
                    <summary
                      style={{
                        cursor: "pointer",
                        fontWeight: 700,
                        fontSize: 15.5,
                        color: "var(--ink)",
                        listStyle: "none",
                      }}
                    >
                      {item.q}
                    </summary>
                    <p style={{ margin: "10px 0 0", fontSize: 15, lineHeight: 1.7, color: "#3F2A1D", whiteSpace: "pre-line" }}>
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            );
          }
          return null;
        })
      )}
      </div>
    </LightboxProvider>
  );
}
