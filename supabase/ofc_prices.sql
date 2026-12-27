-- Admin-set OFC (Open For Check) prices, edited at /admin/ofc. The character list and the
-- default price live in src/data/ofc.ts (from the owner's stock sheet); a row here replaces
-- that default for one character. "key" is the cart key from ofcCartKey(), e.g.
-- "ofc:saint-seiya-gv-05:pandora". No row = the sheet price applies.
create table if not exists ofc_prices (
  "key" text primary key,
  price integer not null check (price > 0),
  "updatedAt" timestamptz not null default now()
);

-- The storefront (server pages and the browser cart, both on the anon key) only reads.
-- Writes come from /admin/ofc through the service role, which bypasses RLS.
alter table ofc_prices enable row level security;
drop policy if exists "ofc_prices public read" on ofc_prices;
create policy "ofc_prices public read" on ofc_prices for select to anon, authenticated using (true);

notify pgrst, 'reload schema';
