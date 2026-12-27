/**
 * OFC (Open For Check) stock: blind boxes already opened to confirm which character is inside,
 * sold per character at the "pick a character" price. Shown on /ofc and, for series that have a
 * product in the catalog, as a "Beli OFC" box on that product's page.
 *
 * From the owner's sheet "Stok-Karakter-Blindbox-20261225". `productSlug` is null for series
 * with no matching catalog product; those still list on /ofc.
 */
import { rupiah } from "@/lib/format";

export const OFC_STOCK_AS_OF = "25 Desember 2026";

export interface OfcItem {
  name: string;
  secret?: boolean;
  stock: number;
  /** Rupiah, as quoted by the owner; the store-wide catalog discount does not apply. */
  price: number;
}

export interface OfcSeries {
  /** Anchor on /ofc. */
  id: string;
  name: string;
  /** Same value as the catalog product `ip`, used for the IP filter on /ofc. */
  ip: string;
  productSlug: string | null;
  items: OfcItem[];
}

export const OFC_SERIES: OfcSeries[] = [
  {
    id: "jurassic-world-ts03",
    ip: "Jurassic World",
    name: "Blokees Jurassic World Terraventure TS03",
    productSlug: "jurassic-world-terraventure-ts03-65",
    items: [
      { name: "Indoraptor Secret", secret: true, stock: 1, price: 97900 },
    ],
  },
  {
    id: "jurassic-world-ts04",
    ip: "Jurassic World",
    name: "Blokees Jurassic World Terraventure TS04",
    productSlug: "jurassic-world-terraventure-ts04-4",
    items: [
      { name: "Allosaurus", stock: 1, price: 39000 },
      { name: "Allosaurus Skeleton", stock: 2, price: 38900 },
      { name: "Atrociraptor Ghost", stock: 2, price: 38900 },
      { name: "Giganotosaurus", stock: 1, price: 38900 },
      { name: "Giganotosaurus Skeleton", stock: 2, price: 38900 },
      { name: "Observation Tower", stock: 4, price: 32900 },
      { name: "Pyroraptor", stock: 1, price: 50900 },
      { name: "Pyroraptor Hologram", stock: 1, price: 39000 },
      { name: "Rescue Helicopter", stock: 2, price: 38900 },
      { name: "Sinoceratops", stock: 2, price: 38900 },
      { name: "Tyrannosaurus Rex", stock: 1, price: 38900 },
      { name: "Giganotosaurus Secret", secret: true, stock: 1, price: 97900 },
      { name: "Tyrannosaurus Rex Bronze", secret: true, stock: 1, price: 97900 },
    ],
  },
  {
    id: "jurassic-world-ts05",
    ip: "Jurassic World",
    name: "Blokees Jurassic World Terraventure TS05",
    productSlug: "jurassic-world-terraventure-ts05",
    items: [
      { name: "Baby Baryonyx with Cage", stock: 1, price: 49900 },
      { name: "Baby Carnotaurus with Cage", stock: 2, price: 38900 },
      { name: "Baby Lystrosaurus with Cage", stock: 2, price: 38900 },
      { name: "Baryonyx", stock: 2, price: 38900 },
      { name: "Carnotaurus", stock: 2, price: 38900 },
      { name: "Carnotaurus Hologram", stock: 1, price: 44900 },
      { name: "Dimetrodon", stock: 2, price: 38900 },
      { name: "Quetzalcoatlus", stock: 1, price: 38900 },
      { name: "Quetzalcoatlus Skull", stock: 2, price: 38900 },
      { name: "Stegosaurus", stock: 2, price: 38900 },
      { name: "Therizinosaurus Skeleton", stock: 2, price: 38900 },
      { name: "Quetzalcoatlus Secret", secret: true, stock: 1, price: 97900 },
      { name: "Therizinosaurus Secret", secret: true, stock: 1, price: 97900 },
    ],
  },
  {
    id: "marvel-cc-lite-01",
    ip: "Marvel",
    name: "Blokees Marvel Champion Class Lite 01 Spider-Man: Brand New Day",
    productSlug: "marvel-hero-cc-lite01-39",
    items: [
      { name: "Tarantula", stock: 2, price: 109000 },
    ],
  },
  {
    id: "marvel-cc-lite-02",
    ip: "Marvel",
    name: "Blokees Marvel Champion Class Lite 02 Avengers Endgame",
    productSlug: "marvel-hero-cc-lite02-avengers-12",
    items: [
      { name: "Black Widow", stock: 6, price: 129900 },
      { name: "Iron Man", stock: 1, price: 229000 },
      { name: "Professor Hulk", stock: 3, price: 139000 },
      { name: "Scarlet Witch", stock: 1, price: 159000 },
      { name: "Thor", stock: 5, price: 159000 },
      { name: "War Machine", stock: 4, price: 159000 },
    ],
  },
  {
    id: "marvel-cc-lite-03",
    ip: "Marvel",
    name: "Blokees Marvel Champion Class Lite 03 Avengers: Doomsday Vol. 1",
    productSlug: "marvel-champion-class-lite-03-avengers-doomsday-vol-1",
    items: [
      { name: "Beast", stock: 5, price: 159000 },
      { name: "Mr. Fantastic", stock: 6, price: 159000 },
      { name: "Sam Wilson", stock: 5, price: 149000 },
      { name: "Yelena", stock: 7, price: 129000 },
    ],
  },
  {
    id: "naruto-gv-04",
    ip: "Naruto",
    name: "Blokees Naruto Shippuden Galaxy Version 04 War Begins",
    productSlug: "naruto-galaxy-version04-war-begins-67",
    items: [
      { name: "Guy", stock: 4, price: 76900 },
      { name: "Haku", stock: 2, price: 65900 },
      { name: "Kakashi Hatake", stock: 1, price: 95000 },
      { name: "Obito", stock: 3, price: 104900 },
      { name: "Sakura", stock: 4, price: 76900 },
      { name: "Sasuke Uchiha", stock: 1, price: 180000 },
      { name: "Zabuza Momochi", stock: 1, price: 100000 },
      { name: "Zetsu", stock: 4, price: 76900 },
    ],
  },
  {
    id: "saint-seiya-gv-05",
    ip: "Saint Seiya",
    name: "Blokees Saint Seiya Galaxy Version 05 The Hades Invasion",
    productSlug: "saint-seiya-galaxy-version-gv-05-the-hades-invasion-254",
    items: [
      { name: "Aries Shion (Surplice)", stock: 1, price: 89900 },
      { name: "Cancer Deathmask (Surplice)", stock: 1, price: 89900 },
      { name: "Cygnus Hyoga (Final Bronze Cloth)", stock: 1, price: 89900 },
      { name: "Deep Niobe", stock: 1, price: 89900 },
      { name: "Dragon Shiryu (Final Bronze Cloth)", stock: 1, price: 89900 },
      { name: "Hydra Ichi", stock: 1, price: 89900 },
      { name: "Kanon (Casual Outfit)", stock: 1, price: 89900 },
      { name: "Pandora", stock: 1, price: 89900 },
      { name: "Pisces Aphrodite (Surplice)", stock: 1, price: 89900 },
    ],
  },
  {
    id: "toy-story-elite-01",
    ip: "Toy Story",
    name: "Blokees Toy Story Elite Version 01",
    productSlug: "toy-story-elite-version-01-56",
    items: [
      { name: "Alien", stock: 2, price: 149900 },
      { name: "Bullseye", stock: 1, price: 159000 },
      { name: "Buzz", stock: 2, price: 149900 },
      { name: "Jessie", stock: 1, price: 199000 },
      { name: "Rex", stock: 1, price: 159000 },
    ],
  },
  {
    id: "toy-story-daadoos-art-01",
    ip: "Toy Story",
    name: "Blokees Toy Story daadoos Art 01 Heartful Playtime",
    productSlug: null,
    items: [
      { name: "Alien", stock: 3, price: 164900 },
      { name: "Buzz", stock: 1, price: 139900 },
      { name: "Forky", stock: 4, price: 119900 },
      { name: "Jessie", stock: 2, price: 189900 },
      { name: "Lilypad", stock: 4, price: 119900 },
      { name: "Woody", stock: 4, price: 119900 },
    ],
  },
  {
    id: "toy-story-daadoos-mate-01",
    ip: "Toy Story",
    name: "Blokees Toy Story daadoos Mate 01 Plushie Memories",
    productSlug: null,
    items: [
      { name: "Alien", stock: 7, price: 139900 },
      { name: "Buzz", stock: 5, price: 239000 },
      { name: "Forky", stock: 9, price: 139900 },
      { name: "Jessie", stock: 9, price: 99900 },
      { name: "Lilypad", stock: 8, price: 139900 },
      { name: "Woody", stock: 8, price: 139900 },
    ],
  },
  {
    id: "transformers-dv-08",
    ip: "Transformers",
    name: "Blokees Transformers Defender Version 08 (5,5 cm)",
    productSlug: "transformers-dv08-galaxy-shining-5-5cm-38",
    items: [
      { name: "Arcee", stock: 1, price: 29900 },
      { name: "Drift", stock: 1, price: 29900 },
      { name: "SG Goldbug", stock: 1, price: 29900 },
      { name: "Star Optimus Prime Trailer", stock: 1, price: 29900 },
      { name: "Super Megatron Vehicle", stock: 1, price: 29900 },
      { name: "Tarn", stock: 1, price: 29900 },
      { name: "Windblade", stock: 1, price: 29900 },
      { name: "Super Megatron", secret: true, stock: 1, price: 74900 },
    ],
  },
  {
    id: "transformers-gv-12",
    ip: "Transformers",
    name: "Blokees Transformers Galaxy Version 12 The Kings",
    productSlug: null,
    items: [
      { name: "Armada Starscream", stock: 1, price: 89900 },
      { name: "Blaster (w/ Eject)", stock: 1, price: 89900 },
      { name: "Cosmos", stock: 1, price: 89900 },
      { name: "Gears", stock: 1, price: 89900 },
      { name: "Huffer", stock: 1, price: 89900 },
      { name: "IDW Megatron (Stealth)", stock: 1, price: 89900 },
      { name: "IDW Optimus Prime", stock: 1, price: 89900 },
      { name: "Rodpod", stock: 1, price: 89900 },
      { name: "Windblade", stock: 1, price: 89900 },
    ],
  },
  {
    id: "ultraman-gvs-01",
    ip: "Ultraman",
    name: "Blokees Ultraman GVS 01 (Mobile Version) Blazar's Starlight",
    productSlug: "ultraman-gvs-01-mobile-version-blazar-s-starlight-249",
    items: [
      { name: "Agent Adad", stock: 1, price: 89900 },
      { name: "Ultraman Suit", stock: 1, price: 89900 },
      { name: "Ultraman Suit Ver. 7", stock: 1, price: 89900 },
    ],
  },
  {
    id: "ultraman-gvs-02",
    ip: "Ultraman",
    name: "Blokees Ultraman GVS 02",
    productSlug: "ultraman-gvs-02-72",
    items: [
      { name: "Alien Raybeak", stock: 4, price: 76900 },
      { name: "Golza", stock: 4, price: 76900 },
      { name: "Guts Member", stock: 4, price: 76900 },
      { name: "Kyrieloid", stock: 3, price: 69000 },
      { name: "Ultraman Exceed X Beta Spark Armor", stock: 2, price: 180000 },
      { name: "Ultraman Tiga Multi Type", stock: 1, price: 130000 },
      { name: "Ultraman Tiga Sky Type", stock: 4, price: 76900 },
      { name: "Ultraman Trigger Multi Type", stock: 3, price: 104900 },
      { name: "Ultraman X", stock: 4, price: 76900 },
    ],
  },
  {
    id: "ultraman-gvs-03",
    ip: "Ultraman",
    name: "Blokees Ultraman GVS 03 Blazing Courage",
    productSlug: "ultraman-gvs-03-blazing-courage-26",
    items: [
      { name: "Alien Zarab", stock: 4, price: 76900 },
      { name: "E.G.I.S Member", stock: 1, price: 99000 },
      { name: "Ultraman Fuma", stock: 2, price: 99000 },
      { name: "Ultraman Joneus", stock: 2, price: 69000 },
      { name: "Ultraman Titas", stock: 3, price: 99000 },
      { name: "Ultraman Tregear Early Style", stock: 3, price: 89000 },
    ],
  },
  {
    id: "ultraman-svs-01",
    ip: "Ultraman",
    name: "Blokees Ultraman Shining Version S 01 Light of the Ancient Era",
    productSlug: "shining-version-s-01-light-of-the-ancient-era-55",
    items: [
      { name: "Ultraman Geed Galaxy Rising", stock: 1, price: 139900 },
      { name: "Ultraman Tiga Multi Type", stock: 1, price: 174900 },
      { name: "Ultraman Trigger Power Type", stock: 1, price: 139900 },
      { name: "Ultraman Z Alpha Edge", stock: 1, price: 139900 },
    ],
  },
  {
    id: "wheels-batman-e01",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Batman E01 Gotham Velocity",
    productSlug: "blokees-wheels-batman-e01-gotham-velocity-53",
    items: [
      { name: "Arkham Asylum Batmobile", stock: 2, price: 89900 },
      { name: "Batman Comic #311 Batmobile", stock: 2, price: 89900 },
      { name: "Batman Movie 1989 Batmobile", stock: 2, price: 89900 },
      { name: "The Animated Series 1992 Batmobile", stock: 1, price: 98000 },
      { name: "The Batman 2022 Batmobile", stock: 1, price: 94000 },
      { name: "White Knight Batmobile", stock: 2, price: 89900 },
    ],
  },
  {
    id: "wheels-batman-e02",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Batman E02 The Dark Knight",
    productSlug: "blokees-wheels-batman-e02-30",
    items: [
      { name: "1941 Detective Comics Batmobile", stock: 1, price: 89900 },
      { name: "1997 Movie Batmobile", stock: 1, price: 89900 },
      { name: "Danger Girl Batmobile", stock: 1, price: 89900 },
      { name: "Rebirth Batmobile", stock: 1, price: 89900 },
      { name: "The New Adventures of Batman Batmobile", stock: 1, price: 89900 },
      { name: "The Dark Knight Batmobile (Secret Edition)", secret: true, stock: 1, price: 224900 },
    ],
  },
  {
    id: "wheels-transformers-c03",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Transformers C03 Wreck'N Rule 2",
    productSlug: "blokees-wheels-transformers-c03-blindbox-64",
    items: [
      { name: "Alpha Trion", stock: 2, price: 49900 },
      { name: "Arcee", stock: 2, price: 49900 },
      { name: "Drift", stock: 1, price: 36900 },
      { name: "Grimlock", stock: 2, price: 49900 },
      { name: "Kup", stock: 2, price: 49900 },
      { name: "Lockdown", stock: 1, price: 49900 },
      { name: "Sideswipe", stock: 2, price: 49900 },
      { name: "Smokescreen", stock: 1, price: 50000 },
      { name: "Springer Attack Helicopter Mode", stock: 1, price: 49900 },
      { name: "Wildrider", stock: 1, price: 79000 },
      { name: "Lockdown (Radiant Edition)", secret: true, stock: 1, price: 99900 },
      { name: "Springer Attack Helicopter Mode (Hologram Edition)", secret: true, stock: 1, price: 99900 },
    ],
  },
  {
    id: "wheels-transformers-c04",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Transformers C04 Heart of the Ark",
    productSlug: "blokees-wheels-transformers-c04-blindbox-37",
    items: [
      { name: "Classics Cliffjumper", stock: 2, price: 49900 },
      { name: "G1 Full-Tilt", stock: 1, price: 36900 },
      { name: "G1 Impactor", stock: 2, price: 49900 },
      { name: "G1 Ironhide", stock: 1, price: 36900 },
      { name: "G1 Ratchet", stock: 1, price: 36900 },
      { name: "G1 Road Grabber", stock: 1, price: 39900 },
      { name: "G1 Tracks", stock: 1, price: 36900 },
      { name: "G1 Wheeljack", stock: 1, price: 39000 },
      { name: "Animated Soundwave (Radiant Edition)", secret: true, stock: 1, price: 99900 },
    ],
  },
  {
    id: "wheels-transformers-c05",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Transformers C05 Spark of Legacy",
    productSlug: "blokees-wheels-transformers-c05-spark-of-legacy",
    items: [
      { name: "Beachcomber", stock: 2, price: 49900 },
      { name: "Bonecrusher", stock: 2, price: 49900 },
      { name: "Crankcase", stock: 2, price: 49900 },
      { name: "Hoist", stock: 2, price: 49900 },
      { name: "Hotrod G1", stock: 1, price: 49900 },
      { name: "Jolt", stock: 2, price: 49900 },
      { name: "Longhaul", stock: 2, price: 49900 },
      { name: "Ruckus", stock: 2, price: 49900 },
      { name: "Skids", stock: 2, price: 49900 },
      { name: "Skylynx", stock: 1, price: 89900 },
      { name: "Trailbreaker", stock: 1, price: 49900 },
      { name: "Hotrod G1 Hologram", secret: true, stock: 1, price: 99900 },
      { name: "SG Ultra Magnus", secret: true, stock: 1, price: 124900 },
    ],
  },
  {
    id: "wheels-ultraman-c03",
    ip: "Blokees Wheels",
    name: "Blokees Wheels Ultraman C03 Light & Shadow Clash",
    productSlug: "blokees-wheels-ultraman-c03-light-shadow-clash-8",
    items: [
      { name: "Dark Lugiel", stock: 1, price: 89000 },
      { name: "Eleking", stock: 2, price: 49900 },
      { name: "King Joe", stock: 2, price: 49900 },
      { name: "Ultraman Tiga Power Type", stock: 2, price: 49900 },
      { name: "Ultraman Tiga Sky Type", stock: 2, price: 49900 },
      { name: "Ultraman Victory", stock: 2, price: 49900 },
      { name: "Ultraman Zero Strong Corona", stock: 1, price: 59000 },
      { name: "Ultraman X Secret", secret: true, stock: 1, price: 99000 },
    ],
  },
];

