"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/lib/adminSession";
import { OFC_SERIES, ofcCartKey, type OfcSeries } from "@/data/ofc";

/**
 * Server Actions can be invoked by POSTing their id to any route, not only /admin, so the
 * middleware's /admin matcher does not cover them: check the session here too.
 */
async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token || !(await verifyAdminSession(token))) redirect("/admin/login");
}

/** Show the problem on /admin/ofc instead of crashing into the error page. */
function fail(seriesId: string, message: string): never {
  redirect(`/admin/ofc?err=${encodeURIComponent(`${seriesById(seriesId).name}: ${message}`)}`);
}

function seriesById(id: string): OfcSeries {
  const series = OFC_SERIES.find((s) => s.id === id);
  if (!series) throw new Error("Seri OFC tidak ditemukan.");
  return series;
}

/** "89.900", "Rp 89900" and "89900" all mean 89900. Empty = not set. */
function parsePrice(v: FormDataEntryValue | null, label: string): number | null {
  const digits = String(v ?? "").replace(/[^0-9]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  if (n < 1000 || n > 50_000_000) throw new Error(`Harga ${label} tidak masuk akal: ${String(v)}`);
  return n;
}

function refresh(series: OfcSeries) {
  revalidatePath("/ofc");
  if (series.productSlug) revalidatePath(`/produk/${series.productSlug}`);
  revalidatePath("/admin/ofc");
}

export async function saveOfcPricesAction(formData: FormData) {
  await requireAdmin();
  const series = seriesById(String(formData.get("seriesId") || ""));
  const now = new Date().toISOString();

  const upserts: { key: string; price: number; updatedAt: string }[] = [];
  const deletes: string[] = [];
  try {
    const all = parsePrice(formData.get("all"), "semua karakter");
    for (const item of series.items) {
      const key = ofcCartKey(series, item);
      const price = all ?? parsePrice(formData.get(key), item.name);
      if (price === null) continue;
      // The sheet price needs no row; deleting keeps the table to real overrides only.
      if (price === item.price) deletes.push(key);
      else upserts.push({ key, price, updatedAt: now });
    }
  } catch (e) {
    fail(series.id, (e as Error).message);
  }

  if (upserts.length) {
    const { error } = await supabaseAdmin.from("ofc_prices").upsert(upserts, { onConflict: "key" });
    if (error) fail(series.id, `Gagal menyimpan harga: ${error.message}`);
  }
  if (deletes.length) {
    const { error } = await supabaseAdmin.from("ofc_prices").delete().in("key", deletes);
    if (error) fail(series.id, `Gagal menyimpan harga: ${error.message}`);
  }

  refresh(series);
  redirect(`/admin/ofc?saved=${series.id}#${series.id}`);
}

export async function resetOfcPricesAction(seriesId: string) {
  await requireAdmin();
  const series = seriesById(seriesId);
  const { error } = await supabaseAdmin
    .from("ofc_prices")
    .delete()
    .in("key", series.items.map((i) => ofcCartKey(series, i)));
  if (error) fail(series.id, `Gagal mengembalikan harga: ${error.message}`);
  refresh(series);
  redirect(`/admin/ofc?saved=${series.id}#${series.id}`);
}
