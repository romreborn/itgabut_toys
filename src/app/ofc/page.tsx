import type { Metadata } from "next";
import Link from "next/link";
import { OFC_SERIES, OFC_STOCK_AS_OF, ofcMinPrice, withOfcPrices } from "@/data/ofc";
import { getProductsBySlugs } from "@/lib/products";
import { getOfcPrices } from "@/lib/ofcPrices";
import { rupiah } from "@/lib/format";
import { DEFAULT_OG_IMAGE, SITE_URL, waLink } from "@/lib/constants";
import OfcCatalog, { type OfcCatalogSeries } from "@/components/OfcCatalog";

export const revalidate = 86400; // 1 day; series photos come from the catalog products

const TITLE = "OFC Blokees: Blind Box Open For Check";
const DESCRIPTION =
  "OFC (Open For Check) di ITGabut Toys: blind box Blokees yang sudah dibuka untuk cek karakter. Original versi global, QR belum di-scan. Pilih karakternya.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/ofc" },
  openGraph: { title: `${TITLE} | ITGabut Toys`, description: DESCRIPTION, url: "/ofc", type: "website", images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }] },
};

const h2Style = { fontSize: "clamp(21px,2.6vw,28px)", fontWeight: 800, margin: "48px 0 10px", letterSpacing: "-.4px" } as const;
const pStyle = { margin: "0 0 14px", fontSize: 15.5, lineHeight: 1.75, color: "var(--muted)", maxWidth: "72ch" } as const;

export default async function OfcPage() {
  const [products, prices] = await Promise.all([getProductsBySlugs(OFC_SERIES.flatMap((s) => (s.productSlug ? [s.productSlug] : []))), getOfcPrices()]);
  const imageBySlug = new Map(products.map((p) => [p.slug, p.imageUrl]));
  const series: OfcCatalogSeries[] = withOfcPrices(OFC_SERIES, prices).map((s) => ({ ...s, imageUrl: s.productSlug ? imageBySlug.get(s.productSlug) ?? null : null }));
  const characterCount = series.reduce((n, s) => n + s.items.length, 0);
  const lowestPrice = Math.min(...series.map(ofcMinPrice));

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

      <div className="card" style={{ position: "relative", overflow: "hidden", borderRadius: 24, boxShadow: "6px 6px 0 var(--ink)", background: "var(--peach)", padding: "clamp(22px,4vw,40px)", marginBottom: 40 }}>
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
          style={{ position: "relative", fontSize: "clamp(28px,4.2vw,48px)", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-1px", margin: "16px 0 14px", maxWidth: "22ch" }}
        >
          Takut blind box tidak sesuai karakter yang Anda inginkan? Tenang, kami jual <span style={{ color: "var(--orange-dark)" }}>OFC</span>
        </h1>
        <p style={{ ...pStyle, position: "relative", fontSize: 16.5, color: "var(--ink)" }}>
          OFC atau Open For Check adalah blind box Blokees yang sudah kami buka untuk memastikan karakter di dalamnya. Anda tinggal pilih karakter yang
          dicari, termasuk karakter secret, tanpa untung-untungan. Semua barang original versi global dan QR code-nya belum di-scan.
        </p>
        <div style={{ position: "relative", display: "flex", gap: 8, flexWrap: "wrap", margin: "4px 0 0" }}>
          {["Karakter sudah dicek", "Original versi global", "QR belum di-scan", `${characterCount} karakter, mulai ${rupiah(lowestPrice)}`].map((x) => (
            <span key={x} className="pill" style={{ background: "#fff" }}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--green-dark)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {x}
            </span>
          ))}
        </div>
      </div>

      <OfcCatalog series={series} />
      <p style={{ ...pStyle, marginTop: 18, fontSize: 13.5 }}>
        Stok per {OFC_STOCK_AS_OF} dan bisa berubah, jadi kami cek ulang lewat WhatsApp sebelum pesanan diproses. Harga OFC adalah harga per karakter
        pilihan.
      </p>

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

      <h2 className="font-display" style={h2Style}>
        Bagaimana cara beli OFC?
      </h2>
      <ol style={{ margin: "0 0 14px", paddingLeft: 22, fontSize: 15.5, lineHeight: 1.8, color: "var(--muted)", maxWidth: "72ch" }}>
        <li>Cari karakternya, atau saring daftar di atas per IP dan seri.</li>
        <li>
          Mau satu karakter saja? Klik Beli OFC. WhatsApp terbuka dengan format pesanan yang sudah berisi seri, karakter, dan harganya, tinggal isi nama
          dan cara ambil.
        </li>
        <li>
          Mau beberapa karakter sekaligus, atau digabung dengan blind box segel dari katalog? Klik ikon keranjang di setiap karakter, lalu{" "}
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
