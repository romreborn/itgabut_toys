import type { Metadata } from "next";
import Link from "next/link";
import { OFC_SERIES, OFC_STOCK_AS_OF, ofcCartKey, ofcMinPrice, type OfcItem, type OfcSeries } from "@/data/ofc";
import OfcCartButton from "@/components/OfcCartButton";
import { rupiah } from "@/lib/format";
import { DEFAULT_OG_IMAGE, SITE_URL, waLink } from "@/lib/constants";

const TITLE = "OFC Blokees: Blind Box Open For Check";
const DESCRIPTION =
  "OFC (Open For Check) di ITGabut Toys: blind box Blokees yang sudah dibuka untuk cek karakter. Original versi global, QR belum di-scan. Pilih karakternya.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/ofc" },
  openGraph: { title: `${TITLE} | ITGabut Toys`, description: DESCRIPTION, url: "/ofc", type: "website", images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }] },
};

const characterCount = OFC_SERIES.reduce((n, s) => n + s.items.length, 0);
const lowestPrice = Math.min(...OFC_SERIES.map(ofcMinPrice));

/** "Beli OFC" message: the item is filled in, the buyer completes their name and delivery choice. */
function orderLink(series: OfcSeries, item: OfcItem): string {
  const character = item.secret && !/secret/i.test(item.name) ? `${item.name} (Secret)` : item.name;
  return waLink(
    [
      "Halo ITGabut Toys, saya mau beli OFC (Open For Check):",
      `Seri: ${series.name}`,
      `Karakter: ${character}`,
      `Harga: ${rupiah(item.price)}`,
      "Jumlah: 1 pcs",
      "",
      "Nama: ",
      "Ambil di toko / COD / Kirim: ",
      "Alamat (kalau dikirim): ",
      "",
      "Apakah stoknya masih ada?",
    ].join("\n"),
  );
}

const h2Style = { fontSize: "clamp(21px,2.6vw,28px)", fontWeight: 800, margin: "48px 0 10px", letterSpacing: "-.4px" } as const;
const pStyle = { margin: "0 0 14px", fontSize: 15.5, lineHeight: 1.75, color: "var(--muted)", maxWidth: "72ch" } as const;

