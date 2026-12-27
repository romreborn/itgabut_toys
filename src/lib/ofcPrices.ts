import { supabase } from "@/lib/supabaseClient";

/**
 * Admin-set OFC prices from `ofc_prices`, keyed by `ofcCartKey`. Usable from Server Components
 * and the browser cart (anon read). Any error, including the table not existing yet, returns no
 * overrides so the sheet prices in `@/data/ofc` still apply.
 */
export async function getOfcPrices(): Promise<Record<string, number>> {
  const { data, error } = await supabase.from("ofc_prices").select("key,price");
  if (error) {
    console.error("getOfcPrices:", error.message);
    return {};
  }
  return Object.fromEntries((data as { key: string; price: number }[]).map((r) => [r.key, r.price]));
}
