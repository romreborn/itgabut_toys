/**
 * Products on promo: these sell at PROMO_RATE instead of the store-wide DISCOUNT_RATE
 * (see `@/lib/format`) and show up under the catalog's "Promo" filter.
 *
 * From the owner's supplier stock list of 21 Dec 2026; the comment is the supplier SKU.
 * Supplier rows that have no product in the database were skipped.
 */
/** Last day of the promo, inclusive (WIB). After it the products fall back to the normal discount. */
export const PROMO_UNTIL = "2026-12-22";
const PROMO_END = new Date(`${PROMO_UNTIL}T23:59:59+07:00`).getTime();

export function isPromo(slug: string, now = Date.now()): boolean {
  return now <= PROMO_END && PROMO_SLUGS.has(slug);
}

export const PROMO_SLUGS: ReadonlySet<string> = new Set([
  "marvel-champion-class-lite-03-avengers-doomsday-vol-1", // 81186
  "transformers-sv-05-62", // 71125
  "transformers-cc-05-optimus-primal-235", // 71145
  "transformers-cc-07-arcee-234", // 71152
  "ultraman-gvs-01-mobile-version-blazar-s-starlight-249", // 71271
  "ultraman-classic-theme-version-s-the-battle-against-the-master-of-darkness-42", // 73011
  "ultraman-gvs-02-72", // 73122
  "ultraman-gvs-03-blazing-courage-26", // 73123
  "hatsune-miku-fantastics-edition-sakura-miku-94", // 73507
  "fantastics-series-hatsune-miku-vivid-echoes-93", // 73530
  "hatsune-miku-vb01-terrace-party-92", // 73531
  "fantastics-series-hatsune-miku-mikuwithyou2025-91", // 73533
  "hatsune-miku-serendipity-edition-90", // 73536
  "blokees-daalamode-series-sakura-miku-74", // 73540
  "evangelion-action-edition-production-model-custom-type-08-31", // 73545
  "fantastics-series-evangelion-rei-ayanami-plug-suit-50", // 73562
  "fantastics-series-evangelion-mari-makinami-illustrious-plug-suit-51", // 73563
  "zootopia-daadoos-fun-01-cute-buddy-channel", // 73811 (supplier: Cute Sleuth Key)
  "marvel-heros-championclass-cc09-peni-parker-sp-dr-suit-128", // 73925
  "pdq-box-pokemon-classic-edition-cv-s-03-1-pdq-isi-6-sku-berbeda-169", // 74021
  "saint-seiya-galaxy-version-gv-03-181", // 75033
  "naruto-figures-cc01-boruto-uzumaki-155", // 75601
  "blokees-wheels-ultraman-c01-galaxy-power-76", // 75605
  "blokees-wheels-transformers-c04-blindbox-37", // 75610
  "blokees-wheels-transformers-ct02-sg-optimus-prime-only-58", // 75611
  "daalamode-o-series-evangelion-miracle-link-25", // 75630
  "blokees-wheels-transformers-c02-77", // 75679
  "blokees-wheels-batman-e01-gotham-velocity-53", // 75680
  "blokees-wheels-ultraman-c02-27", // 75682
  "daalamode-q-series-hatsune-miku-mikuwithyou-88", // 75700
  "dc-dv03-arkham-chaos-prologue-36", // 75703
  "toy-story-elite-version-01-56", // 75933
  "marvle-cc08-rocket-raccoon-129", // 81120
  "marvel-hero-championclass-cc15-anti-venom-19", // 81127 (supplier: CC14 Anti Venom)
  "marvel-hero-cc-lite01-39", // 81160
  "transformers-gv-02-sos-214", // 71102
  "transformers-gv-03-the-autobot-run-213", // 71103
  "transformers-gv-04-fractured-space-time-212", // 71104
  "ultraman-gv-12-blazar-s-starlight-253", // 73112
  "ultraman-gv-15-hybrid-evolution-252", // 73115
  "ultraman-gv-16-fusion-and-rebirth-251", // 73116
  "blokees-figures-precool-minions-01-bob-the-fruit-keeper-141", // 74835
  "blokees-figures-precool-minions-02-otto-the-fruit-handler-142", // 74836
  "blokees-figures-precool-minions-03-stuart-the-jelly-maker-143", // 74837
  "blokees-figures-precool-minions-04-kevin-the-jelly-taster-144", // 74838
  "blokees-figures-precool-minions-05-carl-ol-anchor-145", // 74851
  "blokees-figures-precool-minions-06-stuat-dancer-146", // 74852
  "blokees-figures-precool-minions-07-kevin-singer-147", // 74853
  "blokees-figures-precool-minions-08-phil-dj-148", // 74854
  "blokees-figures-saint-seiya-galaxy-version-gv-01-the-legacy-of-sagittarius-183", // 75001
  "marvel-infinity-saga-gv-01-super-alliance-126", // 81110
  "hero-infinity-amv-01-monkey-king-101", // 85001
  "hero-infinity-amv-03-nezha-102", // 85003
  "hero-infinity-amv-15-zhangfei-106", // 85021
  "hero-infinity-amv-17-lvbu-battle-suit-108", // 85024
  "hero-infinity-amv-18-machao-battle-suit-109", // 85025
  "hero-infinity-amv-19-huangzhong-battle-suit-110", // 85030
  "hero-infinity-amv-20-six-eared-macaque-battle-suit-111", // 85031
  "hero-infinity-amv-22-zhu-ge-liang-battle-suit-113", // 85033
  "hero-infinity-amv-26-sha-wujing-battle-suit-116", // 85039
  "hero-infinity-wv-08-rival-ambitions-99", // 85068
  "hero-infinity-wv-09-skyward-dragon-100", // 85069
  "hero-infinity-wv-10-chu-han-saga-57", // 85070
]);