export function ofcSeriesFor(productSlug: string): OfcSeries | undefined {
  return OFC_SERIES.find((s) => s.productSlug === productSlug);
}

/** "Beli OFC" WhatsApp message: the item is filled in, the buyer completes their name and delivery choice. */
export function ofcOrderMessage(series: OfcSeries, item: OfcItem): string {
  const character = item.secret && !/secret/i.test(item.name) ? `${item.name} (Secret)` : item.name;
  return [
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
  ].join("\n");
}

/** Applies admin-set prices (`ofc_prices`, keyed by `ofcCartKey`) over the sheet prices. */
export function withOfcPrices<T extends OfcSeries>(series: T[], prices: Record<string, number>): T[] {
  return series.map((s) => ({ ...s, items: s.items.map((i) => (prices[ofcCartKey(s, i)] ? { ...i, price: prices[ofcCartKey(s, i)] } : i)) }));
}

export function ofcMinPrice(series: OfcSeries): number {
  return Math.min(...series.items.map((i) => i.price));
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Cart line key for one OFC character. The "ofc:" prefix keeps it apart from product slugs. */
export function ofcCartKey(series: OfcSeries, item: OfcItem): string {
  return `ofc:${series.id}:${slugify(item.name)}`;
}

export function isOfcCartKey(key: string): boolean {
  return key.startsWith("ofc:");
}

export function ofcFromCartKey(key: string): { series: OfcSeries; item: OfcItem } | null {
  const [, seriesId, itemKey] = key.split(":");
  const series = OFC_SERIES.find((s) => s.id === seriesId);
  const item = series?.items.find((i) => slugify(i.name) === itemKey);
  return series && item ? { series, item } : null;
}
