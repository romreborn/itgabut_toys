import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { OFC_SERIES, OFC_STOCK_AS_OF, ofcCartKey } from "@/data/ofc";
import { adminStyles as s } from "../../adminStyles";
import { resetOfcPricesAction, saveOfcPricesAction } from "./actions";

export const dynamic = "force-dynamic";

const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export default async function AdminOfcPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string; err?: string }> }) {
  const { q, saved, err } = await searchParams;
  const { data, error } = await supabaseAdmin.from("ofc_prices").select("key,price,updatedAt");
  const prices = new Map((data ?? []).map((r: { key: string; price: number }) => [r.key, r.price]));

  const needle = (q || "").trim().toLowerCase();
  const list = needle
    ? OFC_SERIES.filter((x) => `${x.name} ${x.ip} ${x.items.map((i) => i.name).join(" ")}`.toLowerCase().includes(needle))
    : OFC_SERIES;
  const savedSeries = OFC_SERIES.find((x) => x.id === saved);

  return (
    <div style={s.page}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
        <h1 style={{ ...s.h1, margin: 0 }}>Harga OFC ({OFC_SERIES.length} seri)</h1>
        <Link href="/ofc" target="_blank" style={{ ...s.buttonGhost, textDecoration: "none", display: "inline-block" }}>
          Lihat halaman OFC
        </Link>
      </div>
      <p style={{ margin: "0 0 18px", fontSize: 13.5, lineHeight: 1.6, color: "#8A7263", maxWidth: "80ch" }}>
        Harga default diambil dari sheet stok {OFC_STOCK_AS_OF}. Ubah harga per karakter, atau isi &quot;Samakan semua&quot; untuk memberi satu harga ke
        seluruh karakter di seri itu. Harga baru langsung dipakai di halaman /ofc, halaman produk, template WhatsApp, dan keranjang. Daftar karakter
        dan stok masih mengikuti sheet.
      </p>

      {error && (
        <div style={{ ...s.card, borderColor: "#C9490F", background: "#FFE7D6", marginBottom: 18, boxShadow: "none" }}>
          <strong>Tabel harga OFC belum siap.</strong> Jalankan isi file <code>supabase/ofc_prices.sql</code> di Supabase SQL Editor, lalu muat ulang
          halaman ini. Sampai itu, situs memakai harga dari sheet. ({error.message})
        </div>
      )}
      {err && (
        <div style={{ ...s.card, borderColor: "#C9490F", background: "#FFE7D6", marginBottom: 18, boxShadow: "none", padding: "12px 16px" }}>
          <strong>Harga belum tersimpan.</strong> {err}
        </div>
      )}
      {savedSeries && (
        <div style={{ ...s.card, borderColor: "#3A5A2A", background: "#DCEBD2", marginBottom: 18, boxShadow: "none", padding: "12px 16px" }}>
          Harga {savedSeries.name} tersimpan.
        </div>
      )}

      <form style={{ marginBottom: 20, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        <input type="search" name="q" defaultValue={q || ""} placeholder="Cari seri atau karakter…" style={{ ...s.input, marginBottom: 0, maxWidth: 340 }} />
        <button type="submit" style={s.button}>
          Cari
        </button>
        {q && (
          <Link href="/admin/ofc" style={{ ...s.buttonGhost, textDecoration: "none", display: "inline-block" }}>
            Reset
          </Link>
        )}
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {list.map((series) => {
          const changed = series.items.filter((i) => prices.has(ofcCartKey(series, i))).length;
          return (
            <form key={series.id} id={series.id} action={saveOfcPricesAction} style={{ ...s.card, padding: 0, overflow: "hidden", scrollMarginTop: 20 }}>
              <input type="hidden" name="seriesId" value={series.id} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "2px solid #2E1A10", background: "#FFF3E9" }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15.5 }}>{series.name}</div>
                  <div style={{ fontSize: 12.5, color: "#8A7263", marginTop: 2 }}>
                    {series.ip} · {series.items.length} karakter
                    {changed > 0 && <span style={{ color: "#EE6A26", fontWeight: 700 }}> · {changed} harga diubah</span>}
                    {series.productSlug && (
                      <>
                        {" · "}
                        <Link href={`/admin/products/${series.productSlug}`} style={{ color: "#EE6A26", fontWeight: 700 }}>
                          produk
                        </Link>
                      </>
                    )}
                  </div>
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, fontWeight: 700 }}>
                  Samakan semua
                  <input name="all" inputMode="numeric" placeholder="mis. 89900" style={{ ...s.input, marginBottom: 0, width: 130, padding: 8 }} />
                </label>
              </div>
              <div style={{ overflow: "auto" }}>
                <table style={{ ...s.table, minWidth: 560 }}>
                  <thead>
                    <tr>
                      <th style={s.th}>Karakter</th>
                      <th style={{ ...s.th, textAlign: "right" }}>Stok</th>
                      <th style={{ ...s.th, textAlign: "right" }}>Harga sheet</th>
                      <th style={{ ...s.th, width: 170 }}>Harga OFC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {series.items.map((item) => {
                      const key = ofcCartKey(series, item);
                      const current = prices.get(key);
                      return (
                        <tr key={key}>
                          <td style={s.td}>
                            <span style={{ fontWeight: 700 }}>{item.name}</span>
                            {item.secret && (
                              <span style={{ marginLeft: 8, padding: "2px 7px", borderRadius: 6, fontSize: 10.5, fontWeight: 800, background: "#2E1A10", color: "#FFC93C" }}>
                                SECRET
                              </span>
                            )}
                          </td>
                          <td style={{ ...s.td, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{item.stock}</td>
                          <td style={{ ...s.td, textAlign: "right", color: "#8A7263", fontVariantNumeric: "tabular-nums" }}>{rp(item.price)}</td>
                          <td style={s.td}>
                            <input
                              name={key}
                              inputMode="numeric"
                              defaultValue={String(current ?? item.price)}
                              aria-label={`Harga OFC ${item.name}`}
                              style={{ ...s.input, marginBottom: 0, padding: 8, fontWeight: 700, borderColor: current !== undefined ? "#EE6A26" : "#2E1A10" }}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end", padding: "14px 18px" }}>
                {changed > 0 && (
                  <button type="submit" formAction={resetOfcPricesAction.bind(null, series.id)} formNoValidate style={s.buttonGhost}>
                    Kembalikan ke harga sheet
                  </button>
                )}
                <button type="submit" style={s.button}>
                  Simpan harga
                </button>
              </div>
            </form>
          );
        })}
        {list.length === 0 && <p style={{ color: "#8A7263" }}>Tidak ada seri atau karakter yang cocok dengan &quot;{q}&quot;.</p>}
      </div>
    </div>
  );
}