export default function OfcPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: TITLE,
      url: `${SITE_URL}/ofc`,
      inLanguage: "id-ID",
      description: DESCRIPTION,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: OFC_SERIES.length,
        itemListElement: OFC_SERIES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: `OFC ${s.name}`, url: `${SITE_URL}/ofc#${s.id}` })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "OFC", item: `${SITE_URL}/ofc` },
      ],
    },
  ];

  return (
    <section className="container" style={{ padding: "26px 20px 60px" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" style={{ fontSize: 13, fontWeight: 600, color: "var(--muted-2)", marginBottom: 14 }}>
        <Link href="/">Beranda</Link> / <span style={{ color: "var(--ink)" }}>OFC (Open For Check)</span>
      </nav>

      <div className="card" style={{ position: "relative", overflow: "hidden", borderRadius: 24, boxShadow: "6px 6px 0 var(--ink)", background: "var(--peach)", padding: "clamp(22px,4vw,44px)" }}>
        <span
          aria-hidden="true"
          className="font-display"
          style={{
            position: "absolute",
            right: "clamp(-10px,2vw,30px)",
            top: "clamp(-18px,1vw,10px)",
            fontSize: "clamp(90px,16vw,190px)",
            fontWeight: 800,
            lineHeight: 1,
            color: "var(--orange)",
            opacity: 0.16,
            transform: "rotate(-8deg)",
            pointerEvents: "none",
          }}
        >
          OFC
        </span>
        <span className="pill" style={{ background: "var(--yellow)", position: "relative" }}>
          OFC = Open For Check
        </span>
        <h1
          className="font-display"
          style={{ position: "relative", fontSize: "clamp(28px,4.2vw,50px)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-1px", margin: "16px 0 14px", maxWidth: "22ch" }}
        >
          Takut blind box tidak sesuai karakter yang Anda inginkan? Tenang, kami jual <span style={{ color: "var(--orange-dark)" }}>OFC</span>
        </h1>
        <p style={{ ...pStyle, position: "relative", fontSize: 16.5, color: "var(--ink)" }}>
          OFC atau Open For Check adalah blind box Blokees yang sudah kami buka untuk memastikan karakter di dalamnya. Anda tinggal pilih karakter yang
          dicari, termasuk karakter secret, tanpa untung-untungan. Semua barang original versi global dan QR code-nya belum di-scan.
        </p>
        <div style={{ position: "relative", display: "flex", gap: 8, flexWrap: "wrap", margin: "4px 0 22px" }}>
          {["Karakter sudah dicek", "Original versi global", "QR belum di-scan"].map((x) => (
            <span key={x} className="pill" style={{ background: "#fff" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {x}
            </span>
          ))}
        </div>
        <div style={{ position: "relative", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <a href="#stok-ofc" className="btn btn-orange">
            Lihat karakter OFC
          </a>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--muted)" }}>
            {characterCount} karakter dari {OFC_SERIES.length} seri, mulai {rupiah(lowestPrice)}
          </span>
        </div>
      </div>

      <h2 className="font-display" style={h2Style}>
        Apa itu OFC (Open For Check)?
      </h2>
      <p style={pStyle}>
        OFC adalah blind box yang dibuka dulu untuk dicek isinya, lalu dijual per karakter. Blind box biasa dijual tertutup, jadi karakter yang didapat baru
        ketahuan setelah dibuka dan bisa saja dobel atau bukan yang dicari. Dengan OFC, karakter yang Anda pesan sudah pasti.
      </p>

      <h2 className="font-display" style={h2Style}>
        Apakah barang OFC original dan QR-nya aman?
      </h2>
      <p style={pStyle}>
        Ya. Semua barang OFC di ITGabut Toys original Blokees versi global. QR code di kemasannya belum di-scan, karena box hanya dibuka untuk mengecek
        karakter.
      </p>

      <h2 id="stok-ofc" className="font-display" style={{ ...h2Style, scrollMarginTop: 90 }}>
        Karakter OFC apa saja yang tersedia?
      </h2>
      <p style={pStyle}>
        Stok per {OFC_STOCK_AS_OF}. Stok bisa berubah, jadi kami cek ulang lewat WhatsApp sebelum pesanan diproses. Klik nama seri untuk langsung ke
        daftarnya.
      </p>
      <nav aria-label="Seri OFC" style={{ display: "flex", gap: 7, flexWrap: "wrap", margin: "6px 0 26px" }}>
        {OFC_SERIES.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="pill" style={{ background: "#fff", fontSize: 12.5, fontWeight: 700, color: "var(--ink)" }}>
            {s.name.replace(/^Blokees /, "")}
          </a>
        ))}
      </nav>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {OFC_SERIES.map((s) => (
          <div key={s.id} id={s.id} className="card" style={{ borderRadius: 20, overflow: "hidden", scrollMarginTop: 90 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px 14px",
                alignItems: "baseline",
                justifyContent: "space-between",
                padding: "16px 18px",
                borderBottom: "2px solid var(--ink)",
                background: "var(--yellow-dark)",
              }}
            >
              <h3 className="font-display" style={{ margin: 0, fontSize: 19, fontWeight: 800, lineHeight: 1.25 }}>
                OFC {s.name}
              </h3>
              <span style={{ fontSize: 13, fontWeight: 700, color: "var(--muted)" }}>
                {s.items.length} karakter
                {s.productSlug && (
                  <>
                    {" · "}
                    <Link href={`/produk/${s.productSlug}`} style={{ color: "var(--orange-dark)" }}>
                      Lihat produk
                    </Link>
                  </>
                )}
              </span>
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))" }}>
              {s.items.map((item) => (
                <li
                  key={item.name}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--line)",
                    borderRight: "1px solid var(--line)",
                  }}
                >
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.35 }}>{item.name}</span>
                    {item.secret && (
                      <span
                        style={{
                          flex: "0 0 auto",
                          padding: "2px 8px",
                          borderRadius: 7,
                          background: "var(--ink)",
                          color: "var(--yellow)",
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: ".6px",
                        }}
                      >
                        SECRET
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: 10, alignItems: "baseline", justifyContent: "space-between" }}>
                    <span className="font-display" style={{ fontSize: 21, fontWeight: 800, color: "var(--orange-dark)" }}>
                      {rupiah(item.price)}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--green-dark)" }}>Sisa {item.stock}</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
                    <OfcCartButton cartKey={ofcCartKey(s, item)} name={`OFC ${item.name}`} />
                    <a
                      href={orderLink(s, item)}
                      target="_blank"
                      rel="noopener"
                      className="btn btn-yellow"
                      style={{ padding: "8px 12px", fontSize: 13.5, borderRadius: 11, flex: "1 1 0" }}
                      aria-label={`Beli OFC ${item.name}, ${s.name}`}
                    >
                      Beli OFC
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="font-display" style={h2Style}>
        Bagaimana cara beli OFC?
      </h2>
      <ol style={{ margin: "0 0 14px", paddingLeft: 22, fontSize: 15.5, lineHeight: 1.8, color: "var(--muted)", maxWidth: "72ch" }}>
        <li>Pilih karakter dari daftar di atas.</li>
        <li>
          Mau satu karakter saja? Klik Beli OFC. WhatsApp terbuka dengan format pesanan yang sudah berisi seri, karakter, dan harganya, tinggal isi nama
          dan cara ambil.
        </li>
        <li>
          Mau beberapa karakter sekaligus, atau digabung dengan blind box segel dari katalog? Klik Keranjang di setiap karakter, lalu{" "}
          <Link href="/keranjang">checkout dari keranjang</Link>.
        </li>
        <li>Kami cek ulang stoknya, lalu kirim total dan cara pembayaran.</li>
        <li>
          Ambil di Perumahan Citra Raya, Tangerang, COD Alam Sutera dan Gading Serpong by appointment, atau dikirim ke seluruh Indonesia dengan dus tebal
          dan bubble wrap.
        </li>
      </ol>

      <h2 className="font-display" style={h2Style}>
        OFC atau blind box random, pilih yang mana?
      </h2>
      <p style={pStyle}>
        Blind box random cocok kalau Anda suka menebak isi box atau mau mengumpulkan satu whole set. OFC cocok kalau Anda cuma mengincar satu atau dua
        karakter, misalnya karakter secret yang peluangnya kecil di box random. Soal peluang secret, baca{" "}
        <Link href="/blog/arti-rasio-secret-blind-box-blokees">arti rasio secret di blind box Blokees</Link>. Untuk blind box segel dan whole set, lihat{" "}
        <Link href="/katalog">katalog Blokees per seri</Link>.
      </p>

      <div
        className="card"
        style={{ marginTop: 36, borderRadius: 20, background: "var(--ink)", color: "var(--bg)", padding: "22px 24px", display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}
      >
        <p style={{ margin: 0, fontSize: 16, fontWeight: 700, lineHeight: 1.5, maxWidth: "52ch" }}>
          Karakter incaran Anda belum ada di daftar? Tanyakan lewat WhatsApp, stok OFC bertambah setiap ada box yang kami buka.
        </p>
        <a href={waLink("Halo ITGabut Toys, saya mau tanya stok OFC untuk karakter ")} target="_blank" rel="noopener" className="btn btn-yellow">
          Tanya stok OFC
        </a>
      </div>
    </section>
  );
}
