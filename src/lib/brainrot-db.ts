type Note = { name: string; note: string };
type Status = "confirmed" | "expected" | "unconfirmed";

export type LuckyBlockFamily = "standard" | "admin-event" | "seasonal" | "special-variant";
export type StealableStatus = "yes" | "no" | "unknown";

export type LuckyBlockDrop = {
  name: string;
  rarity?: string;
  /** Published chance in percent, e.g. 0.05 means 0.05%. Never normalize incomplete tables. */
  chancePct?: number;
  /** Older/community-only chance where a stronger archive says the rate is unknown or conflicting. */
  reportedChancePct?: number;
  /** Base income in cash per second. Omit when unavailable or disputed. */
  incomePerSecond?: number;
  /** Candidate income values kept when sources disagree. */
  incomeCandidates?: number[];
  note?: string;
};

export type LuckyBlockRecord = {
  id: string;
  name: string;
  family: LuckyBlockFamily;
  priceCash?: number;
  priceRobux?: number;
  eventCurrency?: { currency: string; amount: number; note?: string }[];
  priceNotes?: string[];
  obtainMethods: string[];
  availability: string;
  opening: "instant" | "unknown";
  stealable: StealableStatus;
  drops: LuckyBlockDrop[];
  dataStatus: "documented" | "partial" | "conflicted";
  notes: string[];
  sources: string[];
};

const BLOCK_SOURCES = {
  index: "https://steal-a-brainrot.org/lucky-blocks",
  mythic: "https://steal-a-brainrot.org/lucky-blocks/mythic-lucky-block",
  brainrotGod: "https://steal-a-brainrot.org/lucky-blocks/brainrot-god-lucky-block",
  secret: "https://steal-a-brainrot.org/lucky-blocks/secret-lucky-block",
  admin: "https://steal-a-brainrot.org/lucky-blocks/admin-lucky-block",
  taco: "https://steal-a-brainrot.org/lucky-blocks/taco-lucky-block",
  losTaco: "https://steal-a-brainrot.org/lucky-blocks/los-taco-blocks",
  los: "https://steal-a-brainrot.org/lucky-blocks/los-lucky-blocks",
  spooky: "https://steal-a-brainrot.org/lucky-blocks/spooky-lucky-block",
  festive: "https://steal-a-brainrot.org/lucky-blocks/festive-lucky-block",
  heart: "https://steal-a-brainrot.org/lucky-blocks/heart-lucky-block",
  leprechaun: "https://steal-a-brainrot.org/lucky-blocks/leprechaun-lucky-block",
  egg: "https://steal-a-brainrot.org/lucky-blocks/egg-lucky-block",
  octo: "https://steal-a-brainrot.org/lucky-blocks/octo-lucky-block",
  bee: "https://steal-a-brainrot.org/lucky-blocks/bee-lucky-block",
  eclipse: "https://steal-a-brainrot.org/lucky-blocks/eclipse-lucky-block",
  skull: "https://steal-a-brainrot.org/lucky-blocks/skull-lucky-block",
  currentGuide: "https://stealabrainrothelper.com/lucky-blocks",
  update75: "https://stealabrainrot.wiki/wiki/update-log/update-75/",
  update76: "https://steal-a-brainrot.org/events/update-76",
  update77: "https://steal-a-brainrot.org/events/update-77",
  rosterDecember2026: "https://poodadoogaming.com/steal-a-brainrot/brainrots-list",
  rosterMirror: "https://rblxguide.com/games/steal-a-brainrot/brainrots",
  mutationsWiki: "https://stealabrainrot.wiki/wiki/mutations/",
  traitsWiki: "https://stealabrainrot.wiki/wiki/traits/",
  update75Wiki: "https://stealabrainrot.wiki/wiki/update-log/update-75/",
} as const;

/**
 * Catalogue of the 16 Lucky Block entries documented by the current
 * community index as of Dec 3, 2026. This includes the Eclipse wheel prize,
 * which is a special mutated Secret Lucky Block variant with no published
 * opening pool. Prices and availability are historical/event-dependent, not
 * promises that a block is currently for sale.
 *
 * Important data policy:
 * - `chancePct` is used for calculations only when the table is complete.
 * - `reportedChancePct` preserves a community figure when a dated archive says
 *   the underlying chance is unknown or conflicting.
 * - Conflicting incomes/prices are preserved in candidates/notes, not silently
 *   selected. Update-specific balance logs override older character pages.
 */
export const LUCKY_BLOCKS: LuckyBlockRecord[] = [
  {
    id: "mythicLuckyBlock",
    name: "Mythic Lucky Block",
    family: "standard",
    priceCash: 2_500_000,
    priceRobux: 175,
    obtainMethods: ["Shop purchase", "Red Carpet/conveyor spawn", "Red map-path spawn", "Stealing from another base"],
    availability: "Standard / recurring",
    opening: "instant",
    stealable: "yes",
    dataStatus: "documented",
    notes: ["The dedicated guide documents map and conveyor spawns and immediate opening."],
    sources: [BLOCK_SOURCES.mythic, BLOCK_SOURCES.index],
    drops: [
      { name: "Spioniro Golubiro", rarity: "Mythic", chancePct: 37, incomePerSecond: 3_500 },
      { name: "Zibra Zubra Zibralini", rarity: "Mythic", chancePct: 30, incomePerSecond: 6_000 },
      { name: "Tigrilini Watermelini", rarity: "Mythic", chancePct: 20, incomePerSecond: 6_500 },
      { name: "Carrotini Brainini", rarity: "Mythic", chancePct: 10, incomePerSecond: 15_000 },
      { name: "Bananito Bandito", rarity: "Mythic", chancePct: 3, incomePerSecond: 16_500 },
    ],
  },
  {
    id: "brainrotGodLuckyBlock",
    name: "Brainrot God Lucky Block",
    family: "standard",
    priceCash: 15_000_000,
    priceRobux: 599,
    priceNotes: ["A separate older guide lists $25M / 399 Robux; the dedicated block page lists $15M / 599 Robux. Verify the live shop before using a price."],
    obtainMethods: ["Shop purchase", "Map spawn", "Stealing from another base"],
    availability: "Standard / recurring",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["Reward names and chances are documented; price differs between current community references."],
    sources: [BLOCK_SOURCES.brainrotGod, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Tigroligre Frutonni", rarity: "Brainrot God", chancePct: 54, incomePerSecond: 60_000 },
      { name: "Orcalero Orcala", rarity: "Brainrot God", chancePct: 30, incomePerSecond: 100_000 },
      { name: "Bulbito Bandito Traktorito", rarity: "Brainrot God", chancePct: 10, incomePerSecond: 205_000 },
      { name: "Mastodontico Telepiedone", rarity: "Brainrot God", chancePct: 5, incomePerSecond: 275_000 },
      { name: "Pop Pop Sahur", rarity: "Brainrot God", chancePct: 1, incomePerSecond: 295_000 },
    ],
  },
  {
    id: "secretLuckyBlock",
    name: "Secret Lucky Block",
    family: "standard",
    priceCash: 750_000_000,
    priceNotes: ["The ordinary block's cash reference is $750M. Its Robux price is explicitly unverified/conflicting; do not copy the 1,499 or 2,399 Robux claims as confirmed."],
    obtainMethods: ["Shop purchase", "Rare Red Carpet/conveyor spawn", "Stealing from another base"],
    availability: "Standard / recurring, but rare",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["These are the six ordinary Secret Lucky Block drops. Eclipse-mutated Secret Lucky Block is a separate wheel prize with no published drop table."],
    sources: [BLOCK_SOURCES.secret, BLOCK_SOURCES.index, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Torrtuginni Dragonfrutini", rarity: "Secret", chancePct: 74.45, incomePerSecond: 350_000 },
      { name: "Pot Hotspot", rarity: "Secret", chancePct: 21, incomePerSecond: 2_500_000 },
      { name: "Esok Sekolah", rarity: "Secret", chancePct: 3, incomePerSecond: 30_000_000 },
      { name: "Spaghetti Tualetti", rarity: "Secret", chancePct: 1, incomePerSecond: 60_000_000 },
      { name: "La Secret Combinasion", rarity: "Secret", chancePct: 0.5, incomeCandidates: [95_000_000, 125_000_000], note: "Base income is disputed: $95M/s on steal-a-brainrot.org vs $125M/s in the Dec 2 wiki-mirror roster. Do not select one without a current in-game check." },
      { name: "Celestial Pegasus", rarity: "Secret", chancePct: 0.05, incomePerSecond: 175_000_000 },
    ],
  },
  {
    id: "adminLuckyBlock",
    name: "Admin Lucky Block",
    family: "admin-event",
    priceCash: 100_000_000,
    obtainMethods: ["Admin Abuse event", "Sammy's Base/event distribution"],
    availability: "Admin Abuse event; exact availability varies",
    opening: "instant",
    stealable: "no",
    dataStatus: "documented",
    notes: ["The dedicated page says it cannot be stolen. This differs from broad guides that generalize that most blocks can be stolen; use this block-specific record."],
    sources: [BLOCK_SOURCES.admin, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Carloo", rarity: "Epic", chancePct: 34.55, incomePerSecond: 13_500 },
      { name: "Alessio", rarity: "Rare", chancePct: 25, incomePerSecond: 85_000 },
      { name: "Los Bombinitos", rarity: "Epic", chancePct: 20, incomePerSecond: 220_000 },
      { name: "Crabbo Limonetta", rarity: "Rare", chancePct: 10, incomePerSecond: 235_000 },
      { name: "Blackhole Goat", rarity: "God", chancePct: 5, incomePerSecond: 400_000 },
      { name: "Guerriro Digitale", rarity: "God", chancePct: 3, incomePerSecond: 550_000 },
      { name: "67", rarity: "Secret", chancePct: 1.5, incomePerSecond: 7_500_000 },
      { name: "La Grande Combinasion", rarity: "Secret", chancePct: 0.5, incomePerSecond: 10_000_000 },
      { name: "Sammyni Fattini", rarity: "Secret", chancePct: 0.45, incomePerSecond: 70_000_000 },
    ],
  },
  {
    id: "tacoLuckyBlock",
    name: "Taco Lucky Block",
    family: "admin-event",
    priceCash: 50_000_000,
    obtainMethods: ["Taco Tuesday", "Admin Abuse", "Backrooms event"],
    availability: "Taco Tuesday / event rotation",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["A dated block page lists 48.9/30/9/5/4/3/0.1%. An older guide lists a different distribution. These figures are community references, not official live telemetry."],
    sources: [BLOCK_SOURCES.taco, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Chihuanini Taconini", rarity: "Epic", chancePct: 48.9, incomePerSecond: 45_000 },
      { name: "Gattito Tacoto", rarity: "Epic", chancePct: 30, incomePerSecond: 165_000 },
      { name: "Los Tipi Tacos", rarity: "God", chancePct: 9, incomePerSecond: 260_000 },
      { name: "Quesadilla Crocodila", rarity: "Secret", chancePct: 5, incomePerSecond: 3_000_000 },
      { name: "Burrito Bandito", rarity: "Secret", chancePct: 4, incomePerSecond: 4_000_000 },
      { name: "Los Nooo My Hotspotsitos", rarity: "Secret", chancePct: 3, incomePerSecond: 5_500_000 },
      { name: "La Food Combinasion", rarity: "Secret", chancePct: 0.1, incomePerSecond: 90_000_000 },
    ],
  },
  {
    id: "losTacoBlocks",
    name: "Los Taco Blocks",
    family: "admin-event",
    priceCash: 300_000_000,
    obtainMethods: ["Taco Tuesday", "Admin Abuse", "Stealing from another base"],
    availability: "Taco Tuesday / event rotation; first released Nov 18, 2025",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["Six community outcomes are listed. The source says the percentages are historical and not confirmed for later sessions; Los Burritos rarity is also unverified."],
    sources: [BLOCK_SOURCES.losTaco, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Los Chihuaninis", rarity: "Taco", chancePct: 50.85, incomePerSecond: 160_000 },
      { name: "Los Gattitos", rarity: "Taco", chancePct: 38, incomePerSecond: 275_000 },
      { name: "Los Cucarachas", rarity: "Taco", chancePct: 5, incomePerSecond: 1_200_000 },
      { name: "Los Quesadillas", rarity: "Taco", chancePct: 4, incomePerSecond: 4_500_000 },
      { name: "Los Burritos", rarity: "Unverified", chancePct: 2, incomePerSecond: 8_500_000 },
      { name: "Los Amigos", rarity: "Secret", chancePct: 0.15, incomePerSecond: 130_000_000 },
    ],
  },
  {
    id: "losLuckyBlocks",
    name: "Los Lucky Blocks",
    family: "admin-event",
    priceCash: 250_000_000,
    obtainMethods: ["Admin Abuse", "Historical Advent Calendar mention", "Stealing from another base"],
    availability: "Admin Abuse / historical seasonal distribution",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["The nine-drop roster is documented. Los Sekolahs has conflicting reported chances (0.1% and 0.25%); this version stores 0.25% as a reported value, not a confirmed official rate. The rest of the table uses the 39.75% variant so the displayed community table totals 100%."],
    sources: [BLOCK_SOURCES.los, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Los Bombinitos", rarity: "Brainrot God", chancePct: 39.75, incomePerSecond: 220_000 },
      { name: "Los Tungtungtungcitos", rarity: "Brainrot God", chancePct: 25, incomePerSecond: 210_000 },
      { name: "Los Orcalitos", rarity: "Brainrot God", chancePct: 15, incomePerSecond: 235_000 },
      { name: "Los Tipi Tacos", rarity: "Brainrot God", chancePct: 10, incomePerSecond: 260_000 },
      { name: "Los Tortus", rarity: "Secret", chancePct: 5, incomePerSecond: 500_000 },
      { name: "Los Jobcitos", rarity: "Secret", chancePct: 3.5, incomePerSecond: 1_500_000 },
      { name: "Los Combinasionas", rarity: "Secret", chancePct: 1, incomePerSecond: 15_000_000 },
      { name: "Los 67", rarity: "Secret", chancePct: 0.5, incomePerSecond: 22_500_000 },
      { name: "Los Sekolahs", rarity: "Secret", reportedChancePct: 0.25, incomePerSecond: 110_000_000, note: "Some sources report 0.1%; the dated block archive says the official announcement gave no rate." },
    ],
  },
  {
    id: "spookyLuckyBlock",
    name: "Spooky Lucky Block",
    family: "seasonal",
    priceCash: 350_000_000,
    eventCurrency: [{ currency: "Candy Corn", amount: 500, note: "Historical FRIGHTROT queue/exchange reference; exact steps may have differed by event version." }],
    obtainMethods: ["FRIGHTROT/Halloween event", "Historical Candy Corn route", "Admin Abuse appearance", "Trading or stealing when allowed"],
    availability: "Halloween / FRIGHTROT 2025; return schedule unconfirmed",
    opening: "instant",
    stealable: "yes",
    dataStatus: "partial",
    notes: ["The dedicated archive names all eight rewards but says their individual odds are unknown. Older guides publish 32.7/32.5/19.5/9/3/2/1/0.3%; those are retained as reportedChancePct only, not confirmed rates."],
    sources: [BLOCK_SOURCES.spooky, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Mummy Ambalabu", rarity: "Brainrot God", reportedChancePct: 32.7, incomePerSecond: 250_000 },
      { name: "Cappuccino Clownino", rarity: "Brainrot God", reportedChancePct: 32.5, incomePerSecond: 285_000 },
      { name: "Jackorilla", rarity: "Secret", reportedChancePct: 19.5, incomePerSecond: 315_000 },
      { name: "Pumpkini Spyderini", rarity: "Secret", reportedChancePct: 9, incomePerSecond: 650_000 },
      { name: "Trickolino", rarity: "Secret", reportedChancePct: 3, incomePerSecond: 900_000 },
      { name: "Telemorte", rarity: "Secret", reportedChancePct: 2, incomePerSecond: 2_000_000 },
      { name: "Los Spooky Combinasionas", rarity: "Secret", reportedChancePct: 1, incomePerSecond: 20_000_000 },
      { name: "La Casa Boo", rarity: "Secret", reportedChancePct: 0.3, incomePerSecond: 100_000_000 },
    ],
  },
  {
    id: "festiveLuckyBlock",
    name: "Festive Lucky Block",
    family: "seasonal",
    priceCash: 400_000_000,
    priceRobux: 799,
    eventCurrency: [
      { currency: "Candy Canes", amount: 200, note: "North Pole stock exchange reference" },
      { currency: "Candy Canes", amount: 300, note: "Separate Festive exchange reference" },
    ],
    obtainMethods: ["North Pole event", "Advent Calendar (14 cumulative check-ins in one archived route)", "Festive exchange", "Robux shop during its event", "Admin Abuse return", "Trading"],
    availability: "Christmas event; Advent Calendar and North Pole return windows vary",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["Update 75 nerfed Reinito Sleighito from $140M/s to $125M/s. Community sources disagree on Los 25 and Chimnino odds; 2.5% and 1% are preserved as reported values, not confirmed probabilities."],
    sources: [BLOCK_SOURCES.festive, BLOCK_SOURCES.update75, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Chrismasmamat", rarity: "Brainrot God", chancePct: 30.9, incomePerSecond: 277_500 },
      { name: "Pandanini Frostini", rarity: "Brainrot God", chancePct: 30, incomePerSecond: 294_000 },
      { name: "Triplito Tralaleritos", rarity: "Secret", chancePct: 25, incomePerSecond: 875_000 },
      { name: "Santa Hotspot", rarity: "Secret", chancePct: 10, incomePerSecond: 2_600_000 },
      { name: "Los 25", rarity: "Secret", reportedChancePct: 2.5, incomePerSecond: 10_000_000, note: "Rate is not consistently reported." },
      { name: "Chimnino", rarity: "Secret", reportedChancePct: 1, incomePerSecond: 14_000_000, note: "Rate is not consistently reported." },
      { name: "La Ginger Sekolah", rarity: "Secret", chancePct: 0.5, incomePerSecond: 75_000_000 },
      { name: "Reinito Sleighito", rarity: "Secret", chancePct: 0.1, incomePerSecond: 125_000_000, note: "Update 75 current base income; older block pages still show $140M/s." },
    ],
  },
  {
    id: "heartLuckyBlock",
    name: "Heart Lucky Block",
    family: "seasonal",
    obtainMethods: ["Valentine Part 1 / Cupid's Machine route", "Valentine Part 2 Admin Machine", "Admin Abuse appearance", "Trading"],
    availability: "Valentine event; first documented Feb 2026",
    opening: "instant",
    stealable: "unknown",
    dataStatus: "partial",
    notes: ["Eight rewards are documented. The block-specific archive does not publish a verified price, stealability, or official chance table; chances below are community-reported."],
    sources: [BLOCK_SOURCES.heart, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Luv Luv Luv", rarity: "Brainrot God", reportedChancePct: 30.95, incomePerSecond: 282_500 },
      { name: "Karkerheart Luvkur", rarity: "Brainrot God", reportedChancePct: 30, incomePerSecond: 297_500 },
      { name: "Love Love Love Sahur", rarity: "Secret", reportedChancePct: 25, incomePerSecond: 1_000_000 },
      { name: "Cupid Hotspot", rarity: "Secret", reportedChancePct: 10, incomePerSecond: 3_500_000 },
      { name: "Noo my Heart", rarity: "Secret", reportedChancePct: 2.5, incomePerSecond: 13_000_000 },
      { name: "Chicleteira Cupideira", rarity: "Secret", reportedChancePct: 1, incomePerSecond: 17_500_000 },
      { name: "Rosetti Tualetti", rarity: "Secret", reportedChancePct: 0.5, incomePerSecond: 50_000_000 },
      { name: "Rosey and Teddy", rarity: "Secret", reportedChancePct: 0.05, incomePerSecond: 165_000_000 },
    ],
  },
  {
    id: "leprechaunLuckyBlock",
    name: "Leprechaun Lucky Block",
    family: "seasonal",
    priceCash: 400_000_000,
    priceRobux: 649,
    eventCurrency: [{ currency: "Gold Coins", amount: 50 }],
    obtainMethods: ["St Patrick's event currency", "Robux store during the event", "Admin Abuse return", "Trading"],
    availability: "St Patrick's event; first documented 2026 event cycle",
    opening: "instant",
    stealable: "unknown",
    dataStatus: "documented",
    notes: ["The ordinary block's eight community results total 100%. Premium bundles may not have identical opening odds."],
    sources: [BLOCK_SOURCES.leprechaun, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Patteo", rarity: "Brainrot God", chancePct: 30.9, incomePerSecond: 287_500 },
      { name: "Clovkur Kurkur", rarity: "Brainrot God", chancePct: 30, incomePerSecond: 305_000 },
      { name: "La Vacca Lepre Lepreino", rarity: "Secret", chancePct: 25, incomePerSecond: 1_100_000 },
      { name: "Luck Luck Luck Sahur", rarity: "Secret", chancePct: 10, incomePerSecond: 3_750_000 },
      { name: "Noo my Gold", rarity: "Secret", chancePct: 2.5, incomePerSecond: 13_500_000 },
      { name: "Snailo Clovero", rarity: "Secret", chancePct: 1, incomePerSecond: 18_500_000 },
      { name: "Gold Gold Gold", rarity: "Secret", chancePct: 0.5, incomePerSecond: 45_000_000 },
      { name: "Fortunu and Cashuru", rarity: "Secret", chancePct: 0.1, incomePerSecond: 130_000_000 },
    ],
  },
  {
    id: "eggLuckyBlock",
    name: "Egg Lucky Block",
    family: "seasonal",
    priceRobux: 799,
    eventCurrency: [{ currency: "Easter Coins", amount: 250, note: "Secondary community guide; dedicated archive says it was not available for purchase." }],
    obtainMethods: ["Easter Part 2 / Egg Hunt activities", "Easter Coin route (secondary guide)", "Admin Abuse appearance", "Trading"],
    availability: "Easter Part 2 (Update 45, April 2026); current access not established",
    opening: "instant",
    stealable: "yes",
    dataStatus: "conflicted",
    notes: ["The eight documented historical chances total 98.0%, not 100%. Hydra Bunny is listed at 0.05% by the dated archive and 0.1% by older guides. Do not normalize the missing 2%. Base incomes for Bunny Tralala and Eggdin Egg Egg Dun also differ across guides."],
    sources: [BLOCK_SOURCES.egg, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Bunny Tralala", rarity: "Brainrot God", chancePct: 30.7, incomeCandidates: [250_000, 270_000], note: "Income references conflict ($250K/s vs $270K/s)." },
      { name: "Eggdin Egg Egg Dun", rarity: "Brainrot God", chancePct: 30, incomeCandidates: [310_000, 330_000], note: "Income references conflict ($310K/s vs $330K/s)." },
      { name: "Easter Easter Easter Sahur", rarity: "Secret", chancePct: 21, incomePerSecond: 1_200_000 },
      { name: "Los Bunitos", rarity: "Secret", chancePct: 10, incomePerSecond: 4_250_000 },
      { name: "Baskito", rarity: "Secret", chancePct: 5, incomePerSecond: 16_000_000 },
      { name: "Churrito Bunnito", rarity: "Secret", chancePct: 1, incomePerSecond: 21_000_000 },
      { name: "Hopilikalika Hopilikalako", rarity: "Secret", chancePct: 0.25, incomePerSecond: 55_000_000 },
      { name: "Hydra Bunny", rarity: "Secret", chancePct: 0.05, incomeCandidates: [170_000_000, 185_000_000], note: "Base income is disputed: $170M/s vs $185M/s across Dec 2 community sources. Drop chance is also disputed: this archive records 0.05%, older guides list 0.1%." },
    ],
  },
  {
    id: "octoLuckyBlock",
    name: "Octo Lucky Block",
    family: "seasonal",
    priceCash: 600_000_000,
    obtainMethods: ["Summer Part 1 event", "Special distribution/Admin Abuse return", "Trading"],
    availability: "Summer event; historical $600M cash quote",
    opening: "instant",
    stealable: "unknown",
    dataStatus: "conflicted",
    notes: ["The standard eight-drop rates total 100%. A 799 Robux Red Octo Base bundle included a Premium Octo block; that is not an individual block price. Bearito Cabinito's current income was buffed from $72.5M/s to $105M/s in Update 75."],
    sources: [BLOCK_SOURCES.octo, BLOCK_SOURCES.update75, BLOCK_SOURCES.currentGuide],
    drops: [
      { name: "Tortuginni Sandcastlini", rarity: "Brainrot God", chancePct: 32.65, incomePerSecond: 317_500 },
      { name: "Craburger", rarity: "Secret", chancePct: 30, incomePerSecond: 1_300_000 },
      { name: "Octoball", rarity: "Secret", chancePct: 21, incomePerSecond: 3_200_000 },
      { name: "Sushi Inu", rarity: "Secret", chancePct: 10, incomePerSecond: 8_000_000 },
      { name: "Girafini Raftini", rarity: "Secret", chancePct: 5, incomePerSecond: 18_000_000 },
      { name: "Sand Sand Sand", rarity: "Secret", chancePct: 1, incomePerSecond: 30_000_000 },
      { name: "Bearito Cabinito", rarity: "Secret", chancePct: 0.25, incomePerSecond: 105_000_000, note: "Update 75 buffed it from $72.5M/s to $105M/s." },
      { name: "Kraken", rarity: "Secret", chancePct: 0.1, incomePerSecond: 200_000_000 },
    ],
  },
  {
    id: "beeLuckyBlock",
    name: "Bee Lucky Block",
    family: "seasonal",
    eventCurrency: [{ currency: "Honey", amount: 50 }],
    priceNotes: ["One older guide also displays a $400M cash figure; the dedicated archive verifies the 50 Honey interaction price, not a permanent cash price."],
    obtainMethods: ["Bee event / 50 Honey interaction", "Premium Bee Emperor Base distribution", "Trading"],
    availability: "Bee event (Update 63, Aug 22, 2026); return schedule unclear",
    opening: "instant",
    stealable: "unknown",
    dataStatus: "conflicted",
    notes: ["Seven community-reported outcomes sum to 100%. Orchidox income differs between references ($155M/s and $215M/s); use the live in-game value if income precision matters."],
    sources: [BLOCK_SOURCES.bee, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Beavo Potto", rarity: "Brainrot God", chancePct: 35.4, incomePerSecond: 315_000 },
      { name: "Honey Honey Narwhal", rarity: "Secret", chancePct: 30, incomePerSecond: 950_000 },
      { name: "Rosatops Triceratino", rarity: "Secret", chancePct: 22, incomePerSecond: 3_100_000 },
      { name: "Syrup Samurai", rarity: "Secret", chancePct: 8, incomePerSecond: 6_700_000 },
      { name: "Motorino Bumbino", rarity: "Secret", chancePct: 4, incomePerSecond: 16_500_000 },
      { name: "Pop Pop Petalini", rarity: "Secret", chancePct: 0.5, incomePerSecond: 62_500_000 },
      { name: "Orchidox", rarity: "Secret", chancePct: 0.1, incomeCandidates: [155_000_000, 215_000_000], note: "Reported at $155M/s by one guide and $215M/s by another." },
    ],
  },
  {
    id: "eclipseLuckyBlock",
    name: "Eclipse Lucky Block",
    family: "special-variant",
    obtainMethods: ["Eclipse Spin Wheel reward during the Update 69 event"],
    availability: "Special Eclipse-mutated Secret Lucky Block documented Oct 3–7, 2026; current availability unknown",
    opening: "unknown",
    stealable: "unknown",
    dataStatus: "partial",
    notes: ["This is not an ordinary Secret Lucky Block. The Eclipse Spin Wheel archive documents winning the special block, but its opening drop table, opening odds, price, cooldown, and stealability are not published. Do not copy normal Secret Lucky Block odds onto this variant."],
    sources: [BLOCK_SOURCES.eclipse, BLOCK_SOURCES.index],
    drops: [],
  },
  {
    id: "skullLuckyBlock",
    name: "Skull Lucky Block",
    family: "seasonal",
    priceCash: 500_000_000,
    priceNotes: ["A Premium Skull offer was shown in a Reaper Base bundle; the 699 Robux value refers to the bundle context, not a verified standalone block price."],
    obtainMethods: ["Admin Abuse / Halloween event", "Premium Reaper Base bundle distribution", "Trading"],
    availability: "Update 70 Halloween block; a historical $500M READY screen is documented",
    opening: "instant",
    stealable: "unknown",
    dataStatus: "documented",
    notes: ["Keep Skull Lucky Block separate from Spooky Lucky Block; they have different reward pools. The eight community entries total 100%. A captured READY screen does not prove that the block is permanently obtainable."],
    sources: [BLOCK_SOURCES.skull, BLOCK_SOURCES.currentGuide, BLOCK_SOURCES.index],
    drops: [
      { name: "Candi Corni", rarity: "Brainrot God", chancePct: 32.4, incomePerSecond: 321_000 },
      { name: "Grim Cheese", rarity: "Secret", chancePct: 30, incomePerSecond: 1_600_000 },
      { name: "Zombie Bowl", rarity: "Secret", chancePct: 21, incomePerSecond: 4_500_000 },
      { name: "Bananito Skelito", rarity: "Secret", chancePct: 10, incomePerSecond: 8_500_000 },
      { name: "Bat-in-the-Box", rarity: "Secret", chancePct: 5, incomePerSecond: 22_500_000 },
      { name: "Boo Boo Rocket", rarity: "Secret", chancePct: 1, incomePerSecond: 37_500_000 },
      { name: "Flying Dutchman", rarity: "Secret", chancePct: 0.5, incomePerSecond: 92_500_000 },
      { name: "Dragon Skeletonini", rarity: "Secret", chancePct: 0.1, incomePerSecond: 325_000_000 },
    ],
  },
];

/** Compatibility export for the first version of this project. */
function compactIncome(value: number): string {
  if (value >= 1_000_000_000) return `$${Number((value / 1_000_000_000).toFixed(3))}B/s`;
  if (value >= 1_000_000) return `$${Number((value / 1_000_000).toFixed(3))}M/s`;
  if (value >= 1_000) return `$${Number((value / 1_000).toFixed(3))}K/s`;
  return `$${value}/s`;
}

const LEGACY_DROP_VISUALS: Record<string, string> = {
  "Celestial Pegasus": "winged horse",
  "Spaghetti Tualetti": "toilet pasta",
  "Esok Sekolah": "humanoid schoolhouse / house building",
  "Pot Hotspot": "cooking pot",
  "Torrtuginni Dragonfrutini": "dragonfruit turtle",
};

type LegacyDrop = { name: string; income?: string; chance?: string; rarity?: string; visual?: string };
type LegacyDropWithIncome = LegacyDrop & { income: string };
type LegacySecretDrop = LegacyDropWithIncome & { chance: string };
/**
 * Exact structural contract of the original brainrot_db.ts export. The named
 * legacy keys stay required, and income remains a required string on every
 * legacy block row so existing strict-TypeScript consumers keep compiling.
 * Newly indexed blocks are available through the string index signature.
 */
type LegacyContainerDrops = {
  secretLuckyBlock: LegacySecretDrop[];
  skullLuckyBlock: LegacyDropWithIncome[];
  summerLuckyBlock: LegacyDropWithIncome[];
  heartLuckyBlock: LegacyDropWithIncome[];
  festiveLuckyBlock: LegacyDropWithIncome[];
  eggLuckyBlock: LegacyDropWithIncome[];
  spookyLuckyBlock: LegacyDropWithIncome[];
  tacoLuckyBlock: LegacyDropWithIncome[];
  losLuckyBlocks: LegacyDropWithIncome[];
} & Record<string, LegacyDrop[]>;

const generatedContainerDrops = Object.fromEntries(
  LUCKY_BLOCKS.map((block) => [
    block.id,
    block.drops.map((drop) => ({
      name: drop.name,
      // Never leave income undefined for legacy consumers. Explicitly label
      // missing/conflicted values instead of silently substituting a number.
      income: drop.incomeCandidates?.length
        ? `Disputed: ${drop.incomeCandidates.map(compactIncome).join(" vs ")}`
        : drop.incomePerSecond != null ? compactIncome(drop.incomePerSecond) : "Income not verified",
      chance: drop.chancePct != null ? `${drop.chancePct}%` : drop.reportedChancePct != null ? `reported ${drop.reportedChancePct}%` : undefined,
      rarity: drop.rarity,
      visual: LEGACY_DROP_VISUALS[drop.name],
    })),
  ]),
) as Record<string, LegacyDrop[]>;

// Backwards-compatible legacy key used by the original website database.
// This is NOT a verified current Lucky Block pool: preserve the old names and
// label their old income notes as unverified rather than presenting them as
// current live values. The dated snapshot is also recorded in DB.
const legacySummerDrops: LegacyDropWithIncome[] = [
  { name: "La Summer Grande", income: "Unverified legacy value — $150M/s" },
  { name: "Bearito Cabinito", income: "Unverified legacy value — $105M/s" },
  { name: "Chicleteira Surfeiteira", income: "Unverified legacy value — $80M/s" },
  { name: "Kraken", income: "Unverified legacy value — $45M/s" },
  { name: "Aquarino", income: "Unverified legacy value — $25M/s" },
];

export const CONTAINER_DROPS: LegacyContainerDrops = {
  ...generatedContainerDrops,
  summerLuckyBlock: legacySummerDrops,
  // The original database used the plural key; retain it as required.
  losLuckyBlocks: generatedContainerDrops["losLuckyBlocks"] ?? [],
} as LegacyContainerDrops;

/** Probability that at least one success occurs in N independent openings. Returns percent. */
export function chanceAtLeastOne(chancePct: number, openings: number): number {
  if (!Number.isFinite(chancePct) || chancePct < 0 || chancePct > 100) throw new RangeError("chancePct must be between 0 and 100");
  if (!Number.isInteger(openings) || openings < 0) throw new RangeError("openings must be a non-negative integer");
  return (1 - Math.pow(1 - chancePct / 100, openings)) * 100;
}

/** Expected number of openings until the first success; this is an average, not a guarantee. */
export function expectedOpeningsToHit(chancePct: number): number {
  if (!Number.isFinite(chancePct) || chancePct <= 0 || chancePct > 100) throw new RangeError("chancePct must be greater than 0 and at most 100");
  return 100 / chancePct;
}

/** Sum populated chancePct fields. A sum is not proof of official verification; inspect the block status and source notes too. */
export function sumVerifiedDropChances(block: LuckyBlockRecord): number | null {
  if (block.drops.length === 0 || block.drops.some((drop) => drop.chancePct == null)) return null;
  return block.drops.reduce((sum, drop) => sum + (drop.chancePct ?? 0), 0);
}

export function validateLuckyBlockOdds(block: LuckyBlockRecord): {
  sumPct: number | null;
  status: "complete-100" | "under-100" | "over-100" | "unknown-or-partial";
} {
  const sumPct = sumVerifiedDropChances(block);
  if (sumPct == null) return { sumPct: null, status: "unknown-or-partial" };
  if (Math.abs(sumPct - 100) < 0.000001) return { sumPct, status: "complete-100" };
  return { sumPct, status: sumPct < 100 ? "under-100" : "over-100" };
}

/** Weighted average base income per opening; returns null for incomplete odds or disputed income rows. */
export function expectedIncomePerOpen(block: LuckyBlockRecord): number | null {
  const odds = validateLuckyBlockOdds(block);
  if (odds.status !== "complete-100" || block.dataStatus !== "documented") return null;
  if (block.drops.some((drop) => drop.incomePerSecond == null || drop.incomeCandidates?.length)) return null;
  return block.drops.reduce((sum, drop) => sum + (drop.incomePerSecond ?? 0) * ((drop.chancePct ?? 0) / 100), 0);
}

/** Expected time-to-hit in openings is an average only; never interpret it as a pity counter. */
export function probabilityExactlyK(chancePct: number, openings: number, successes: number): number {
  if (!Number.isFinite(chancePct) || chancePct < 0 || chancePct > 100) throw new RangeError("chancePct must be between 0 and 100");
  if (!Number.isInteger(openings) || openings < 0 || !Number.isInteger(successes) || successes < 0 || successes > openings) {
    throw new RangeError("openings and successes must be valid non-negative integers");
  }
  const p = chancePct / 100;
  const choose = (n: number, k: number): number => {
    let result = 1;
    for (let i = 1; i <= k; i += 1) result = (result * (n - i + 1)) / i;
    return result;
  };
  return choose(openings, successes) * Math.pow(p, successes) * Math.pow(1 - p, openings - successes) * 100;
}

/** Mutation + trait multiplier model used by the existing trait notes in this database. */
export function calculateIncomeWithTraits(baseIncome: number, mutationMultiplier: number, traitMultipliers: number[] = []): number {
  if (![baseIncome, mutationMultiplier, ...traitMultipliers].every(Number.isFinite) || baseIncome < 0 || mutationMultiplier < 0 || traitMultipliers.some((value) => value < 0)) {
    throw new RangeError("Income and multipliers must be finite and non-negative");
  }
  return baseIncome * (mutationMultiplier + traitMultipliers.reduce((sum, value) => sum + value, 0));
}

export function estimatePaybackSeconds(costCash: number, incomePerSecond: number): number {
  if (!Number.isFinite(costCash) || costCash < 0 || !Number.isFinite(incomePerSecond) || incomePerSecond <= 0) {
    throw new RangeError("costCash must be non-negative and incomePerSecond must be positive");
  }
  return costCash / incomePerSecond;
}

export function getLuckyBlock(id: string): LuckyBlockRecord | undefined {
  return LUCKY_BLOCKS.find((block) => block.id === id || block.name.toLowerCase() === id.toLowerCase());
}

export const DB = {
  asOf: "Dec 3, 2026",

  /** Canonical all-block catalogue; use this instead of the old partial drop list. */
  luckyBlocks: LUCKY_BLOCKS,

  luckyBlockSummary: {
    documentedCount: LUCKY_BLOCKS.length,
    names: LUCKY_BLOCKS.map((block) => block.name),
    note: "16 entries are indexed: 15 ordinary/shop, event or seasonal blocks plus the special Eclipse Lucky Block wheel reward. Eclipse has no published opening pool.",
  },

  sources: [
    { name: "BrainrotIntel live tracker", url: "https://sab-trackerai.lovable.app/", role: "Project-specific Update 71–77 notes and the project's current Kitsune $240M/s entry", checked: "2026-12-03" },
    { name: "Steal a Brainrot community update log", url: "https://stealabrainrot.fandom.com/wiki/Updates", role: "Historical event and update context; community-maintained" },
    { name: "Steal a Brainrot Lucky Block guide", url: "https://steal-a-brainrot.org/lucky-blocks", role: "Cross-check of block catalogue and archived drop pools; community-maintained" },
    { name: "Poodadoo December 2 roster audit", url: "https://poodadoogaming.com/steal-a-brainrot/brainrots-list", role: "Reports 618 entries, but explicitly excludes Update 76 additions and documents income disagreements; use as a dated roster snapshot, not a live source of truth", checked: "2026-12-02" },
    { name: "RBLX Guide roster mirror", url: "https://rblxguide.com/games/steal-a-brainrot/brainrots", role: "Community wiki mirror; body reports 618 while site navigation reports 623, and some values predate Update 75", checked: "2026-12-03" },
    { name: "Update 75 balance log", url: "https://stealabrainrot.wiki/wiki/update-log/update-75/", role: "Dated source for 18 buffs and 7 nerfs on November 14, 2026", checked: "2026-12-03" },
    { name: "Update 76 event record", url: "https://steal-a-brainrot.org/events/update-76", role: "Dated source for five Update 76 brainrots, Kitsune income and Bros Machine recipes", checked: "2026-12-03" },
    { name: "Kitsune profile", url: "https://steal-a-brainrot.org/brainrots/kitsune", role: "Confirms Kitsune $240M/s and DLC redemption as the primary route; contains a separate one-off Bros Machine demonstration note", checked: "2026-12-03" },
    { name: "December income calculator", url: "https://poodadoo.com/steal-a-brainrot/income-calculator/", role: "Formula reference: mutation multiplier plus summed trait modifiers; rebirth multiplier must be supplied separately", checked: "2026-12-03" },
    { name: "Keyman ritual guide", url: "https://togame.io/b/keyman-steal-a-brainrot/", role: "Cross-checks four-player/four-Keyman ritual steps and the separate Los Keymen purchase", checked: "2026-12-03" },
    { name: "Update 77 event record", url: "https://steal-a-brainrot.org/events/update-77", role: "Dated source for Bird Bros and the Keyman ritual; its Los Keymen $0/s row is explicitly marked unconfirmed and is treated as a missing-value placeholder, not a verified zero. Poodadoo and ToGame report $7.75M/s.", checked: "2026-12-03" },
    { name: "Current wiki mutation page", url: "https://stealabrainrot.wiki/wiki/mutations/", role: "Community wiki mutation names and multipliers; some third-party trackers disagree on Eclipse/Hacker", checked: "2026-12-03" },
    { name: "Current wiki traits page", url: "https://stealabrainrot.wiki/wiki/traits/", role: "Community wiki trait names, multipliers, and additive formula", checked: "2026-12-03" },
  ],

  rosterCoverage: {
    status: "partial" as const,
    reportedSnapshotCount: 618,
    reportedAsOf: "2026-12-02",
    source: "https://poodadoogaming.com/steal-a-brainrot/brainrots-list",
    note: "This local file is a curated searchable index, not the complete live-game roster. A Dec 2 roster article reports 618 rows but explicitly excludes five Update 76 additions because its source update page was incomplete. A separate mirror's page body says 618 while its navigation says 623. Counts therefore conflict; do not label this local index a complete 618/623 roster or say an unindexed Brainrot does not exist.",
  },

  /** Exact values from the original uploaded frontend; not verified as current values or a current block pool. */
  legacySummerPoolSnapshot: [
    { name: "La Summer Grande", oldIncome: "$150M/s" },
    { name: "Bearito Cabinito", oldIncome: "$105M/s" },
    { name: "Chicleteira Surfeiteira", oldIncome: "$80M/s" },
    { name: "Kraken", oldIncome: "$45M/s" },
    { name: "Aquarino", oldIncome: "$25M/s" },
  ],

  /** Legacy field kept for the first BrainrotIntel frontend version. */
  secretLuckyBlock: [
    { name: "Torrtuginni Dragonfrutini", chance: "74.45%", income: "$350K/s" },
    { name: "Pot Hotspot", chance: "21%", income: "$2.5M/s" },
    { name: "Esok Sekolah", chance: "3%", income: "$30M/s" },
    { name: "Spaghetti Tualetti", chance: "1%", income: "$60M/s" },
    { name: "La Secret Combinasion", chance: "0.5%", income: "Disputed: $95M/s vs $125M/s" },
    { name: "Celestial Pegasus", chance: "0.05%", income: "$175M/s" },
  ] as { name: string; chance: string; income: string }[],

  /** Legacy latest-news field consumed by the original Database/Overview panels. */
  newest: [
    { name: "Bird Bros", note: "Secret · $77.5M/s · Bros Machine: Gobblino Uniciclino + Ventoliero Pavonero · Update 77" },
    { name: "Los Keymen", note: "Secret · $7.75M/s · Keyman Ritual · Update 77" },
    { name: "Keyman", note: "Secret · $2.4M/s · Admin Abuse / Red Carpet · Update 77" },
    { name: "Kitsune", note: "Secret · $240M/s · DLC code redemption (primary) · Update 76; one-off Bros Machine demonstration reported Nov 24, 2026" },
    { name: "Papafrito", note: "Secret · $105M/s · DLC · Update 76" },
    { name: "Puffin Muffin", note: "Brainrot God · $324.5K/s · DLC · Update 76" },
    { name: "X Mas Moby", note: "Christmas tracker claim; stats and obtain method are not verified" },
    { name: "Santa Santa Santa", note: "Christmas tracker claim; described as a Dug dug dug reskin; stats and obtain method are not verified" },
  ] as Note[],

  /** Player corrections are empty in this snapshot; verified Update 76 value is used for Kitsune. */
  playerReportedOverrides: [] as { entity: string; field: string; value: string; provenance: string; verification: string }[],

  rareLuckyBlockDrops: [
    { name: "Celestial Pegasus", block: "Secret Lucky Block", chancePct: 0.05, expectedOpenings: 2000 },
    { name: "Rosey and Teddy", block: "Heart Lucky Block", chancePct: 0.05, expectedOpenings: 2000 },
    { name: "Hydra Bunny", block: "Egg Lucky Block", chancePct: 0.05, expectedOpenings: 2000, note: "Dedicated archive rate; older sources say 0.1%." },
    { name: "Dragon Skeletonini", block: "Skull Lucky Block", chancePct: 0.1, expectedOpenings: 1000 },
    { name: "Kraken", block: "Octo Lucky Block", chancePct: 0.1, expectedOpenings: 1000 },
    { name: "Orchidox", block: "Bee Lucky Block", chancePct: 0.1, expectedOpenings: 1000 },
    { name: "Fortunu and Cashuru", block: "Leprechaun Lucky Block", chancePct: 0.1, expectedOpenings: 1000 },
    { name: "La Food Combinasion", block: "Taco Lucky Block", chancePct: 0.1, expectedOpenings: 1000 },
  ],

  machineIndex: [
    { name: "Fuse Machine", inputs: "4 Brainrots", result: "Random fused Brainrot", availability: "Core/rotating machine; result odds depend on inputs and current pool", caution: "Do not assume every four-input combination has the same odds." },
    { name: "Witch Fuse", inputs: "4 eligible Brainrots", result: "Halloween/Witch-themed fuse pool", availability: "Seasonal" },
    { name: "Santa's Fuse", inputs: "4 eligible Brainrots", result: "Christmas-themed fuse pool", availability: "Seasonal; historical machine" },
    { name: "Divine Fuse", inputs: "Eligible Brainrots", result: "Divine-themed pool, including Griffin in current community listings", availability: "Event/rotating; verify the active interface" },
    { name: "Summer Fuse", inputs: "Eligible Brainrots", result: "Summer-themed fuse pool", availability: "Seasonal" },
    { name: "Haunted Fuse", inputs: "4 eligible Brainrots", result: "Haunted/Eclipse-era fuse pool", availability: "Update 69 event; historical" },
    { name: "Craft Machine", inputs: "Exact listed recipe", result: "Specified Brainrot", availability: "Core/rotating recipes" },
    { name: "OG Craft Machine", inputs: "Exact OG recipe", result: "Specified OG Craft reward", availability: "Update/rotation dependent" },
    { name: "Cyber Craft Machine", inputs: "Exact listed recipe", result: "Cyber Craft reward", availability: "Event/rotation dependent" },
    { name: "Bros Machine", inputs: "2 exact Brainrots", result: "Specific Bros Brainrot", availability: "Introduced Update 75; recipes added in later updates", caution: "Check both ingredient names, fee and timer against the live machine before spending." },
    { name: "Cupid's Machine", inputs: "Valentine event-specific requirements", result: "Valentine rewards / Heart Lucky Block route", availability: "Valentine event" },
    { name: "Valentine's Admin Machine", inputs: "Event interaction", result: "Random Lucky Block spawns, including Heart blocks in the archived event", availability: "Valentine Part 2" },
    { name: "Trait Incubator", inputs: "Eligible Egg / Brainrot", result: "Applies event trait under the incubator rules", availability: "Egg event / seasonal" },
  ],

  surprisingFacts: [
    { fact: "A Lucky Block itself does not earn cash.", whyItMatters: "The reward Brainrot earns income after it is placed in the base; do not rank blocks by a fictional block-income stat." },
    { fact: "Global luck boosts do not improve Lucky Block drop odds in the documented guide.", whyItMatters: "A 2x/5x/10x/20x luck boost should not be included in a Lucky Block chance calculation." },
    { fact: "The Eclipse Lucky Block is a special wheel prize, not the normal Secret Lucky Block.", whyItMatters: "Its opening drop table and chance are unpublished. Never apply the normal Secret table to it." },
    { fact: "Spooky and Skull Lucky Blocks are different blocks.", whyItMatters: "They have separate pools; Skull's eight documented rates total 100%, while the Spooky archive does not verify individual rates." },
    { fact: "Premium bundle prices are not always the standalone price of a block.", whyItMatters: "A base-skin bundle can include a Premium Lucky Block; do not treat the whole bundle's Robux amount as a single-block price." },
    { fact: "A block shown as READY in one screenshot does not prove it is permanently obtainable.", whyItMatters: "A frame confirms that state at that moment, not an ongoing spawn schedule or event recurrence." },
    { fact: "Event currencies are not interchangeable with cash.", whyItMatters: "Honey, Candy Corn, Candy Canes, Gold Coins and Easter Coins should stay separate units in any cost comparison." },
    { fact: "The Egg Lucky Block's documented eight rates add to 98%, not 100%.", whyItMatters: "The missing 2% is an unresolved gap; do not normalize the other drops to make the table look complete." },
    { fact: "Some community drop tables disagree even when they list the same block.", whyItMatters: "Use the source/date note and do not silently combine one guide's chance with another guide's income." },
    { fact: "An expected 1-in-2,000 drop does not mean it is guaranteed by 2,000 opens.", whyItMatters: "At a 0.05% independent chance, 2,000 openings gives about a 63.2% chance of at least one hit, not 100%." },
  ],

  dataWarnings: [
    { field: "Egg Lucky Block odds", issue: "Eight documented rates total 98.0%; Hydra Bunny is 0.05% in one dedicated archive and 0.1% in older guides.", handling: "Do not normalize or claim a complete 100% table." },
    { field: "Spooky Lucky Block odds", issue: "Dedicated archive lists eight drops but says individual opening rates are unknown; older guide has a full percentage table.", handling: "Keep older rates under reportedChancePct only." },
    { field: "Los Lucky Blocks odds", issue: "Los Sekolahs appears as 0.1% or 0.25%; older rows vary slightly too.", handling: "Keep the selected table explicitly marked as community-reported/conflicted." },
    { field: "Festive Lucky Block odds", issue: "Los 25 and Chimnino percentages are inconsistent between archives.", handling: "Store them as reported values, not verified chancePct." },
    { field: "Brainrot God Lucky Block price", issue: "Dedicated page lists $15M/599 Robux; other guides list $25M/399 Robux.", handling: "Check live shop; keep both reports in priceNotes." },
    { field: "Secret Lucky Block Robux price", issue: "Community pages report different Robux prices or leave the price unverified.", handling: "Only the $750M cash reference is carried as a price." },
    { field: "Bee Lucky Block", issue: "Dedicated source confirms 50 Honey; one older guide also shows $400M. Orchidox income is listed as both $155M/s and $215M/s.", handling: "Treat Honey as its own currency and do not hard-code a single Orchidox income." },
    { field: "Kitsune income", issue: "Some older/third-party trackers may show stale values; Update 76 and the current BrainrotIntel page list $240M/s.", handling: "Use $240M/s as the base income in this snapshot; re-check after future balance updates." },
    { field: "Legacy Summer Lucky Block key", issue: "The original frontend supplied a five-name summerLuckyBlock array with $150M/$105M/$80M/$45M/$25M income strings. Current sources document Octo Lucky Block as the Summer-event block and list different Normal incomes for some of these units; the old five-row array is not verified as a real/current block pool.", handling: "Keep the summerLuckyBlock property and five names only for frontend compatibility. Prefix each old income as an unverified legacy snapshot; use the separate Octo Lucky Block record for the documented current Summer block and its reward pool." },
    { field: "Reinito Sleighito income", issue: "Older Festive block pages show $140M/s, but Update 75 records a nerf to $125M/s.", handling: "Use $125M/s after Update 75." },
    { field: "La Secret Combinasion income", issue: "Dec 2 sources disagree: $95M/s on steal-a-brainrot.org vs $125M/s on the wiki-mirror roster.", handling: "Keep both candidate values; do not choose one without a current in-game readout." },
    { field: "Dragon Gingerini income", issue: "Dec 2 sources disagree: $300M/s vs $350M/s.", handling: "Keep both candidate values; do not treat the Santa Fuse page as proof of the current income." },
    { field: "Other income conflicts", issue: "Bunny and Eggy, Hydra Bunny, Kalika Bros, Popcuru and Fizzuru, Fishino Clownino, Hydra Dragon Cannelloni and Tirilikalika have differing Dec 2 source values.", handling: "Use DB.incomeConflicts and withhold a single numeric income from calculations until resolved." },
    { field: "Ball Bros recipe", issue: "BrainrotIntel's live Update 77 panel says Tenini Ballini + Allesio; the archived Update 76 machine record says Futbolini Skatini + Tenini Ballini.", handling: "Do not present either recipe as definitive. Show both the archived Update 76 machine-screen recipe and the BrainrotIntel Update 77 panel recipe as conflicting reports; verify the current in-game machine before consuming ingredients." },
    { field: "Los Keymen ritual", issue: "The ritual requires four players carrying one Keyman each, a square formation in the cave-lab tunnel, and the result still has a $1.275B purchase step. Two current references report $7.75M/s; a separate event page displays $0/s but explicitly says its base income is unconfirmed.", handling: "Use $7.75M/s as the best-supported community-reported value with medium confidence. Do not treat the unconfirmed $0/s placeholder as an in-game zero, and do not describe the ritual as a solo sacrifice or free grant." },
    { field: "Mutation multiplier disagreements", issue: "The Nov 29 community wiki lists Eclipse 14x and Hacker 15x; a Dec 2 third-party tracker lists Eclipse 13.5x and Hacker 14x.", handling: "Retain wiki values with a visible conflict warning; verify live in-game income before precise calculations." },
    { field: "Roster completeness/count", issue: "A Dec 2 roster article reports 618 and excludes five Update 76 additions; another mirror's navigation says 623 while its page body says 618.", handling: "Do not claim this local index is complete; store the counts as source-reported snapshots only." },
    { field: "Update 76 launch list", issue: "Slushi Huski appears in the Update 71 event notes and was re-mentioned in the Update 76 tracker panel; it is not one of Update 76's five new units.", handling: "Keep Slushi Huski under Update 71; Update 76's five new entries are Kitsune, Ball Bros, Papafrito, Timmy Bros and Puffin Muffin." },
  ],

  probabilityGuide: {
    formula: "P(at least one) = 1 - (1 - p)^n, where p is the single-open probability as a decimal and n is the number of independent openings.",
    assumptions: ["Each opening uses the same chance", "Openings are independent", "No pity/guarantee mechanic is assumed unless a current in-game source documents one"],
    examples: [
      { chancePct: 0.05, openings: 10, atLeastOnePct: Number(chanceAtLeastOne(0.05, 10).toFixed(4)) },
      { chancePct: 0.05, openings: 100, atLeastOnePct: Number(chanceAtLeastOne(0.05, 100).toFixed(4)) },
      { chancePct: 0.05, openings: 1000, atLeastOnePct: Number(chanceAtLeastOne(0.05, 1000).toFixed(4)) },
      { chancePct: 0.1, openings: 100, atLeastOnePct: Number(chanceAtLeastOne(0.1, 100).toFixed(4)) },
    ],
    warning: "Expected openings are an average, not a guarantee or a pity counter. Never use this model on an incomplete or changing drop table without stating the assumption.",
  },

  upcoming: [
    {
      when: "Started Tue Dec 1, 2026",
      event: "Christmas Advent Calendar tree",
      status: "confirmed",
    },
    {
      when: "Sat Dec 5, 2026",
      event:
        "Update 78 is listed for this date. The update log mentions a Christmas Fuse Machine; Christmas RNG is marked uncertain, and a Star Lucky Block or Bros Machine removal are only possibilities.",
      status: "expected",
    },
    {
      when: "Tue Dec 8, 2026 (usual weekly schedule)",
      event: "Taco Tuesday Admin Abuse; exact timing can change",
      status: "expected",
    },
    {
      when: "Date unverified",
      event:
        "Tracker claims about X Mas Moby and Santa Santa Santa have not been independently verified; do not treat their stats or obtain methods as confirmed.",
      status: "unconfirmed",
    },
  ] as { when: string; event: string; status: Status }[],

  sammy: [
    { label: "Handle", value: "@SpyderSammy (Roblox display name: Sammy)" },
    { label: "Role", value: "Developer of Steal a Brainrot; associated with BRAZILIAN SPYDER" },
    { label: "X / Twitter", value: "x.com/SpyderSammy" },
    { label: "YouTube", value: "youtube.com/@SpyderSammy" },
    { label: "TikTok", value: "tiktok.com/@spydersammy" },
    {
      label: "Admin Abuse War (Aug 2025)",
      value: "Hosted a live Admin Abuse rivalry with Grow a Garden developer Jandel",
    },
    {
      label: "Tung Tung Tung Sahur",
      value:
        "Removed on Sep 13, 2025; returned during Admin Abuse on Nov 29, 2025 in the Coffin Tung Tung Tung Sahur form; removed again on Apr 25, 2026. The public reason for the second removal is not confirmed.",
    },
    {
      label: "Live events",
      value:
        "Admin Abuse is commonly hosted on Saturdays after updates and on Taco Tuesday; times and event details can change.",
    },
  ],

  obtain: [
    {
      method: "Red Carpet / conveyor",
      how: "Buy Brainrots walking along the Red Carpet with cash. Other players can outbid you and redirect the Brainrot.",
    },
    {
      method: "Stealing",
      how: "Enter another player's unlocked base, pick up a Brainrot, and carry it back to your base. The carrier can be hit, so the attempt is risky.",
    },
    {
      method: "Fuse machines",
      how: "The regular Fuse Machine uses 4 Brainrots for a probabilistic result. Themed versions (such as Witch Fuse, Santa's Fuse, Divine Fuse, Summer Fuse, and Haunted Fuse) are separate limited-time machines; availability changes.",
    },
    {
      method: "Craft machines",
      how: "Use the exact Brainrot recipe shown by the active Craft, OG Craft, or Cyber Craft machine to make a specified result. Machines and recipes rotate by update.",
    },
    {
      method: "Bros Machine",
      how: "Added in Update 75 (Nov 14, 2026). Combine 2 specific Brainrots; output and craft time depend on the recipe. No general cash fee is listed in the current recipe table. Update 76 added more Bros recipes, and Update 77 added Bird Bros (Gobblino Uniciclino + Ventoliero Pavonero).",
    },
    {
      method: "RNG Machine",
      how: "A randomized machine that has appeared in the machine rotation. It is not safe to describe it as a permanently available current method; check the active machine in-game.",
    },
    {
      method: "Lucky Blocks",
      how: "Open a block for a random Brainrot from its specific drop pool. Blocks may come from cash or Robux purchases, event spawns, event currencies, login rewards, or Admin Abuse; the method varies by block.",
    },
    {
      method: "Admin Abuse",
      how: "Sammy may spawn rare Brainrots, gifts, Lucky Blocks, and server events during live Admin Abuse sessions. Spawns are not guaranteed.",
    },
    {
      method: "Rituals",
      how: "Place the required Brainrots and/or players in the exact ritual formation to summon a result. Recipes differ; for example, the Money Money Puggy Ritual uses 2 Money Money Puggies, while the Keyman Ritual uses 4 Keymen.",
    },
    {
      method: "Eggs / Egg Incubator",
      how: "Egg-themed events and hunts provide eggs or Brainrots. The Egg Incubator can hold an egg and may apply active traits during eligible events; it is not simply a general-purpose hatch machine.",
    },
    {
      method: "Robux Shop",
      how: "Some Brainrots, Gamepasses, and Lucky Blocks can be bought directly with Robux. Availability and prices change.",
    },
    {
      method: "Trading Plaza",
      how: "Players exchange Brainrots through the Trading Plaza. The older Trade Machine was removed when the Trade Plaza arrived; inspect both sides of an offer before accepting.",
    },
  ],

  timeline: [
    { date: "May 16, 2025", event: "Steal a Brainrot launched on Roblox" },
    { date: "May 31, 2025", event: "Update 1: Gold and Diamond mutations; Rebirths 6 and 7; Secret rarity added" },
    { date: "Jun 7, 2025", event: "Update 2: Bloodmoon event and Bloodrot mutation" },
    { date: "Jun 21, 2025", event: "Update 4: Rainbow Machine and Rainbow mutation" },
    { date: "Jun 28, 2025", event: "Update 5: Traits system introduced" },
    { date: "Jul 5, 2025", event: "Update 6: Candy Aurora event and Candy mutation" },
    { date: "Jul 12, 2025", event: "Update 7: Lucky Blocks added; Rebirth 12" },
    { date: "Jul 18, 2025", event: "Update 8: Bubblegum Machine and Bubblegum trait" },
    { date: "Jul 25, 2025", event: "Update 9: Molten event and Lava mutation; Rebirth 13" },
    { date: "Aug 1, 2025", event: "Update 10: Fuse Machine launched" },
    { date: "Aug 15, 2025", event: "Update 12: Brazil event" },
    { date: "Aug 23, 2025", event: "Update 13: Admin Abuse War and Galaxy event" },
    { date: "Aug 30, 2025", event: "Update 14: OG rarity created; Strawberry Elephant added" },
    { date: "Sep 6, 2025", event: "Update 15: Craft Machine launched; Rebirth 15" },
    { date: "Sep 13, 2025", event: "Update 16: Extinct event and Skeleton trait (4×); Extinct is not a mutation" },
    { date: "Sep 20, 2025", event: "Update 17: Mexico event and Sombrero trait" },
    { date: "Sep 27, 2025", event: "Update 18: Yin Yang mutation" },
    { date: "Oct 4, 2025", event: "Update 19: Rebirth 16 and Los Lucky Blocks" },
    { date: "Oct 11, 2025", event: "Update 20: Halloween event / Witch Fuse" },
    { date: "Oct 18, 2025", event: "Update 21: Indonesia event and Meowl released" },
    { date: "Oct 25, 2025", event: "Update 22: Halloween Part 2" },
    { date: "Nov 1, 2025", event: "Update 23: 1x1x1x1 ritual" },
    { date: "Nov 8, 2025", event: "Update 24: Brainrot Dealer added; Yin Yang event extended" },
    { date: "Nov 15, 2025", event: "Update 25: Radioactive mutation, Brainrot Trader, and Fishing" },
    { date: "Nov 22, 2025", event: "Update 26: Rebirth 17" },
    { date: "Nov 29, 2025", event: "Update 27: Tung Tung Tung Sahur returned during Admin Abuse" },
    { date: "Dec 6, 2025", event: "Update 28: Winter Hour and Santa's Fuse machine" },
    { date: "Sep 5, 2026", event: "Update 65: Money Money Puggy Ritual" },
    { date: "Sep 12, 2026", event: "Update 66: OG Craft Machine returned with new recipes" },
    { date: "Sep 19, 2026", event: "Update 67: New OG Craft Machine Brainrots" },
    { date: "Sep 26, 2026", event: "Update 68: Jump for Eggs limited-time mode" },
    { date: "Oct 3, 2026", event: "Update 69: Haunted Fuse and Eclipse mutation" },
    { date: "Oct 10, 2026", event: "Update 70: Skull Lucky Block and Halloween bases" },
    { date: "Oct 17, 2026", event: "Update 71: Spooky Scary Skeletons event" },
    { date: "Oct 24, 2026", event: "Update 72: Dig Event and Shovel Shop" },
    { date: "Oct 31, 2026", event: "Update 73: Headless Merchant and Trick or Treat" },
    { date: "Nov 7, 2026", event: "Update 74: Balloon Baboon and Bling Luming added to the Red Carpet" },
    { date: "Nov 14, 2026", event: "Update 75: Bros Machine introduced; balance buffs and nerfs" },
    { date: "Nov 21, 2026", event: "Update 76: Hacker mutation and additional Bros/DLC Brainrots" },
    { date: "Nov 28, 2026", event: "Update 77: Keyman Ritual, Keyman, Los Keymen, and Bird Bros" },
    { date: "Dec 1, 2026", event: "Christmas Advent Calendar tree began" },
    { date: "Dec 5, 2026 (scheduled)", event: "Update 78 is listed for this date; planned features remain partly uncertain" },
  ].map((entry) => {
    const monthToken = entry.date.slice(0, 3).toLowerCase();
    const monthNumber: Record<string, string> = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
    const year = entry.date.match(/20\d{2}/)?.[0] ?? "2026";
    return { ...entry, month: `${year}-${monthNumber[monthToken] ?? "01"}` };
  }),

  mutations: [
    { name: "Gold", mult: "1.25×", how: "Permanent; can spawn on the Red Carpet" },
    { name: "Diamond", mult: "1.5×", how: "Permanent; can spawn on the Red Carpet" },
    { name: "Bloodrot", mult: "2×", how: "Limited; Bloodmoon event" },
    { name: "Rainbow", mult: "10×", how: "Permanent; Red Carpet and Rainbow Machine event" },
    { name: "Candy", mult: "4×", how: "Limited; Candy Aurora event" },
    { name: "Lava", mult: "6×", how: "Limited; Molten event" },
    { name: "Galaxy", mult: "7×", how: "Limited; Galaxy event" },
    { name: "Yin Yang", mult: "7.5×", how: "Limited; Yin Yang event" },
    { name: "Radioactive", mult: "8.5×", how: "Limited; Radioactive event" },
    { name: "Cursed", mult: "9×", how: "Limited; Cursed event" },
    { name: "Divine", mult: "10×", how: "Limited; Divine event" },
    { name: "Cyber", mult: "11×", how: "Limited; Cyber event" },
    { name: "Phantom", mult: "12×", how: "Phantom event" },
    { name: "Crystal", mult: "13×", how: "Crystal event" },
    { name: "Eclipse", mult: "14× (wiki; conflicting tracker: 13.5×)", how: "Eclipse event; the Nov 29 community wiki lists 14×, while a Dec 2 tracker lists 13.5×. Verify in-game before exact calculations." },
    { name: "Hacker", mult: "15× (wiki; conflicting tracker: 14×)", how: "Hacker event; the Nov 29 community wiki lists 15×, while a Dec 2 tracker lists 14×. The developer has not independently published a multiplier." },
  ].map((mutation) => ({ ...mutation, note: `${mutation.mult} income · ${mutation.how}` })) as (Note & { mult: string; how: string })[],

  /** Machine-readable multipliers. Conflicted values retain both candidates. */
  mutationCatalog: [
    { name: "Gold", multiplier: 1.25, confidence: "medium" },
    { name: "Diamond", multiplier: 1.5, confidence: "medium" },
    { name: "Bloodrot", multiplier: 2, confidence: "medium" },
    { name: "Candy", multiplier: 4, confidence: "medium" },
    { name: "Lava", multiplier: 6, confidence: "medium" },
    { name: "Rainbow", multiplier: 10, confidence: "medium" },
    { name: "Galaxy", multiplier: 7, confidence: "medium" },
    { name: "Yin Yang", multiplier: 7.5, confidence: "medium" },
    { name: "Radioactive", multiplier: 8.5, confidence: "medium" },
    { name: "Cursed", multiplier: 9, confidence: "medium" },
    { name: "Divine", multiplier: 10, confidence: "medium" },
    { name: "Cyber", multiplier: 11, confidence: "medium" },
    { name: "Phantom", multiplier: 12, confidence: "medium" },
    { name: "Crystal", multiplier: 13, confidence: "medium" },
    { name: "Eclipse", multiplier: 14, candidates: [13.5, 14], confidence: "conflicted", note: "The Dec 2 helper tracker lists 13.5×; the Nov 29 community wiki lists 14×." },
    { name: "Hacker", multiplier: 15, candidates: [14, 15], confidence: "conflicted", note: "A Dec 2 tracker lists 14×; the Nov 29 community wiki lists 15×. Update 76 confirms the mutation exists, not its multiplier." },
  ] as { name: string; multiplier: number; candidates?: number[]; confidence: "medium" | "conflicted"; note?: string }[],

  rarities: [
    { name: "Common", note: "Lowest standard rarity" },
    { name: "Rare", note: "Below Epic" },
    { name: "Epic", note: "Below Legendary" },
    { name: "Legendary", note: "Below Mythic" },
    { name: "Mythic", note: "Below Brainrot God" },
    { name: "Brainrot God", note: "Below Secret" },
    { name: "Secret", note: "High-tier rarity with many possible sources, including machines, Lucky Blocks, rituals, and limited events" },
    { name: "OG", note: "Top rarity tier; examples include Strawberry Elephant, Meowl, and Spyder Elephant" },
  ] as Note[],

  availabilityLabels: {
    note: "Event, Limited, Exclusive, and Admin Abuse are availability/obtainment labels, not separate rarity tiers.",
  },

  bros: [
    { name: "Bird Bros", recipe: "Gobblino Uniciclino + Ventoliero Pavonero", income: "$77.5M/s", cashFee: "$23.5B", craftTime: "30 min" },
    { name: "Timmy Bros", recipe: "Tim Cheese + Grim Cheese", income: "$7.25M/s" },
    { name: "Ball Bros", recipe: "Futbolini Skatini + Tenini Ballini (archived Update 76 machine record)", recipeAlternatives: ["Tenini Ballini + Allesio (BrainrotIntel Update 77 panel)"], recipeConfidence: "conflicted", income: "$125M/s" },
    { name: "Scary Bros", recipe: "Scarino Crowino + Fishino Clownino", income: "$230M/s" },
    { name: "Cabin Bros", recipe: "Lionello Casarello + Bearito Cabinito", income: "$205M/s" },
    {
      name: "Sammyni Bros",
      recipe: "Sammyni Fattini + Sammyni Cakini",
      income: "$177.5M/s in the Update 75 lineup; some older individual-page data conflicts",
      cashFee: "$155B",
    },
    { name: "Machine Bros", recipe: "La Fuse Machine + La Craft Machine", income: "$145M/s" },
    { name: "Scorpi Bros", recipe: "Scorpino Coasterino + Scorpi Inferni", income: "$110M/s", cashFee: "$45B" },
    { name: "Tic Bros", recipe: "Jolly Jolly Sahur + Spooky Spooky Sahur", income: "$94M/s" },
    { name: "Nacho Bros", recipe: "Nacho Spyder + Nachorilla", income: "$82.5M/s" },
    { name: "Tang Bros", recipe: "Tang Tang Keletang + Fang Fang Draculang", income: "$64M/s" },
    { name: "Spinny Bros", recipe: "Spinny Hammy + Lavadorito Spinito", income: "$61.5M/s", cashFee: "$15.1B" },
    { name: "Noobini Bros", recipe: "Noobini Pizzanini + Noobini Santanini", income: "$11M/s" },
  ] as { name: string; recipe: string; income: string; cashFee?: string; craftTime?: string; recipeAlternatives?: string[]; recipeConfidence?: string }[],

  rituals: [
    {
      name: "Keyman Ritual",
      result: "Los Keymen",
      recipe:
        "Requires 4 players, each carrying 1 Keyman. They enter the cave-laboratory brainrot conveyor tunnel and stand in a square around the container, facing the center. The event is reported to be available at 3 AM EST or during Admin Abuse. Completing the ritual spawns Los Keymen, but the result still has to be purchased for $1.275B; it is not a free direct grant.",
      income: "$7.75M/s (community-reported by the Dec 2 roster and Dec 1 guide; a separate event page shows $0/s but explicitly says the base income is unconfirmed, so treat that as a placeholder rather than a confirmed zero).",
      fee: "$1.275B to purchase the spawned Los Keymen",
      update: 77,
    },
    {
      name: "Money Money Puggy Ritual",
      result: "Los Puggies",
      recipe:
        "Requires 2 Money Money Puggies. Players position them at the front sides of the Robux Shop to trigger the Money Rain event.",
      income: "$40M/s",
      update: 65,
    },
    {
      name: "1x1x1x1 Ritual",
      result: "1x1x1x1",
      recipe: "Historical ritual entry: place the four documented cursed components during the 1x1x1x1 event. Confirm exact live requirements before attempting.",
      update: 23,
    },
    {
      name: "Ay Mi Gatito Ritual",
      result: "Ay Mi Gatito",
      recipe: "Historical event ritual listed in the database. Confirm the exact circle, timing and required Brainrots from a current in-game guide before attempting.",
      update: 36,
    },
  ] as { name: string; result: string; recipe: string; income?: string; update: number }[],

  grails: [
    { name: "Los Dragons", obtain: "OG Craft Machine: Dragon Cannelloni + Dragon Gingerini + Dragon Aquanini", income: "$425M/s", rarity: "Secret" },
    { name: "Dragon Gingerini", obtain: "Santa's Fuse (historical; machine is not a permanent route)", income: "Disputed: $300M/s vs $350M/s", rarity: "Secret", incomeCandidates: [300_000_000, 350_000_000] },
    { name: "Strawberry Elephant", obtain: "Red Carpet spawn", income: "$750M/s", rarity: "OG" },
    { name: "Meowl", obtain: "Red Carpet spawn", income: "$600M/s", rarity: "OG" },
    { name: "Kitsune", obtain: "DLC code redemption (primary Update 76 route); a separate community-wiki note reports a one-off Sammy Bros Machine craft demonstration on Nov 24, 2026 using Papafrito + Puffin Muffin; can also be stolen", income: "$240M/s", rarity: "Secret" },
    { name: "Griffin", obtain: "Divine Fuse Machine; can also be stolen", income: "$400M/s", rarity: "Secret" },
    { name: "Keyman", obtain: "Admin Abuse spawn", income: "$2.4M/s", rarity: "Secret" },
    { name: "Los Keymen", obtain: "Keyman Ritual (4 Keymen)", income: "$7.75M/s (community-reported; another event page's $0/s is explicitly unconfirmed and treated as a placeholder)", rarity: "Secret" },
    { name: "Celestial Pegasus", obtain: "Secret Lucky Block (0.05% drop)", income: "$175M/s", rarity: "Secret" },
    { name: "Dragon Skeletonini", obtain: "Skull Lucky Block (0.1% drop)", income: "$325M/s", rarity: "Secret" },
    { name: "Love Love Bear", obtain: "Cupid's Machine (not the Heart Lucky Block)", income: "$225M/s", rarity: "Secret" },
  ],

  // Published traits with known multipliers as of the source snapshot; unknown values are kept separate.
  traits: [
    { name: "8×", note: "Strawberry" },
    { name: "7×", note: "Meowl" },
    { name: "6.5×", note: "John Pork; Pink Egg; Rainbow Balloon" },
    { name: "6×", note: "Skibidi" },
    { name: "5.5×", note: "Granny; 1 Year; Pink Balloon; Key (third-party tracker lists 5.5×; Update 77 wiki log omits its multiplier)" },
    { name: "5×", note: "Fire; Rose; Fireworks; Nyan; Lightning; Paint; Reindeer Pet; Blue Egg; Red Balloon; Brazil; 26; Lucky; Sun; Ball; Halo" },
    { name: "4.5×", note: "Burger; Aura Shades; :3; Chocolate; Jack O' Lantern Pet; Bunny Ears; most FIFA 2026 country traits (Colombia's multiplier is unlisted)" },
    { name: "4×", note: "Disco; Glitched; Claws; Zombie; Blue Balloon; Green Egg; Santa Hat; Indonesian; Sombrero" },
    { name: "3.75×", note: "Tie" },
    { name: "3.5×", note: "Spider; Matteo Hat; Green Balloon; RIP Gravestone; Drakonite Horns; Mazen Hat; Nachito Bear (Update 76 log); Sari Sponge (third-party tracker lists 3.5×; Update 77 wiki log omits its multiplier)" },
    { name: "3×", note: "Galactic; Explosive; Shark Fin; Bubblegum; Orange Balloon; Orange Egg; 10B; Skeleton; Witch Hat" },
    { name: "2.5×", note: "Comet-struck" },
    { name: "2×", note: "Taco; UFO; Snowy" },
    { name: "1.5×", note: "Wet" },
    { name: "0.5×", note: "Sleepy (special display modifier applied after the normal total is calculated)" },
    { name: "Unknown / not published", note: "Bull; Job Application; Bee; Fire Bee; Ice Bee; Queen Bee; Bat; Colombia FIFA 2026 trait" },
    {
      name: "How they stack",
      note:
        "Total income = base income × (mutation multiplier + sum of trait multipliers). One mutation can be applied to a Brainrot, while multiple traits can stack. Sleepy and similar display traits are applied after the normal total is calculated.",
    },
  ] as Note[],

  updateHighlights: [
    { update: 77, date: "2026-11-28", name: "Bird Bros", rarity: "Secret", income: "$77.5M/s", obtain: "Bros Machine: Gobblino Uniciclino + Ventoliero Pavonero", confidence: "high" },
    { update: 77, date: "2026-11-28", name: "Los Keymen", rarity: "Secret", income: "$7.75M/s", obtain: "Keyman Ritual (four Keymen)", confidence: "medium" },
    { update: 77, date: "2026-11-28", name: "Keyman", rarity: "Secret", income: "$2.4M/s", obtain: "Admin Abuse / Red Carpet", confidence: "high" },
    { update: 76, date: "2026-11-21", name: "Kitsune", rarity: "Secret", income: "$240M/s", obtain: "DLC code redemption (primary)", confidence: "high" },
    { update: 76, date: "2026-11-21", name: "Papafrito", rarity: "Secret", income: "$105M/s", obtain: "DLC", confidence: "medium" },
    { update: 76, date: "2026-11-21", name: "Puffin Muffin", rarity: "Brainrot God", income: "$324.5K/s", obtain: "DLC", confidence: "medium" },
    { update: 71, date: "2026-10-17", name: "Slushi Huski", rarity: "Brainrot God", income: "$322.5K/s", obtain: "Hourly Skeleton event (first listed in Update 71); repeated on the Update 76 tracker page but not a new Update 76 release", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Scary Bros", rarity: "Secret", income: "$230M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Cabin Bros", rarity: "Secret", income: "$205M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Sammyni Bros", rarity: "Secret", income: "$177.5M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Machine Bros", rarity: "Secret", income: "$145M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Scorpi Bros", rarity: "Secret", income: "$110M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Tic Bros", rarity: "Secret", income: "$94M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Nacho Bros", rarity: "Secret", income: "$82.5M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Tang Bros", rarity: "Secret", income: "$64M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Spinny Bros", rarity: "Secret", income: "$61.5M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 75, date: "2026-11-14", name: "Noobini Bros", rarity: "Secret", income: "$11M/s", obtain: "Bros Machine", confidence: "medium" },
    { update: 74, date: "2026-11-07", name: "Balloon Baboon", rarity: "Secret", income: "$23.5M/s", obtain: "Red Carpet update", confidence: "medium" },
    { update: 74, date: "2026-11-07", name: "Bling Luming", rarity: "Secret", income: "$2.6M/s", obtain: "Red Carpet update", confidence: "medium" },
    { update: 73, date: "2026-10-31", name: "Puppetmaster", rarity: "Secret", income: "$177.5M/s", obtain: "Headless Merchant / Trick or Treat event", confidence: "medium" },
    { update: 73, date: "2026-10-31", name: "Scarino Crowino", rarity: "Secret", income: "$135M/s", obtain: "Headless Merchant / Trick or Treat event", confidence: "medium" },
    { update: 73, date: "2026-10-31", name: "Scorpi Inferni", rarity: "Secret", income: "$76M/s", obtain: "Headless Merchant / Trick or Treat event", confidence: "medium" },
    { update: 73, date: "2026-10-31", name: "Jacko Jakat", rarity: "Secret", income: "$41M/s", obtain: "Headless Merchant / Trick or Treat event", confidence: "medium" },
    { update: 73, date: "2026-10-31", name: "Spooky Kart", rarity: "Secret", income: "$13M/s", obtain: "Headless Merchant / Trick or Treat event", confidence: "medium" },
    { update: 71, date: "2026-10-17", name: "Skelly and Coffy", rarity: "Secret", income: "$155M/s", obtain: "Hourly Skeleton event", confidence: "medium" },
    { update: 71, date: "2026-10-17", name: "Medusini and Demonini", rarity: "Secret", income: "$180M/s", obtain: "Hourly Skeleton event", confidence: "medium" },
    { update: 71, date: "2026-10-17", name: "Arca Bros", rarity: "Secret", income: "$250M/s", obtain: "Merch code", confidence: "medium" },
    { update: 71, date: "2026-10-17", name: "Cobra Gelato", rarity: "Secret", income: "$77.5M/s", obtain: "Merch code", confidence: "medium" },
  ] as { update: number; date: string; name: string; rarity: string; income: string; obtain: string; confidence: string }[],

  /** Dated Update 75 balance patch. This is an update-specific source, not an estimate. */
  balanceChanges: [
    { name: "Plant Bros", previous: 300_000_000, current: 350_000_000, direction: "buff" },
    { name: "Polaroidini", previous: 55_000_000, current: 300_000_000, direction: "buff" },
    { name: "Draculino", previous: 120_000_000, current: 250_000_000, direction: "buff" },
    { name: "Cola Cat", previous: 160_000_000, current: 185_000_000, direction: "buff", note: "Update 75 log settles the income at $185M/s; rarity remains disputed between Secret and Brainrot God." },
    { name: "Antonio", previous: 125_000_000, current: 150_000_000, direction: "buff", note: "Update 75 log's former value is $125M/s; older mirror row had $55M/s." },
    { name: "Lionello Casarello", previous: 58_500_000, current: 120_000_000, direction: "buff" },
    { name: "Sammyni Cakini", previous: 85_000_000, current: 110_000_000, direction: "buff" },
    { name: "Spooketti Tualetti", previous: 77_500_000, current: 107_500_000, direction: "buff" },
    { name: "Bearito Cabinito", previous: 72_500_000, current: 105_000_000, direction: "buff" },
    { name: "Sammyni Spookyni", previous: 80_000_000, current: 97_500_000, direction: "buff" },
    { name: "Scorpi Inferni", previous: 76_000_000, current: 85_000_000, direction: "buff" },
    { name: "Lavamanta", previous: 28_500_000, current: 82_500_000, direction: "buff" },
    { name: "Candini Fluffini", previous: 57_500_000, current: 72_500_000, direction: "buff" },
    { name: "Spooky Spooky Sahur", previous: 46_000_000, current: 62_500_000, direction: "buff" },
    { name: "Tosto Dino", previous: 27_000_000, current: 41_000_000, direction: "buff" },
    { name: "Ranito Pepito", previous: 950_000, current: 27_000_000, direction: "buff" },
    { name: "Qamar Camelamp", previous: 3_300_000, current: 21_000_000, direction: "buff" },
    { name: "Futbolini Skatini", previous: 4_500_000, current: 11_000_000, direction: "buff" },
    { name: "Cooki and Milki", previous: 155_000_000, current: 140_000_000, direction: "nerf" },
    { name: "Burguro And Fryuro", previous: 150_000_000, current: 135_000_000, direction: "nerf" },
    { name: "Reinito Sleighito", previous: 140_000_000, current: 125_000_000, direction: "nerf" },
    { name: "Sammyni Truckini", previous: 110_000_000, current: 87_500_000, direction: "nerf" },
    { name: "Mieteteira Bicicleteira", previous: 26_000_000, current: 20_000_000, direction: "nerf" },
    { name: "Los Candies", previous: 23_000_000, current: 18_000_000, direction: "nerf" },
    { name: "Bacuru and Egguru", previous: 16_000_000, current: 13_500_000, direction: "nerf", note: "The Update 75 log's former value is $16M/s; another older list says $24M/s." },
  ] as { name: string; previous: number; current: number; direction: "buff" | "nerf"; note?: string }[],

  /** Explicit unresolved disagreements. Values are kept as candidates, never averaged. */
  incomeConflicts: [
    { name: "Bunny and Eggy", candidates: [185_000_000, 170_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "No later balance log found to settle this disagreement." },
    { name: "Hydra Bunny", candidates: [170_000_000, 185_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "The sources reverse the values; the Egg Lucky Block page's 0.05% drop chance is a separate question and is also disputed." },
    { name: "Kalika Bros", candidates: [190_000_000, 115_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "No dated rebalance log found to settle this disagreement." },
    { name: "Popcuru and Fizzuru", candidates: [115_000_000, 170_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "No dated rebalance log found to settle this disagreement." },
    { name: "Fishino Clownino", candidates: [120_000_000, 47_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "Used as a Scary Bros ingredient; the income values disagree." },
    { name: "La Secret Combinasion", candidates: [95_000_000, 125_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "The Secret Lucky Block table lists this at 0.5%; the base income conflict is unresolved." },
    { name: "Hydra Dragon Cannelloni", candidates: [350_000_000, 300_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "The mirror annotates $350M/s as a former value, but the direction/date of the change has not been independently confirmed." },
    { name: "Dragon Gingerini", candidates: [300_000_000, 350_000_000], sourceOrder: ["steal-a-brainrot.org values list", "Dec 2 wiki-mirror roster"], note: "Historical Santa Fuse obtainment is documented; base income remains disputed." },
    { name: "Tirilikalika Tirilikalako", aliases: ["Tirilikalika Tirilikaliko"], candidates: [82_500_000, 42_500_000], sourceOrder: ["steal-a-brainrot.org values list spelling Tirilikaliko", "Dec 2 wiki-mirror spelling Tirilikalako"], note: "Both spelling and base income differ across sources." },
  ] as { name: string; aliases?: string[]; candidates: number[]; sourceOrder: string[]; note: string }[],

  /** Non-Bros output made by the Bros Machine: keep it separate from the 13 Bros outputs. */
  machineRecipes: [
    { machine: "Bros Machine", result: "Kitsune", recipe: "Papafrito + Puffin Muffin", income: "$240M/s", update: 76, confidence: "low", note: "A separate Kitsune page reports Sammy demonstrated this one-off recipe on Nov 24, 2026. The dated Update 76 launch record lists Kitsune as a DLC code reward and lists only Ball Bros and Timmy Bros as its Bros Machine outputs. Treat the craft as a reported one-off/admin demonstration, not a standard repeatable recipe; DLC redemption is the primary documented route." },
  ] as { machine: string; result: string; recipe: string; income: string; update: number; confidence: string; note: string }[],

  codesStatus: {
    checked: "2026-12-02",
    summary: "A Dec 2 community code tracker reports no active codes. Keep unconfirmed code claims out of the active-code UI until redemption succeeds in-game.",
    source: "https://poodadoogaming.com/steal-a-brainrot/codes",
  },

  codes: [
    { code: "BESTBRAINROTEVER", reward: "La Vacca Saturno Saturnita", status: "unconfirmed" },
    { code: "saturn", reward: "La Vacca Saturno Saturnita (reported Nov 19, 2026)", status: "unconfirmed" },
  ] as { code: string; reward: string; status: "active" | "expired" | "unconfirmed" }[],

  records: [
    { when: "Oct 11, 2025", record: "Reported concurrent-player record: 25,868,678; verify the current record holder before presenting as a live record." },
    { when: "Jan 17, 2026", record: "Reported Bruno Mars concert concurrent-viewer record: 12,862,161." },
    { when: "Jan 2026", record: "Reported plush sales: 50,000 in 24 hours; source verification recommended." },
  ],

  eventAndBaseSystems: [
    { name: "Admin Abuse", note: "Developer-run live event where special spawns, Lucky Blocks, gifts and server activities may appear. A past spawn does not guarantee a future spawn." },
    { name: "Taco Tuesday", note: "Recurring Taco-themed Admin Abuse/event route; the exact schedule and block stock can change." },
    { name: "Advent Calendar", note: "Login-streak reward system. Some historical Lucky Block rewards required cumulative check-ins; a screenshot from one calendar year should not be reused as a permanent reward schedule." },
    { name: "Trading Plaza", note: "Player-to-player trades. Compare the exact Brainrot, mutation and traits, and confirm both sides before accepting." },
    { name: "Brainrot Dealer / Headless Merchant", note: "Timed or rotating shop-style systems. Stock, prices and availability can change; save dated screenshots before treating a listing as current." },
    { name: "Fishing / event minigames", note: "Limited-time activities can provide Brainrots or event items. Separate the reward route from a permanent machine recipe." },
    { name: "Egg Hunt / Egg Incubator", note: "Egg events and incubator mechanics are distinct from Lucky Block opening. Do not apply Lucky Block odds to eggs." },
  ],

  glossary: [
    { term: "Base income", definition: "The Brainrot's cash generated per second before any mutation/trait adjustments." },
    { term: "Mutation", definition: "A multiplier or special version applied to a Brainrot; use the current mutation table, not a dated event screenshot." },
    { term: "Trait", definition: "A separate modifier that can stack under the game's current trait rules. Verify the active stacking formula before calculating exact income." },
    { term: "Chance", definition: "The listed percentage for a single opening, not the probability after several openings." },
    { term: "1 in N", definition: "The reciprocal form of a chance: for example 0.1% is 1 in 1,000 on average." },
    { term: "Expected openings", definition: "The long-run average number of attempts to first success, not a guaranteed number of tries." },
    { term: "Premium block", definition: "A Robux or bundle-distributed block variant. Do not assume it uses the ordinary block's reward pool unless verified." },
    { term: "Event currency", definition: "A limited currency such as Honey, Candy Corn, Candy Canes, Gold Coins or Easter Coins; do not add it to cash prices." },
    { term: "READY!", definition: "A captured interface state indicating the block can be opened in that moment; it does not establish permanent availability." },
    { term: "Rarity vs availability", definition: "Rarity labels describe item tiers; Event, Limited, Exclusive and Admin Abuse describe access/status, not extra rarity tiers." },
  ],

  commonMisconceptions: [
    { claim: "More global luck means better Lucky Block drops.", correction: "The consulted Lucky Block guide says global luck boosts do not alter Lucky Block outcomes." },
    { claim: "Every Halloween Lucky Block is the same.", correction: "Spooky Lucky Block and Skull Lucky Block have different rosters and separate historical event windows." },
    { claim: "Eclipse Lucky Block uses the normal Secret table.", correction: "The Eclipse reward is a special wheel-awarded mutated Secret block; its own opening pool is undocumented." },
    { claim: "1 in 2,000 means guaranteed by 2,000 opens.", correction: "It means a 0.05% single-open chance; even 2,000 independent openings still leave a meaningful miss chance." },
    { claim: "A block's Robux bundle price is its standalone price.", correction: "A base bundle can include one or more Premium blocks; record the bundle and item separately." },
    { claim: "A historical price means the block is currently buyable.", correction: "Availability is event and region dependent. Record the date and the exact shop/event context." },
  ],

  auditRules: [
    "Prefer a dated update/balance log over an older character page for income changes.",
    "Prefer a block-specific page over a general guide for stealability, opening behavior and the block's own event route.",
    "Keep the normal block, Premium bundle, mutated block and wheel reward as separate records when their mechanics differ.",
    "Do not normalize an odds table to 100% unless the source actually establishes that the missing probability is only rounding.",
    "Do not compute expected income per opening when any probability is missing, the total is not 100%, or any reward income is disputed.",
    "Keep player-reported values separate from community-wiki values until a matching in-game screenshot or current official announcement resolves the conflict.",
    "Use full names exactly as shown in the current game interface; reskins and similar names are not interchangeable entries.",
  ],

};

// ============================================================================
// SAB INTELLIGENCE ENGINE — searchable knowledge graph + local analyst + LLM hook
// ============================================================================
// This layer is deterministic and offline by default. It does NOT pretend to be
// a trained LLM. Connect a model with createSABAgent(provider) for natural
// language generation; its factual context is still built from this database.

export interface SABTraitRecord {
  name: string;
  multiplier?: number;
  confidence: "medium" | "community-reported" | "unknown";
  specialPostCalculation?: boolean;
  note?: string;
}

function splitTraitNames(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const character of value) {
    if (character === "(") depth += 1;
    if (character === ")") depth = Math.max(0, depth - 1);
    if (character === ";" && depth === 0) { parts.push(current); current = ""; }
    else current += character;
  }
  if (current.trim()) parts.push(current);
  return parts.map((part) => part.replace(/\s*\([^)]*\)/g, "").trim()).filter(Boolean);
}

/** Individual, searchable trait entries derived from the preserved grouped DB.traits field. */
export const SAB_TRAIT_INDEX: SABTraitRecord[] = DB.traits.flatMap((group) => {
  if (/how they stack/i.test(group.name)) return [];
  const number = group.name.match(/^(\d+(?:\.\d+)?)×$/);
  const multiplier = number ? Number(number[1]) : undefined;
  const isUnknown = multiplier == null;
  return splitTraitNames(group.note).map((name) => {
    const specialPostCalculation = /^sleepy$/i.test(name);
    const communityReported = /^(key|sari sponge)$/i.test(name);
    const note = communityReported
      ? "Multiplier appears in a third-party tracker; the relevant update log does not publish the exact factor."
      : specialPostCalculation
        ? "Separate 0.5× display modifier applied after the normal trait/mutation total."
        : undefined;
    return {
      name,
      ...(multiplier == null ? {} : { multiplier }),
      confidence: isUnknown ? "unknown" as const : communityReported ? "community-reported" as const : "medium" as const,
      specialPostCalculation,
      ...(note ? { note } : {}),
    };
  });
}).filter((item, index, all) => all.findIndex((candidate) => sabNormalize(candidate.name) === sabNormalize(item.name)) === index);

export type SABConfidence = "high" | "medium" | "community-reported" | "low" | "conflicted" | "unknown";
export type SABIntent =
  | "block_lookup"
  | "drop_odds"
  | "probability"
  | "brainrot_lookup"
  | "obtain_route"
  | "recipe_lookup"
  | "income_calculation"
  | "mutation_lookup"
  | "trait_lookup"
  | "compare_blocks"
  | "compare_brainrots"
  | "roster_lookup"
  | "code_lookup"
  | "sammy_lookup"
  | "trade_value_lookup"
  | "event_lookup"
  | "database_audit"
  | "general_search";

export type SABSourceKind = "lucky-block" | "grail-list" | "bros-machine" | "ritual" | "machine" | "timeline" | "mutation" | "trait" | "obtain-method";

export interface SABBrainrotEntry {
  name: string;
  aliases: string[];
  rarity?: string;
  incomePerSecond?: number;
  incomeCandidates?: number[];
  incomeLabel?: string;
  confidence: SABConfidence;
  obtainedFrom: string[];
  appearsInBlocks: string[];
  recipeMentions: string[];
  notes: string[];
}

export interface SABKnowledgeMatch {
  title: string;
  kind: SABSourceKind | "brainrot" | "lucky-block" | "glossary" | "fact" | "warning";
  summary: string;
  confidence: SABConfidence;
  score: number;
  sources: string[];
}

export interface SABAnswer {
  text: string;
  intent: SABIntent;
  confidence: SABConfidence;
  matchedEntities: string[];
  evidence: SABKnowledgeMatch[];
  warnings: string[];
  suggestedQuestions: string[];
}

export interface SABDropAnalysis {
  block: string;
  target: string;
  chancePct: number | null;
  chanceType: "listed" | "community-reported" | "unpublished";
  expectedOpenings: number | null;
  chances: { openings: number; atLeastOnePct: number }[];
  expectedCashCostToHit: number | null;
  warnings: string[];
}

export interface SABDatabaseAudit {
  blockCount: number;
  dropRecordCount: number;
  uniqueBrainrotCount: number;
  duplicateBlockIds: string[];
  duplicateDrops: { block: string; names: string[] }[];
  oddsIssues: { block: string; totalPct: number | null; status: string }[];
  conflicts: { field: string; issue: string; handling: string }[];
  incomeConflictCount: number;
  rosterReportedCount: number;
  overall: "clean" | "needs-review" | "conflicted";
}

export interface SABAIProviderRequest {
  systemPrompt: string;
  userPrompt: string;
  trustedContext: string;
  conversation: { role: "user" | "assistant"; content: string }[];
  toolDescriptions: { name: string; description: string }[];
  /** Execute a local SAB function directly during model tool orchestration. */
  invokeTool: (name: SABToolName, args?: Record<string, unknown>) => unknown;
}

export type SABAIProvider = (request: SABAIProviderRequest) => Promise<string>;

const SAB_FORMAT_VERSION = "1.0.0";
const SAB_MAX_CONTEXT_CHARS = 18_000;

function sabNormalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function sabTokens(value: string): string[] {
  return sabNormalize(value).split(/\s+/).filter((token) => token.length > 1);
}

function sabLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = Array<number>(b.length + 1);
    current[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      current[j] = Math.min(current[j - 1]! + 1, previous[j]! + 1, previous[j - 1]! + cost);
    }
    previous = current;
  }
  return previous[b.length]!;
}

function sabSimilarity(a: string, b: string): number {
  const left = sabNormalize(a);
  const right = sabNormalize(b);
  if (!left || !right) return 0;
  if (left === right) return 1;
  if (left.includes(right) || right.includes(left)) return Math.min(left.length, right.length) / Math.max(left.length, right.length) * 0.25 + 0.75;
  const distanceScore = 1 - sabLevenshtein(left, right) / Math.max(left.length, right.length);
  const aTokens = new Set(sabTokens(left));
  const bTokens = new Set(sabTokens(right));
  const intersection = [...aTokens].filter((token) => bTokens.has(token)).length;
  const union = new Set([...aTokens, ...bTokens]).size;
  const tokenScore = union ? intersection / union : 0;
  return Math.max(distanceScore, tokenScore * 0.92);
}

function sabParseIncome(value?: string): number | undefined {
  if (!value) return undefined;
  const match = value.replace(/,/g, "").match(/\$\s*(\d+(?:\.\d+)?)\s*([KMB])?\s*\/\s*s/i);
  if (!match) return undefined;
  const amount = Number(match[1]);
  const suffix = (match[2] ?? "").toUpperCase();
  const scale = suffix === "B" ? 1_000_000_000 : suffix === "M" ? 1_000_000 : suffix === "K" ? 1_000 : 1;
  return amount * scale;
}

function sabFormatIncome(value: number): string {
  if (value >= 1_000_000_000) return `$${Number((value / 1_000_000_000).toFixed(3))}B/s`;
  if (value >= 1_000_000) return `$${Number((value / 1_000_000).toFixed(3))}M/s`;
  if (value >= 1_000) return `$${Number((value / 1_000).toFixed(3))}K/s`;
  return `$${Number(value.toFixed(2))}/s`;
}

function sabFormatCash(value: number): string {
  if (value >= 1_000_000_000_000) return `$${Number((value / 1_000_000_000_000).toFixed(3))}T`;
  if (value >= 1_000_000_000) return `$${Number((value / 1_000_000_000).toFixed(3))}B`;
  if (value >= 1_000_000) return `$${Number((value / 1_000_000).toFixed(3))}M`;
  if (value >= 1_000) return `$${Number((value / 1_000).toFixed(3))}K`;
  return `$${Number(value.toFixed(2))}`;
}

function sabAddUnique(list: string[], value?: string): void {
  if (value && !list.some((entry) => sabNormalize(entry) === sabNormalize(value))) list.push(value);
}

function sabInferConfidence(status?: string): SABConfidence {
  if (status === "documented" || status === "confirmed") return "high";
  if (status === "partial" || status === "expected") return "medium";
  if (status === "conflicted") return "conflicted";
  if (status === "unconfirmed") return "low";
  return "unknown";
}

/**
 * Builds an index from the actual database records. It deliberately keeps
 * competing incomes separate instead of inventing a single consensus number.
 */
export function buildSABBrainrotIndex(): SABBrainrotEntry[] {
  const index = new Map<string, SABBrainrotEntry>();
  const get = (name: string): SABBrainrotEntry => {
    const key = sabNormalize(name);
    const existing = index.get(key);
    if (existing) return existing;
    const created: SABBrainrotEntry = {
      name,
      aliases: [],
      confidence: "unknown",
      obtainedFrom: [],
      appearsInBlocks: [],
      recipeMentions: [],
      notes: [],
    };
    index.set(key, created);
    return created;
  };

  for (const block of LUCKY_BLOCKS) {
    for (const drop of block.drops) {
      const entry = get(drop.name);
      if (drop.rarity) entry.rarity = drop.rarity;
      if (drop.incomePerSecond != null) entry.incomePerSecond = drop.incomePerSecond;
      if (drop.incomeCandidates?.length) entry.incomeCandidates = [...drop.incomeCandidates];
      entry.confidence = drop.incomeCandidates?.length || drop.note ? "conflicted" : sabInferConfidence(block.dataStatus);
      sabAddUnique(entry.appearsInBlocks, block.name);
      sabAddUnique(entry.obtainedFrom, `${block.name} (${drop.chancePct != null ? `${drop.chancePct}% listed` : drop.reportedChancePct != null ? `${drop.reportedChancePct}% reported` : "chance unpublished"})`);
      if (drop.note) sabAddUnique(entry.notes, drop.note);
    }
  }

  for (const grail of DB.grails) {
    const entry = get(grail.name);
    entry.rarity = grail.rarity;
    entry.incomeLabel = grail.income;
    const parsed = sabParseIncome(grail.income);
    if (parsed != null && entry.incomePerSecond == null) entry.incomePerSecond = parsed;
    sabAddUnique(entry.obtainedFrom, grail.obtain);
    if (/disputed|conflict|user-reported|verify/i.test(grail.income)) {
      entry.confidence = "conflicted";
      sabAddUnique(entry.notes, grail.income);
    } else if (entry.confidence === "unknown") {
      entry.confidence = "medium";
    }
  }

  // Merge recent update releases so important recent Brainrots are searchable
  // even when they are not present in a Lucky Block or the short grail list.
  for (const highlight of DB.updateHighlights) {
    const entry = get(highlight.name);
    entry.rarity = entry.rarity ?? highlight.rarity;
    const parsed = sabParseIncome(highlight.income);
    if (parsed != null) {
      if (entry.incomePerSecond == null) entry.incomePerSecond = parsed;
      else if (entry.incomePerSecond !== parsed) {
        entry.incomeCandidates = [...new Set([...(entry.incomeCandidates ?? []), entry.incomePerSecond, parsed])];
        entry.confidence = "conflicted";
      }
    }
    if (!entry.incomeLabel) entry.incomeLabel = highlight.income;
    sabAddUnique(entry.obtainedFrom, highlight.obtain);
    sabAddUnique(entry.notes, `Update ${highlight.update} (${highlight.date}); update highlight confidence: ${highlight.confidence}.`);
    if (entry.confidence === "unknown" || (highlight.confidence === "high" && !entry.incomeCandidates?.length && parsed != null && entry.incomePerSecond === parsed)) {
      entry.confidence = highlight.confidence === "high" ? "high" : "medium";
    }
  }

  for (const bro of DB.bros) {
    const result = get(bro.name);
    result.incomeLabel = bro.income;
    const parsed = sabParseIncome(bro.income);
    if (parsed != null) result.incomePerSecond = parsed;
    result.confidence = bro.recipeConfidence === "conflicted" ? "conflicted" : "medium";
    sabAddUnique(result.obtainedFrom, `Bros Machine: ${bro.recipe}`);
    if (bro.recipeAlternatives?.length) {
      for (const alternative of bro.recipeAlternatives) sabAddUnique(result.notes, `Recipe conflict for ${bro.name}: ${bro.recipe} OR ${alternative}. Verify the current in-game machine before using ingredients.`);
    }
    for (const ingredient of [bro.recipe, ...(bro.recipeAlternatives ?? [])].flatMap((recipe) => recipe.split(/\s*\+\s*/))) {
      const part = ingredient.trim().replace(/\s*\([^)]*\)\s*$/, "");
      if (part) sabAddUnique(get(part).recipeMentions, `${bro.name} recipe ingredient${bro.recipeConfidence === "conflicted" ? " (reported alternative; verify)" : ""}`);
    }
  }

  for (const ritual of DB.rituals) {
    const result = get(ritual.result);
    result.confidence = ritual.income?.toLowerCase().includes("disputed") ? "conflicted" : "medium";
    sabAddUnique(result.obtainedFrom, `${ritual.name}: ${ritual.recipe}`);
    if (ritual.income) sabAddUnique(result.notes, ritual.income);
  }

  // Update 75 is a dated balance patch: apply its current values over older page snapshots.
  for (const change of DB.balanceChanges) {
    const entry = get(change.name);
    entry.incomePerSecond = change.current;
    entry.incomeLabel = `${sabFormatIncome(change.current)} (Update 75; previously ${sabFormatIncome(change.previous)})`;
    entry.confidence = "medium";
    sabAddUnique(entry.notes, `Update 75 balance patch (2026-11-14): ${change.direction} from ${sabFormatIncome(change.previous)} to ${sabFormatIncome(change.current)}.${change.note ? ` ${change.note}` : ""}`);
  }

  // Source disagreements always override a single parsed number: keep candidates and withhold a false precision.
  for (const conflict of DB.incomeConflicts) {
    const entry = get(conflict.name);
    delete entry.incomePerSecond;
    entry.incomeCandidates = [...conflict.candidates];
    entry.incomeLabel = `Disputed: ${conflict.candidates.map(sabFormatIncome).join(" vs ")}`;
    entry.confidence = "conflicted";
    for (const alias of conflict.aliases ?? []) sabAddUnique(entry.aliases, alias);
    sabAddUnique(entry.notes, `${conflict.note} Sources: ${conflict.sourceOrder.join(" vs ")}.`);
  }

  // Apply only explicit session/user corrections; none are assumed by default.
  for (const override of DB.playerReportedOverrides) {
    const entry = get(override.entity);
    if (override.field === "baseIncomePerSecond") {
      const parsed = sabParseIncome(override.value);
      if (parsed != null) entry.incomePerSecond = parsed;
      entry.incomeLabel = `${override.value} (player-reported; source conflict retained)`;
      entry.confidence = "conflicted";
      sabAddUnique(entry.notes, override.verification);
    }
  }

  return [...index.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const BRAINROT_INDEX: SABBrainrotEntry[] = buildSABBrainrotIndex();

/** Fuzzy search across blocks, Brainrots, recipes, rituals, events and glossary. */
export function searchSABKnowledge(query: string, limit = 8): SABKnowledgeMatch[] {
  const cleaned = query.trim();
  if (!cleaned) return [];
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) throw new RangeError("limit must be an integer from 1 to 50");
  const matches: SABKnowledgeMatch[] = [];
  const normalizedQuery = sabNormalize(cleaned);

  for (const block of LUCKY_BLOCKS) {
    const score = Math.max(sabSimilarity(cleaned, block.name), ...block.drops.map((drop) => sabSimilarity(cleaned, drop.name)));
    if (score >= 0.56 || normalizedQuery.includes(sabNormalize(block.name))) {
      matches.push({
        title: block.name,
        kind: "lucky-block",
        summary: `${block.drops.length} listed drops; ${block.availability}; odds ${validateLuckyBlockOdds(block).status}.`,
        confidence: sabInferConfidence(block.dataStatus),
        score,
        sources: block.sources,
      });
    }
  }

  for (const brainrot of BRAINROT_INDEX) {
    const names = [brainrot.name, ...brainrot.aliases];
    const score = Math.max(...names.map((name) => sabSimilarity(cleaned, name)));
    if (score >= 0.48 || normalizedQuery.includes(sabNormalize(brainrot.name))) {
      matches.push({
        title: brainrot.name,
        kind: "brainrot",
        summary: [brainrot.rarity, brainrot.incomeLabel ?? (brainrot.incomePerSecond != null ? sabFormatIncome(brainrot.incomePerSecond) : undefined), brainrot.appearsInBlocks.length ? `In ${brainrot.appearsInBlocks.join(", ")}` : undefined].filter(Boolean).join(" · ") || "Known name; additional details are incomplete.",
        confidence: brainrot.confidence,
        score,
        sources: [...brainrot.appearsInBlocks],
      });
    }
  }

  for (const bro of DB.bros) {
    const score = Math.max(sabSimilarity(cleaned, bro.name), sabSimilarity(cleaned, bro.recipe));
    if (score >= 0.46 || normalizedQuery.includes(sabNormalize(bro.name))) {
      matches.push({ title: bro.name, kind: "bros-machine", summary: `${bro.recipe} → ${bro.income}${bro.craftTime ? ` · ${bro.craftTime}` : ""}${bro.recipeAlternatives?.length ? ` · Recipe conflict: ${bro.recipeAlternatives.join("; ")}` : ""}`, confidence: bro.recipeConfidence === "conflicted" ? "conflicted" : "medium", score, sources: ["DB.bros", BLOCK_SOURCES.update76] });
    }
  }

  for (const item of DB.machineRecipes) {
    const score = Math.max(sabSimilarity(cleaned, item.result), sabSimilarity(cleaned, item.recipe));
    if (score >= 0.48 || normalizedQuery.includes(sabNormalize(item.result))) {
      matches.push({ title: item.result, kind: "bros-machine", summary: `${item.machine}: ${item.recipe} → ${item.result} (${item.income}). ${item.note}`, confidence: item.confidence === "conflicted" ? "conflicted" : "medium", score, sources: [BLOCK_SOURCES.update76] });
    }
  }

  for (const ritual of DB.rituals) {
    const score = Math.max(sabSimilarity(cleaned, ritual.name), sabSimilarity(cleaned, ritual.result), sabSimilarity(cleaned, ritual.recipe));
    if (score >= 0.43 || normalizedQuery.includes(sabNormalize(ritual.result))) {
      matches.push({ title: ritual.name, kind: "ritual", summary: `${ritual.result}: ${ritual.recipe}`, confidence: ritual.income?.toLowerCase().includes("disputed") ? "conflicted" : "medium", score, sources: ["DB.rituals"] });
    }
  }

  for (const machine of DB.machineIndex) {
    const score = Math.max(sabSimilarity(cleaned, machine.name), sabSimilarity(cleaned, machine.result));
    if (score >= 0.52 || normalizedQuery.includes(sabNormalize(machine.name))) {
      matches.push({ title: machine.name, kind: "machine", summary: `${machine.inputs} → ${machine.result}. ${machine.availability}`, confidence: "medium", score, sources: ["DB.machineIndex"] });
    }
  }

  for (const item of DB.mutationCatalog) {
    const score = Math.max(sabSimilarity(cleaned, item.name), sabSimilarity(cleaned, item.note ?? ""));
    if (score >= 0.55 || normalizedQuery.includes(sabNormalize(item.name))) {
      matches.push({ title: item.name, kind: "mutation", summary: `${item.multiplier}×${item.candidates ? ` (candidates ${item.candidates.join("× / ")}×)` : ""}${item.note ? ` · ${item.note}` : ""}`, confidence: item.confidence, score, sources: ["DB.mutationCatalog"] });
    }
  }

  for (const item of SAB_TRAIT_INDEX) {
    const score = sabSimilarity(cleaned, item.name);
    if (score >= 0.58 || normalizedQuery.includes(sabNormalize(item.name))) {
      matches.push({ title: item.name, kind: "trait", summary: item.multiplier == null ? "Multiplier not published in the current source set." : `${item.multiplier}×${item.specialPostCalculation ? " (post-calculation modifier)" : ""}${item.note ? ` · ${item.note}` : ""}`, confidence: item.confidence, score, sources: ["DB.traits", "SAB_TRAIT_INDEX"] });
    }
  }

  for (const item of DB.timeline) {
    const score = sabSimilarity(cleaned, item.event);
    if (score >= 0.50) matches.push({ title: item.date, kind: "timeline", summary: item.event, confidence: /scheduled|planned|expected/i.test(item.date + item.event) ? "low" : "medium", score, sources: ["DB.timeline"] });
  }

  for (const item of DB.glossary) {
    const score = Math.max(sabSimilarity(cleaned, item.term), sabSimilarity(cleaned, item.definition));
    if (score >= 0.55) matches.push({ title: item.term, kind: "glossary", summary: item.definition, confidence: "high", score, sources: ["DB.glossary"] });
  }

  for (const item of DB.surprisingFacts) {
    const score = Math.max(sabSimilarity(cleaned, item.fact), sabSimilarity(cleaned, item.whyItMatters));
    if (score >= 0.52) matches.push({ title: item.fact, kind: "fact", summary: item.whyItMatters, confidence: "medium", score, sources: ["DB.surprisingFacts"] });
  }

  const deduped = new Map<string, SABKnowledgeMatch>();
  for (const match of matches) {
    const key = `${match.kind}:${sabNormalize(match.title)}`;
    const old = deduped.get(key);
    if (!old || old.score < match.score) deduped.set(key, match);
  }
  return [...deduped.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

/** Find every documented Lucky Block containing a Brainrot, including reported-only rates. */
export function findLuckyBlockRoutes(brainrotName: string): {
  brainrot: string;
  routes: { block: string; chancePct: number | null; chanceType: "listed" | "community-reported" | "unpublished"; incomePerSecond?: number; notes: string[] }[];
  confidence: SABConfidence;
} {
  const target = BRAINROT_INDEX.find((entry) => sabSimilarity(brainrotName, entry.name) >= 0.80);
  const canonicalName = target?.name ?? brainrotName;
  const routes = LUCKY_BLOCKS.flatMap((block) => {
    const drop = block.drops.find((item) => sabNormalize(item.name) === sabNormalize(canonicalName));
    if (!drop) return [];
    return [{
      block: block.name,
      chancePct: drop.chancePct ?? drop.reportedChancePct ?? null,
      chanceType: drop.chancePct != null ? "listed" as const : drop.reportedChancePct != null ? "community-reported" as const : "unpublished" as const,
      ...(drop.incomePerSecond == null ? {} : { incomePerSecond: drop.incomePerSecond }),
      notes: [block.dataStatus !== "documented" ? `Block data status: ${block.dataStatus}.` : "", drop.note ?? ""].filter(Boolean),
    }];
  });
  return { brainrot: canonicalName, routes, confidence: routes.some((route) => route.chanceType !== "listed") ? "conflicted" : routes.length ? "medium" : "unknown" };
}

/** Calculate a target drop's probability and expected cash cost without promising a guarantee. */
export function analyzeSABDrop(blockIdOrName: string, brainrotName: string, openingCounts: number[] = [10, 50, 100, 500, 1000]): SABDropAnalysis {
  const block = getLuckyBlock(blockIdOrName);
  if (!block) throw new Error(`Unknown Lucky Block: ${blockIdOrName}`);
  const drop = block.drops.find((item) => sabSimilarity(brainrotName, item.name) >= 0.78);
  if (!drop) throw new Error(`${brainrotName} is not listed in ${block.name}.`);
  const chancePct = drop.chancePct ?? drop.reportedChancePct ?? null;
  const chanceType = drop.chancePct != null ? "listed" : drop.reportedChancePct != null ? "community-reported" : "unpublished";
  const warnings: string[] = [];
  if (chanceType === "community-reported") warnings.push("This rate is community-reported, not a verified/official chance.");
  if (chanceType === "unpublished") warnings.push("No usable single-opening chance is documented; probability calculations are unavailable.");
  if (validateLuckyBlockOdds(block).status !== "complete-100") warnings.push(`The full ${block.name} table is ${validateLuckyBlockOdds(block).status}; its missing or disputed odds must not be normalized.`);
  if (block.dataStatus === "conflicted") warnings.push("The block has conflicting source data.");
  const safeCounts = openingCounts.filter((count) => Number.isInteger(count) && count >= 0 && count <= 10_000_000);
  if (safeCounts.length !== openingCounts.length) warnings.push("Invalid opening counts were skipped; use integers from 0 to 10,000,000.");
  return {
    block: block.name,
    target: drop.name,
    chancePct,
    chanceType,
    expectedOpenings: chancePct != null && chancePct > 0 ? expectedOpeningsToHit(chancePct) : null,
    chances: chancePct != null ? safeCounts.map((openings) => ({ openings, atLeastOnePct: Number(chanceAtLeastOne(chancePct, openings).toFixed(6)) })) : [],
    expectedCashCostToHit: chancePct != null && chancePct > 0 && block.priceCash != null ? block.priceCash * expectedOpeningsToHit(chancePct) : null,
    warnings,
  };
}

/** Reverse-recipe lookup across Bros Machine and ritual records. */
export function solveSABRecipe(targetName: string): {
  target: string;
  recipes: { machine: string; ingredients: string; result: string; income?: string; fee?: string; time?: string; confidence: SABConfidence }[];
} {
  const target = BRAINROT_INDEX.find((entry) => sabSimilarity(targetName, entry.name) >= 0.80)?.name ?? targetName;
  const recipes: { machine: string; ingredients: string; result: string; income?: string; fee?: string; time?: string; confidence: SABConfidence }[] = [];
  for (const bro of DB.bros) {
    if (sabSimilarity(target, bro.name) >= 0.80) {
      recipes.push({
        machine: "Bros Machine",
        ingredients: bro.recipeAlternatives?.length ? `${bro.recipe} OR ${bro.recipeAlternatives.join(" OR ")}` : bro.recipe,
        result: bro.name,
        income: bro.income,
        ...(bro.cashFee ? { fee: bro.cashFee } : {}),
        ...(bro.craftTime ? { time: bro.craftTime } : {}),
        confidence: bro.recipeConfidence === "conflicted" ? "conflicted" : "medium",
      });
    }
  }
  for (const machineRecipe of DB.machineRecipes) {
    if (sabSimilarity(target, machineRecipe.result) >= 0.80) {
      recipes.push({ machine: machineRecipe.machine, ingredients: machineRecipe.recipe, result: machineRecipe.result, income: machineRecipe.income, confidence: machineRecipe.confidence === "conflicted" ? "conflicted" : "medium" });
    }
  }
  for (const ritual of DB.rituals as { name: string; result: string; recipe: string; income?: string; fee?: string; update: number }[]) {
    if (sabSimilarity(target, ritual.result) >= 0.80) {
      recipes.push({ machine: ritual.name, ingredients: ritual.recipe, result: ritual.result, ...(ritual.income ? { income: ritual.income } : {}), ...(ritual.fee ? { fee: ritual.fee } : {}), confidence: ritual.income?.toLowerCase().includes("disputed") ? "conflicted" : "medium" });
    }
  }
  return { target, recipes };
}

/** Income model can be selected explicitly; don't hide disagreements about stacking. */
export function calculateSABIncome(options: {
  baseIncome: number;
  mutationMultiplier?: number;
  traitMultipliers?: number[];
  stacking?: "additive" | "compound";
  /** Sleepy is documented as a post-calculation 0.5× effect, not an additive trait. */
  sleepy?: boolean;
  /** Pass the exact multiplier shown by the active Rebirth panel; do not infer it from the rebirth count. */
  rebirthMultiplier?: number;
}): { incomePerSecond: number; formatted: string; formula: string; warning?: string } {
  const { baseIncome, mutationMultiplier = 1, traitMultipliers = [], stacking = "additive", sleepy = false, rebirthMultiplier = 1 } = options;
  if (![baseIncome, mutationMultiplier, ...traitMultipliers, rebirthMultiplier].every(Number.isFinite) || baseIncome < 0 || mutationMultiplier < 0 || traitMultipliers.some((value) => value < 0) || rebirthMultiplier < 0) {
    throw new RangeError("Income and all multipliers must be finite and non-negative.");
  }
  const traitTotal = traitMultipliers.reduce((sum, value) => sum + value, 0);
  const coreMultiplier = stacking === "additive" ? mutationMultiplier + traitTotal : mutationMultiplier * traitMultipliers.reduce((product, value) => product * value, 1);
  const sleepyMultiplier = sleepy ? 0.5 : 1;
  const incomePerSecond = baseIncome * coreMultiplier * sleepyMultiplier * rebirthMultiplier;
  const baseFormula = stacking === "additive" ? `base × (mutation + sum of traits) = ${baseIncome} × (${mutationMultiplier} + ${traitTotal})` : `base × mutation × all traits = ${baseIncome} × ${mutationMultiplier} × ${traitMultipliers.join(" × ") || "1"}`;
  const stackingWarning = stacking === "compound" ? " Compound stacking is a what-if scenario; the current community income guide documents additive mutation-plus-trait stacking." : "";
  return {
    incomePerSecond,
    formatted: sabFormatIncome(incomePerSecond),
    formula: `${baseFormula} × Sleepy ${sleepy ? "0.5" : "1"} × explicit Rebirth multiplier ${rebirthMultiplier}`,
    warning: `The additive mutation/trait formula follows the community calculator's worked examples. Sleepy is modelled as a separate post-calculation 0.5× effect. Rebirth is applied only when the exact multiplier is supplied; do not infer it as rebirthCount + 1.${stackingWarning}`,
  };
}

/** Audit structural integrity and intentionally unresolved data conflicts. */
export function auditSABDatabase(): SABDatabaseAudit {
  const seenIds = new Set<string>();
  const duplicateBlockIds: string[] = [];
  const duplicateDrops: { block: string; names: string[] }[] = [];
  const oddsIssues: { block: string; totalPct: number | null; status: string }[] = [];
  let dropRecordCount = 0;
  for (const block of LUCKY_BLOCKS) {
    if (seenIds.has(block.id)) duplicateBlockIds.push(block.id);
    seenIds.add(block.id);
    dropRecordCount += block.drops.length;
    const names = new Set<string>();
    const duplicates: string[] = [];
    for (const drop of block.drops) {
      const normalized = sabNormalize(drop.name);
      if (names.has(normalized)) duplicates.push(drop.name);
      names.add(normalized);
    }
    if (duplicates.length) duplicateDrops.push({ block: block.name, names: duplicates });
    const odds = validateLuckyBlockOdds(block);
    if (odds.status !== "complete-100") oddsIssues.push({ block: block.name, totalPct: odds.sumPct, status: odds.status });
  }
  const conflicts = DB.dataWarnings.map((warning) => ({ field: warning.field, issue: warning.issue, handling: warning.handling }));
  for (const conflict of DB.incomeConflicts) conflicts.push({ field: `${conflict.name} income`, issue: conflict.note, handling: `Candidates: ${conflict.candidates.map(sabFormatIncome).join(" vs ")}; no single value is selected.` });
  const overall = duplicateBlockIds.length || duplicateDrops.length ? "needs-review" : conflicts.length || oddsIssues.length ? "conflicted" : "clean";
  return {
    blockCount: LUCKY_BLOCKS.length,
    dropRecordCount,
    uniqueBrainrotCount: BRAINROT_INDEX.length,
    duplicateBlockIds,
    duplicateDrops,
    oddsIssues,
    conflicts,
    incomeConflictCount: DB.incomeConflicts.length,
    rosterReportedCount: DB.rosterCoverage.reportedSnapshotCount,
    overall,
  };
}

/** Create a compact evidence pack for a real LLM. No unsupported facts are added. */
export function buildSABAIContext(question: string, maxChars = SAB_MAX_CONTEXT_CHARS): string {
  if (!Number.isInteger(maxChars) || maxChars < 1000) throw new RangeError("maxChars must be an integer of at least 1,000.");
  const matches = searchSABKnowledge(question, 12);
  const lower = sabNormalize(question);
  const relevantBlocks = LUCKY_BLOCKS.filter((block) => lower.includes(sabNormalize(block.name)) || block.drops.some((drop) => lower.includes(sabNormalize(drop.name))));
  const relevantBrainrots = BRAINROT_INDEX.filter((entry) => lower.includes(sabNormalize(entry.name)));
  const audit = auditSABDatabase();
  const context = {
    knowledgeBaseAsOf: DB.asOf,
    formatVersion: SAB_FORMAT_VERSION,
    question,
    retrievalMatches: matches,
    directlyMentionedBlocks: relevantBlocks,
    directlyMentionedBrainrots: relevantBrainrots,
    relevantWarnings: DB.dataWarnings.filter((warning) => relevantBlocks.some((block) => warning.field.toLowerCase().includes(block.name.toLowerCase().replace(" lucky block", ""))) || /kitsune|trait|mutation|income|odds/i.test(warning.field)),
    auditSummary: {
      blockCount: audit.blockCount,
      dropRecordCount: audit.dropRecordCount,
      uniqueBrainrotCount: audit.uniqueBrainrotCount,
      overall: audit.overall,
      oddsIssues: audit.oddsIssues,
    },
    guardrails: [
      "Use only facts present in the supplied context. If missing, say you do not know.",
      "Distinguish listed chances from community-reported chances.",
      "Never normalize an incomplete Lucky Block table to 100%.",
      "Never turn expected openings into a guarantee or pity counter.",
      "Do not call base income, trade value, cash price and Robux price the same thing.",
      "Keep user-reported corrections separate from independent source confirmation.",
      "Mention dates when availability or balance values can change.",
      "Show formulas and assumptions for any calculation.",
    ],
  };
  const serialized = JSON.stringify(context, null, 2);
  return serialized.length <= maxChars ? serialized : `${serialized.slice(0, maxChars - 1000)}\n...[context truncated to respect ${maxChars} characters]`;
}

export const SAB_AI_SYSTEM_PROMPT = [
  "You are SAB Oracle, a careful expert assistant for Roblox Steal a Brainrot.",
  "Your goal is to be impressive through accuracy, useful calculations, clear explanations and creative problem-solving—not fabricated certainty.",
  "Treat the supplied SAB context as the only authoritative project database. Do not invent Brainrots, Lucky Blocks, recipes, drop rates, prices, dates, multipliers or mechanics.",
  "Explicitly label evidence as confirmed/listed, community-reported, user-reported, conflicted, or unknown.",
  "When the player reports a new in-game value, acknowledge it and store it as a player report until independently verified; do not argue from stale pages as if they were definitive.",
  "For probabilities, show single-open chance and cumulative chance separately. Expected opens are an average, never a guarantee.",
  "For income, distinguish base income from mutated/trait-adjusted income. Ask which stacking rule applies if it is not in context.",
  "For trading questions, never convert income directly into trade value unless an actual value dataset is supplied.",
  "For strategy questions, state the player's objective and compare measurable routes, including missing costs and uncertainty.",
  "Be direct, concise, friendly and specific. If the evidence is insufficient, say exactly what evidence would resolve it.",
].join("\n");

export const SAB_AI_TOOL_DESCRIPTIONS = [
  { name: "search_knowledge", description: "Fuzzy-search blocks, Brainrots, recipes, rituals, events, mutations, traits and mechanics." },
  { name: "analyze_drop", description: "Calculate a listed or reported Lucky Block drop chance over multiple openings, with uncertainty warnings." },
  { name: "find_drop_routes", description: "Find every Lucky Block in the database that contains a named Brainrot." },
  { name: "solve_recipe", description: "Find known Bros Machine, ritual or other obtainment routes for a target Brainrot." },
  { name: "compare_blocks", description: "Compare block price, target odds, pool completeness and expected base income where calculable." },
  { name: "calculate_income", description: "Calculate mutated/trait-adjusted income using an explicitly selected stacking model." },
  { name: "audit_database", description: "Run consistency checks for duplicate records, incomplete odds and known source conflicts." },
] as const;

export type SABToolName = typeof SAB_AI_TOOL_DESCRIPTIONS[number]["name"];

/** Structured tool entry point for a function-calling LLM or a local app. */
export function runSABTool(name: SABToolName, args: Record<string, unknown> = {}): unknown {
  const textArg = (key: string): string => typeof args[key] === "string" ? String(args[key]) : "";
  const numberArg = (key: string): number | undefined => typeof args[key] === "number" ? Number(args[key]) : undefined;
  switch (name) {
    case "search_knowledge":
      return searchSABKnowledge(textArg("query"), numberArg("limit") ?? 10);
    case "analyze_drop":
      return analyzeSABDrop(textArg("block"), textArg("brainrot"), Array.isArray(args["openings"]) ? args["openings"].filter((value): value is number => typeof value === "number") : [10, 50, 100, 500, 1000]);
    case "find_drop_routes":
      return findLuckyBlockRoutes(textArg("brainrot"));
    case "solve_recipe":
      return solveSABRecipe(textArg("target"));
    case "calculate_income": {
      const baseIncome = numberArg("baseIncome");
      if (baseIncome == null) throw new Error("calculate_income requires a numeric baseIncome.");
      return calculateSABIncome({
        baseIncome,
        mutationMultiplier: numberArg("mutationMultiplier") ?? 1,
        traitMultipliers: Array.isArray(args["traitMultipliers"]) ? args["traitMultipliers"].filter((value): value is number => typeof value === "number") : [],
        stacking: args["stacking"] === "compound" ? "compound" : "additive",
        sleepy: args["sleepy"] === true,
        rebirthMultiplier: numberArg("rebirthMultiplier") ?? 1,
      });
    }
    case "audit_database":
      return auditSABDatabase();
    case "compare_blocks": {
      const left = getLuckyBlock(textArg("blockA"));
      const right = getLuckyBlock(textArg("blockB"));
      if (!left || !right) throw new Error("Both blockA and blockB must match a known Lucky Block id or name.");
      return compareSABBlocks(left.id, right.id);
    }
    default: {
      const exhaustive: never = name;
      throw new Error(`Unsupported SAB tool: ${String(exhaustive)}`);
    }
  }
}

export function compareSABBlocks(blockAId: string, blockBId: string): {
  left: { name: string; cashPrice?: string; robuxPrice?: number; listedOddsStatus: string; drops: number; expectedIncome: string | null };
  right: { name: string; cashPrice?: string; robuxPrice?: number; listedOddsStatus: string; drops: number; expectedIncome: string | null };
  caution: string[];
} {
  const left = getLuckyBlock(blockAId);
  const right = getLuckyBlock(blockBId);
  if (!left || !right) throw new Error("Unknown Lucky Block in comparison.");
  const toView = (block: LuckyBlockRecord) => ({
    name: block.name,
    ...(block.priceCash == null ? {} : { cashPrice: sabFormatCash(block.priceCash) }),
    ...(block.priceRobux == null ? {} : { robuxPrice: block.priceRobux }),
    listedOddsStatus: validateLuckyBlockOdds(block).status,
    drops: block.drops.length,
    expectedIncome: expectedIncomePerOpen(block) == null ? null : sabFormatIncome(expectedIncomePerOpen(block) as number),
  });
  const caution: string[] = [];
  if (left.dataStatus !== "documented" || right.dataStatus !== "documented") caution.push("At least one block has partial or conflicted source data.");
  if (validateLuckyBlockOdds(left).status !== "complete-100" || validateLuckyBlockOdds(right).status !== "complete-100") caution.push("At least one odds table is incomplete; do not compare it as if every drop probability were known.");
  if (left.eventCurrency?.length || right.eventCurrency?.length) caution.push("Event currencies are not directly comparable to cash or Robux prices.");
  if (left.priceCash != null && right.priceCash != null) caution.push("Cash cost is only one factor; availability, tradeability, and the player's target drop also matter.");
  return { left: toView(left), right: toView(right), caution };
}

function classifySABIntent(question: string): SABIntent {
  const q = sabNormalize(question);
  if (/\b(audit|check database|data errors|duplicates|validate|consistency)\b/.test(q)) return "database_audit";
  if (/\b(trade value|trading value|value list|worth in trades|what is .* worth)\b/.test(q)) return "trade_value_lookup";
  if (/\b(all brainrots|every brainrot|brainrot roster|brainrot catalogue|brainrot catalog|full brainrot list)\b/.test(q)) return "roster_lookup";
  if (/\b(code|codes|redeem)\b/.test(q)) return "code_lookup";
  if (/\b(sammy|spyder sammy)\b/.test(q)) return "sammy_lookup";
  if (/\b(compare|which earns more|higher income|more income|versus|\bvs\b)\b/.test(q) && /\b(brainrot|earns|income|money|brainrots)\b/.test(q)) return "compare_brainrots";
  if (/\b(compare|better block|which block|versus|\bvs\b)\b/.test(q)) return "compare_blocks";
  if (/\b(how many opens|chance|odds|probability|percent|1 in|openings)\b/.test(q)) return "probability";
  if (/\b(what blocks?|which blocks?|lucky blocks?|blocks in game|all blocks|list blocks|block list|drops from|drop pool|contains)\b/.test(q)) return "block_lookup";
  if (/\b(recipe|recipes|craft|ingredients|machine|ritual|combine|bros)\b/.test(q)) return "recipe_lookup";
  if (/\b(income|money per second|m per s|k per s|b per s|earn|payback|how rich|how much|makes|make per second|per second)\b/.test(q)) return "income_calculation";
  if (/\b(get|obtain|find|where|how to get|obtainable|spawn)\b/.test(q)) return "obtain_route";
  if (/\b(mutations?|mutated)\b/.test(q)) return "mutation_lookup";
  if (/\b(trait|traits|stack)\b/.test(q)) return "trait_lookup";
  if (/\b(update|event|when|date|calendar|taco tuesday|admin abuse)\b/.test(q)) return "event_lookup";
  if (/\b(who is|what is|tell me about)\b/.test(q)) return "brainrot_lookup";
  return "general_search";
}

function findMentionedBlock(question: string): LuckyBlockRecord | undefined {
  const normalized = sabNormalize(question);
  return [...LUCKY_BLOCKS].sort((a, b) => b.name.length - a.name.length).find((block) => normalized.includes(sabNormalize(block.name)) || sabSimilarity(question, block.name) > 0.88);
}

function findMentionedBrainrot(question: string): SABBrainrotEntry | undefined {
  const normalized = sabNormalize(question);
  const direct = [...BRAINROT_INDEX].sort((a, b) => b.name.length - a.name.length).find((entry) => normalized.includes(sabNormalize(entry.name)));
  if (direct) return direct;
  const candidates = BRAINROT_INDEX.map((entry) => ({ entry, score: sabSimilarity(question, entry.name) })).sort((a, b) => b.score - a.score);
  return candidates[0] && candidates[0].score >= 0.82 ? candidates[0].entry : undefined;
}

/** List Bros Machine output recipes. Conflicting recipe reports remain visible. */
export function listBrosRecipes(): { name: string; recipe: string; income: string; recipeAlternatives?: string[]; recipeConfidence?: string }[] {
  return DB.bros.map((recipe) => ({
    name: recipe.name,
    recipe: recipe.recipe,
    income: recipe.income,
    ...(recipe.recipeAlternatives ? { recipeAlternatives: recipe.recipeAlternatives } : {}),
    ...(recipe.recipeConfidence ? { recipeConfidence: recipe.recipeConfidence } : {}),
  }));
}

/** Find every Bros Machine recipe that may consume a named Brainrot. Conflicted alternatives are labelled. */
export function findBrosRecipesUsing(ingredientName: string): { name: string; recipe: string; income: string; confidence?: string; note?: string }[] {
  const normalized = sabNormalize(ingredientName);
  if (!normalized) return [];
  const broMatches = DB.bros.flatMap((item) => {
    const variants = [item.recipe, ...(item.recipeAlternatives ?? [])];
    const matchingVariants = variants.filter((variant) => variant.split(/\s*\+\s*/).some((ingredient) => {
      const cleanIngredient = ingredient.replace(/\s*\([^)]*\)\s*$/, "");
      return sabSimilarity(normalized, cleanIngredient) >= 0.78 || sabNormalize(cleanIngredient).includes(normalized);
    }));
    if (!matchingVariants.length) return [];
    return [{
      name: item.name,
      recipe: matchingVariants.join(" OR "),
      income: item.income,
      confidence: item.recipeConfidence === "conflicted" ? "conflicted" : "medium",
      ...(item.recipeConfidence === "conflicted" ? { note: "Sources disagree on this recipe. Verify the live in-game machine before spending or consuming ingredients." } : {}),
    }];
  });
  const otherMachineMatches = DB.machineRecipes.filter((item) => item.recipe.split(/\s*\+\s*/).some((ingredient) =>
    sabSimilarity(normalized, ingredient) >= 0.78 || sabNormalize(ingredient).includes(normalized)
  )).map((item) => ({ name: item.result, recipe: item.recipe, income: item.income, confidence: item.confidence, note: item.note }));
  return [...broMatches, ...otherMachineMatches];
}

/** Paginated access to the local index. The index is intentionally labelled partial. */
export function getBrainrotRosterPage(page = 1, pageSize = 50): {
  page: number;
  pageSize: number;
  totalIndexed: number;
  totalPages: number;
  isCompleteRoster: false;
  items: SABBrainrotEntry[];
  note: string;
} {
  if (!Number.isInteger(page) || page < 1) throw new RangeError("page must be a positive integer.");
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 200) throw new RangeError("pageSize must be between 1 and 200.");
  const start = (page - 1) * pageSize;
  return {
    page,
    pageSize,
    totalIndexed: BRAINROT_INDEX.length,
    totalPages: Math.max(1, Math.ceil(BRAINROT_INDEX.length / pageSize)),
    isCompleteRoster: false,
    items: BRAINROT_INDEX.slice(start, start + pageSize),
    note: "This is the searchable local index, not a claim that every live-game Brainrot is included. Unknown names should be reported as not indexed, not nonexistent.",
  };
}

/** Deterministic question-answering fallback for apps without a connected LLM. */
export function askSABLocal(question: string): SABAnswer {
  const intent = classifySABIntent(question);
  const block = findMentionedBlock(question);
  const brainrot = findMentionedBrainrot(question);
  const matches = searchSABKnowledge(question, 6);
  const evidence = matches;
  const warnings: string[] = [];
  const suggestedQuestions: string[] = [];
  let text = "I couldn't find a strong enough match in the current SAB database. Try a full Brainrot or Lucky Block name.";
  let confidence: SABConfidence = matches.length ? "low" : "unknown";
  const matchedEntities = [block?.name, brainrot?.name].filter((value): value is string => Boolean(value));

  if (intent === "database_audit") {
    const audit = auditSABDatabase();
    text = `Database audit: ${audit.blockCount} Lucky Blocks, ${audit.dropRecordCount} drop records and ${audit.uniqueBrainrotCount} unique Brainrot entries. Overall status: ${audit.overall}. ${audit.oddsIssues.length} block odds tables need review and ${audit.conflicts.length} source conflicts are explicitly recorded.`;
    if (audit.oddsIssues.length) warnings.push(...audit.oddsIssues.map((item) => `${item.block}: ${item.status}${item.totalPct == null ? " (unknown total)" : ` (${item.totalPct}%)`}.`));
    confidence = "high";
    suggestedQuestions.push("Show me the Lucky Block with the rarest listed drop.", "Find every unresolved income conflict.");
  } else if (intent === "probability" && block && brainrot) {
    try {
      const analysis = analyzeSABDrop(block.id, brainrot.name, [10, 50, 100, 500, 1000]);
      text = analysis.chancePct == null
        ? `${brainrot.name} is listed in ${block.name}, but its drop chance is unpublished. I won't invent a probability.`
        : `${brainrot.name} has a ${analysis.chancePct}% ${analysis.chanceType === "listed" ? "listed" : "community-reported"} chance per ${block.name} opening. That's about 1 in ${Number((100 / analysis.chancePct).toFixed(2))} on average—not a guarantee. ${analysis.chances.map((item) => `${item.openings} opens: ${item.atLeastOnePct}% chance of at least one.`).join(" ")}`;
      warnings.push(...analysis.warnings);
      if (analysis.expectedCashCostToHit != null) warnings.push(`At the recorded cash price, the mathematical expected spend to first hit is ${sabFormatCash(analysis.expectedCashCostToHit)}; this is an average, not a budget guarantee.`);
      confidence = analysis.chanceType === "listed" && validateLuckyBlockOdds(block).status === "complete-100" ? "medium" : "conflicted";
      suggestedQuestions.push(`Compare ${block.name} with another block.`, `Find other ways to obtain ${brainrot.name}.`);
    } catch (error) {
      text = error instanceof Error ? error.message : "I couldn't calculate that drop.";
      confidence = "unknown";
    }
  } else if (intent === "block_lookup" && block) {
    const odds = validateLuckyBlockOdds(block);
    text = `${block.name}: ${block.drops.length} listed outcomes. Availability: ${block.availability}. Obtain methods: ${block.obtainMethods.join("; ")}. Listed odds total: ${odds.sumPct == null ? "not fully published" : `${odds.sumPct}%`} (${odds.status}).`;
    warnings.push(...block.notes);
    if (odds.status !== "complete-100") warnings.push("This pool is incomplete or conflicted; any missing probability has been left missing.");
    confidence = sabInferConfidence(block.dataStatus);
    suggestedQuestions.push(`What are the odds of ${block.drops[block.drops.length - 1]?.name ?? "the rarest drop"}?`, `Compare ${block.name} with another block.`);
  } else if ((intent === "obtain_route" || intent === "brainrot_lookup") && brainrot) {
    const routes = findLuckyBlockRoutes(brainrot.name);
    const obtainText = brainrot.obtainedFrom.length ? brainrot.obtainedFrom.join("; ") : "No obtainment route is recorded.";
    text = `${brainrot.name}${brainrot.rarity ? ` (${brainrot.rarity})` : ""}. ${brainrot.incomeLabel ?? (brainrot.incomePerSecond != null ? sabFormatIncome(brainrot.incomePerSecond) : "Base income not recorded")}. Known routes: ${obtainText}.`;
    if (routes.routes.length) text += ` Lucky Block appearances: ${routes.routes.map((route) => `${route.block} (${route.chancePct == null ? "chance unknown" : `${route.chancePct}% ${route.chanceType}`})`).join("; ")}.`;
    warnings.push(...brainrot.notes);
    if (brainrot.confidence === "conflicted") warnings.push("At least one value or route is disputed; see the notes before relying on it.");
    if (brainrot.incomeCandidates?.length) warnings.push(`Income candidates: ${brainrot.incomeCandidates.map(sabFormatIncome).join(" vs ")}. No single value is selected.`);
    confidence = brainrot.confidence;
    suggestedQuestions.push(`Find recipes for ${brainrot.name}.`, `Which Lucky Block is the best route to ${brainrot.name}?`);
  } else if (intent === "recipe_lookup" && brainrot) {
    const asksIngredientReverseLookup = /\b(which recipes use|recipes using|used in|ingredient for|what uses|consumed by)\b/.test(sabNormalize(question));
    if (asksIngredientReverseLookup) {
      const recipes = findBrosRecipesUsing(brainrot.name);
      text = recipes.length
        ? `${brainrot.name} is an ingredient in: ${recipes.map((recipe) => `${recipe.name} (${recipe.recipe}; ${recipe.income}${recipe.confidence ? `; ${recipe.confidence} confidence` : ""}${recipe.note ? `; ${recipe.note}` : ""})`).join("; ")}.`
        : `No indexed Bros Machine recipe currently lists ${brainrot.name} as an ingredient.`;
      confidence = recipes.length ? "medium" : "unknown";
    } else {
      const solution = solveSABRecipe(brainrot.name);
      text = solution.recipes.length
        ? solution.recipes.map((recipe) => `${recipe.machine}: ${recipe.ingredients} → ${recipe.result}${recipe.income ? ` (${recipe.income})` : ""}${recipe.fee ? ` · Fee ${recipe.fee}` : ""}${recipe.time ? ` · ${recipe.time}` : ""}.`).join(" ")
        : `No exact recipe for ${brainrot.name} is recorded. I won't guess ingredients.`;
      confidence = solution.recipes.some((recipe) => recipe.confidence === "conflicted") ? "conflicted" : solution.recipes.length ? "medium" : "unknown";
    }
    suggestedQuestions.push(`Where can I obtain ${brainrot.name}?`, `Show other Bros Machine recipes.`);
  } else if (intent === "income_calculation" && brainrot) {
    text = `${brainrot.name}: ${brainrot.incomeLabel ?? (brainrot.incomePerSecond != null ? sabFormatIncome(brainrot.incomePerSecond) : "income not recorded")}.`;
    if (/\b(get|obtain|where|obtainable|spawn|route)\b/.test(sabNormalize(question))) {
      text += ` Known obtainment routes: ${brainrot.obtainedFrom.length ? brainrot.obtainedFrom.join("; ") : "not recorded in this snapshot"}.`;
      const routes = findLuckyBlockRoutes(brainrot.name).routes;
      if (routes.length) text += ` Lucky Block routes: ${routes.map((route) => `${route.block}${route.chancePct == null ? " (chance unpublished)" : ` (${route.chancePct}% ${route.chanceType})`}`).join("; ")}.`;
    }
    warnings.push(...brainrot.notes);
    if (brainrot.confidence === "conflicted") warnings.push("Income is conflicted or player-reported. Treat it as provisional until checked against the current in-game panel.");
    if (brainrot.incomeCandidates?.length) warnings.push(`The source candidates are ${brainrot.incomeCandidates.map(sabFormatIncome).join(" vs ")}; the database intentionally withholds a single number.`);
    confidence = brainrot.confidence;
    suggestedQuestions.push("Calculate its income with a mutation and traits.", `Find every route to ${brainrot.name}.`);
  } else if (intent === "compare_blocks") {
    const named = LUCKY_BLOCKS.filter((candidate) => sabNormalize(question).includes(sabNormalize(candidate.name)));
    if (named.length >= 2) {
      const comparison = compareSABBlocks(named[0]!.id, named[1]!.id);
      text = `${comparison.left.name}: ${comparison.left.cashPrice ?? "no cash price recorded"}, ${comparison.left.drops} drops, odds ${comparison.left.listedOddsStatus}. ${comparison.right.name}: ${comparison.right.cashPrice ?? "no cash price recorded"}, ${comparison.right.drops} drops, odds ${comparison.right.listedOddsStatus}.`;
      warnings.push(...comparison.caution);
      confidence = "medium";
    } else {
      text = "Name two Lucky Blocks and I'll compare their recorded prices, drop pools, odds completeness and expected income where calculable.";
      confidence = "high";
    }
  } else if (intent === "mutation_lookup") {
    const mutation = DB.mutationCatalog.find((item) => sabNormalize(question).includes(sabNormalize(item.name)));
    if (mutation) {
      text = `${mutation.name}: ${mutation.multiplier}×${mutation.candidates ? `; source candidates ${mutation.candidates.join("× and ")}×` : ""}. ${mutation.note ?? ""}`;
      confidence = mutation.confidence;
      if (mutation.confidence === "conflicted") warnings.push("Mutation multiplier sources disagree; the numeric value is a working reference, not a guaranteed live value.");
    } else {
      text = `The database currently lists these mutations: ${DB.mutationCatalog.map((item) => `${item.name} (${item.multiplier}×${item.confidence === "conflicted" ? ", conflicted" : ""})`).join(", ")}.`;
      confidence = "medium";
    }
  } else if (intent === "trait_lookup") {
    const cleanQuestion = sabNormalize(question).replace(/\b(what|is|the|trait|multiplier|does|give|have|of|for)\b/g, " ").trim();
    const trait = [...SAB_TRAIT_INDEX].map((item) => ({ item, score: sabSimilarity(cleanQuestion || question, item.name) })).sort((a, b) => b.score - a.score)[0];
    if (trait && (trait.score >= 0.58 || sabNormalize(question).includes(sabNormalize(trait.item.name)))) {
      text = trait.item.multiplier == null
        ? `${trait.item.name}: its multiplier is not published in the current source set.`
        : `${trait.item.name}: ${trait.item.multiplier}×${trait.item.specialPostCalculation ? " (applied after the normal mutation/trait total)" : " trait modifier"}. ${trait.item.note ?? ""}`;
      confidence = trait.item.confidence;
      if (trait.item.confidence !== "medium") warnings.push("This trait value is reported by community sources and may be incomplete or change with updates.");
    } else {
      text = `Trait groups in this database: ${DB.traits.map((item) => `${item.name}: ${item.note}`).join("; ")}.`;
      confidence = "medium";
      warnings.push("Trait multipliers can change by event/update; entries marked unknown are intentionally not assigned a number.");
    }
  } else if (intent === "event_lookup") {
    const matchedEvents = DB.timeline.filter((item) => sabSimilarity(question, item.event) > 0.46 || sabNormalize(question).includes(sabNormalize(item.date)));
    text = matchedEvents.length ? matchedEvents.slice(0, 6).map((item) => `${item.date}: ${item.event}`).join("\n") : "No clearly matching event entry was found. Try an update number, Brainrot or event name.";
    confidence = matchedEvents.length ? "medium" : "unknown";
  } else if (intent === "recipe_lookup" && !brainrot) {
    const ingredient = BRAINROT_INDEX.find((entry) => sabNormalize(question).includes(sabNormalize(entry.name)));
    if (ingredient) {
      const recipes = findBrosRecipesUsing(ingredient.name);
      text = recipes.length
        ? `${ingredient.name} is used in: ${recipes.map((recipe) => `${recipe.name} (${recipe.recipe}; ${recipe.income})`).join("; ")}.`
        : `I don't find ${ingredient.name} as an ingredient in the currently indexed Bros Machine recipes.`;
      confidence = recipes.length ? "medium" : "unknown";
    } else {
      const recipes = listBrosRecipes();
      text = `Bros Machine recipes in this database (${recipes.length}): ${recipes.map((recipe) => `${recipe.name}: ${recipe.recipe} (${recipe.income})`).join("; ")}. Check the live machine for any changed fees or timers.`;
      confidence = "medium";
      warnings.push("This is the Bros Machine recipe list stored in the current database snapshot, not a guarantee that every recipe is still available.");
    }
    suggestedQuestions.push("What ingredients do I need for Bird Bros?", "Which Bros recipes use an ingredient I already own?");
  } else if (intent === "block_lookup" && !block) {
    text = `The database indexes ${LUCKY_BLOCKS.length} Lucky Block entries: ${LUCKY_BLOCKS.map((item) => item.name).join(", ")}. Ask for a specific block to see its reward pool, availability and odds completeness.`;
    confidence = "medium";
    warnings.push(DB.luckyBlockSummary.note);
  } else if (intent === "income_calculation" && !brainrot) {
    const leaders = rankBrainrotsByIncome({ limit: 10 });
    text = leaders.length
      ? `Top indexed base incomes (not trade values): ${leaders.map((entry, index) => `${index + 1}. ${entry.name} — ${entry.incomeLabel ?? sabFormatIncome(entry.incomePerSecond ?? 0)}`).join("; ")}.`
      : "No ranked base-income entries are available in the local index.";
    confidence = "medium";
    warnings.push("This leaderboard covers indexed records only; it is not a complete game-wide ranking.");
  } else if (intent === "compare_brainrots") {
    const mentioned = BRAINROT_INDEX.filter((entry) => sabNormalize(question).includes(sabNormalize(entry.name))).sort((a, b) => b.name.length - a.name.length);
    if (mentioned.length >= 2) {
      const comparison = compareBrainrotIncome(mentioned[0]!.name, mentioned[1]!.name);
      text = comparison.note;
      confidence = comparison.differencePerSecond == null ? "unknown" : "medium";
      if (comparison.differencePerSecond != null) warnings.push("Base income does not determine trade value, demand or rarity-adjusted worth.");
    } else {
      text = "Name two Brainrots and I'll compare their recorded base income. Trade value and demand are separate and are not inferred from income.";
      confidence = "high";
    }
  } else if (intent === "roster_lookup") {
    const page = getBrainrotRosterPage(1, 30);
    text = `The searchable local index currently contains ${page.totalIndexed} Brainrots. First ${page.items.length}: ${page.items.map((entry) => entry.name).join(", ")}. Ask for a name or use the roster search to browse more. This is not the complete live-game roster.`;
    confidence = "medium";
    warnings.push(page.note);
  } else if (intent === "code_lookup") {
    text = DB.codes.length
      ? `Codes recorded in the database: ${DB.codes.map((item) => `${item.code} → ${item.reward} (${item.status})`).join("; ")}.`
      : "No codes are recorded in this database snapshot.";
    confidence = DB.codes.some((item) => item.status === "active") ? "medium" : "low";
    warnings.push("Codes can expire without notice. The database does not claim any code is active unless its status is explicitly verified.");
  } else if (intent === "sammy_lookup") {
    text = DB.sammy.map((item) => `${item.label}: ${item.value}`).join("\n");
    confidence = "medium";
    warnings.push("This is public game/developer context, not private personal information. Unverified personal claims are intentionally excluded.");
  } else if (intent === "trade_value_lookup") {
    text = "I can compare recorded base income, rarity, obtainment route and source confidence, but this database does not contain a verified live trading-value or demand feed. I won't invent a trade value. Use current in-game offers or a dated value source for a trade decision.";
    confidence = "high";
    suggestedQuestions.push("Compare these Brainrots by base income.", "Show the rarity and obtainment route for this Brainrot.");
  } else if (matches.length) {
    text = `Best matches in the SAB database: ${matches.slice(0, 5).map((match) => `${match.title} — ${match.summary}`).join("\n")}`;
    confidence = matches[0]!.confidence;
    if (matches[0]!.score < 0.65) warnings.push("These are fuzzy matches, not exact name matches.");
    suggestedQuestions.push("Ask for the exact drop chance.", "Find its recipe or obtainment route.");
  }

  return { text, intent, confidence, matchedEntities, evidence, warnings, suggestedQuestions };
}

/**
 * Provider adapter: pass a function that calls your chosen LLM API. This file
 * makes no network requests and never needs an API key by itself.
 */
export function createSABAgent(provider?: SABAIProvider) {
  const conversation: { role: "user" | "assistant"; content: string }[] = [];
  const correctionOverlay = new Map<string, { field: string; value: string; note: string }[]>();

  return {
    async ask(question: string): Promise<SABAnswer | { answer: string; localAnalysis: SABAnswer; modelUsed: true }> {
      if (!question.trim()) throw new Error("Question cannot be empty.");
      const localAnalysis = askSABLocal(question);
      if (!provider) {
        conversation.push({ role: "user", content: question }, { role: "assistant", content: localAnalysis.text });
        return localAnalysis;
      }
      const correctionContext = [...correctionOverlay.entries()].map(([entity, notes]) => ({ entity, notes }));
      const trustedContext = [buildSABAIContext(question), `Session-only player corrections (not independently verified): ${JSON.stringify(correctionContext)}`].join("\n\n");
      const answer = await provider({
        systemPrompt: SAB_AI_SYSTEM_PROMPT,
        userPrompt: question,
        trustedContext,
        conversation: conversation.slice(-12),
        toolDescriptions: SAB_AI_TOOL_DESCRIPTIONS.map((tool) => ({ name: tool.name, description: tool.description })),
        invokeTool: runSABTool,
      });
      conversation.push({ role: "user", content: question }, { role: "assistant", content: answer });
      return { answer, localAnalysis, modelUsed: true };
    },
    rememberCorrection(entity: string, field: string, value: string, note = "Player-reported; not independently verified"): void {
      if (!entity.trim() || !field.trim() || !value.trim()) throw new Error("Entity, field and value are required.");
      const key = sabNormalize(entity);
      const current = correctionOverlay.get(key) ?? [];
      current.push({ field, value, note });
      correctionOverlay.set(key, current);
    },
    getSessionCorrections(): { entity: string; field: string; value: string; note: string }[] {
      return [...correctionOverlay.entries()].flatMap(([entity, values]) => values.map((value) => ({ entity, ...value })));
    },
    clearConversation(): void {
      conversation.length = 0;
    },
    getConversation(): { role: "user" | "assistant"; content: string }[] {
      return conversation.slice();
    },
  };
}

/** Knowledge graph exposes explicit relationships instead of flat lists only. */
export function buildSABKnowledgeGraph(): {
  nodes: { id: string; label: string; type: "brainrot" | "block" | "machine" | "ritual" | "mutation" | "trait" }[];
  edges: { from: string; to: string; relation: "drops-from" | "crafted-by" | "ingredient-for" | "ritual-result" | "modified-by" }[];
} {
  const nodes = new Map<string, { id: string; label: string; type: "brainrot" | "block" | "machine" | "ritual" | "mutation" | "trait" }>();
  const edges: { from: string; to: string; relation: "drops-from" | "crafted-by" | "ingredient-for" | "ritual-result" | "modified-by" }[] = [];
  const addNode = (label: string, type: "brainrot" | "block" | "machine" | "ritual" | "mutation" | "trait"): string => {
    const id = `${type}:${sabNormalize(label).replace(/\s+/g, "-")}`;
    nodes.set(id, { id, label, type });
    return id;
  };
  for (const block of LUCKY_BLOCKS) {
    const blockId = addNode(block.name, "block");
    for (const drop of block.drops) edges.push({ from: addNode(drop.name, "brainrot"), to: blockId, relation: "drops-from" });
  }
  for (const bro of DB.bros) {
    const machineId = addNode("Bros Machine", "machine");
    const resultId = addNode(bro.name, "brainrot");
    edges.push({ from: resultId, to: machineId, relation: "crafted-by" });
    for (const ingredient of bro.recipe.split(/\s*\+\s*/)) {
      if (ingredient.trim()) edges.push({ from: addNode(ingredient.trim(), "brainrot"), to: resultId, relation: "ingredient-for" });
    }
  }
  for (const recipe of DB.machineRecipes) {
    const machineId = addNode(recipe.machine, "machine");
    const resultId = addNode(recipe.result, "brainrot");
    edges.push({ from: resultId, to: machineId, relation: "crafted-by" });
    for (const ingredient of recipe.recipe.split(/\s*\+\s*/)) {
      if (ingredient.trim()) edges.push({ from: addNode(ingredient.trim(), "brainrot"), to: resultId, relation: "ingredient-for" });
    }
  }
  for (const ritual of DB.rituals) {
    const ritualId = addNode(ritual.name, "ritual");
    edges.push({ from: addNode(ritual.result, "brainrot"), to: ritualId, relation: "ritual-result" });
  }
  for (const mutation of DB.mutations) edges.push({ from: addNode(mutation.name, "mutation"), to: addNode("Brainrot income", "brainrot"), relation: "modified-by" });
  for (const trait of DB.traits) edges.push({ from: addNode(trait.name, "trait"), to: addNode("Brainrot income", "brainrot"), relation: "modified-by" });
  return { nodes: [...nodes.values()], edges };
}

/** Query the graph one or two hops away from a Brainrot/block/machine label. */
export function exploreSABConnections(label: string): {
  entity: string | null;
  connections: { relation: string; related: string }[];
} {
  const graph = buildSABKnowledgeGraph();
  const node = graph.nodes.map((item) => ({ item, score: sabSimilarity(label, item.label) })).sort((a, b) => b.score - a.score)[0];
  if (!node || node.score < 0.68) return { entity: null, connections: [] };
  const connections: { relation: string; related: string }[] = [];
  for (const edge of graph.edges) {
    if (edge.from === node.item.id) {
      const related = graph.nodes.find((item) => item.id === edge.to);
      if (related) connections.push({ relation: edge.relation, related: related.label });
    }
    if (edge.to === node.item.id) {
      const related = graph.nodes.find((item) => item.id === edge.from);
      if (related) connections.push({ relation: edge.relation, related: related.label });
    }
  }
  return { entity: node.item.label, connections };
}

/** A practical opening planner for a target drop; does not imply a pity system. */
export function planSABOpenings(blockIdOrName: string, targetName: string, targetProbabilityPct = 90): {
  block: string;
  target: string;
  targetProbabilityPct: number;
  openingsNeeded: number | null;
  cashBudgetNeeded: number | null;
  robuxBudgetNeeded: number | null;
  achievedProbabilityPct: number | null;
  warnings: string[];
} {
  if (!Number.isFinite(targetProbabilityPct) || targetProbabilityPct <= 0 || targetProbabilityPct >= 100) throw new RangeError("targetProbabilityPct must be greater than 0 and less than 100.");
  const block = getLuckyBlock(blockIdOrName);
  if (!block) throw new Error(`Unknown Lucky Block: ${blockIdOrName}`);
  const drop = block.drops.find((item) => sabSimilarity(targetName, item.name) >= 0.78);
  if (!drop) throw new Error(`${targetName} is not in ${block.name}'s known drop list.`);
  const chancePct = drop.chancePct ?? drop.reportedChancePct ?? null;
  const warnings: string[] = [];
  if (drop.chancePct == null && drop.reportedChancePct != null) warnings.push("Planning uses a community-reported rate; actual odds may differ.");
  if (chancePct == null || chancePct <= 0) warnings.push("No usable drop chance is available, so no opening budget can be calculated.");
  if (validateLuckyBlockOdds(block).status !== "complete-100") warnings.push("The full drop table is incomplete or conflicted.");
  const openingsNeeded = chancePct != null && chancePct > 0 ? Math.ceil(Math.log(1 - targetProbabilityPct / 100) / Math.log(1 - chancePct / 100)) : null;
  return {
    block: block.name,
    target: drop.name,
    targetProbabilityPct,
    openingsNeeded,
    cashBudgetNeeded: openingsNeeded != null && block.priceCash != null ? openingsNeeded * block.priceCash : null,
    robuxBudgetNeeded: openingsNeeded != null && block.priceRobux != null ? openingsNeeded * block.priceRobux : null,
    achievedProbabilityPct: openingsNeeded != null && chancePct != null ? Number(chanceAtLeastOne(chancePct, openingsNeeded).toFixed(6)) : null,
    warnings,
  };
}

/** Quick route-ranking: highest listed target chance first; unknown odds stay at the bottom. */
export function rankSABTargetRoutes(brainrotName: string): {
  brainrot: string;
  routes: ReturnType<typeof findLuckyBlockRoutes>["routes"];
  note: string;
} {
  const result = findLuckyBlockRoutes(brainrotName);
  const routes = result.routes.slice().sort((a, b) => (b.chancePct ?? -1) - (a.chancePct ?? -1));
  return {
    brainrot: result.brainrot,
    routes,
    note: "Ranking is by recorded single-open chance only; it does not account for price, availability, trade risk, or whether a reported rate is accurate.",
  };
}

/** Export a compact machine-readable report suitable for a dashboard or chatbot UI. */
export function getSABDashboardSnapshot(): {
  version: string;
  asOf: string;
  counts: { blocks: number; dropRecords: number; brainrots: number; brosRecipes: number; rituals: number; mutations: number; traitGroups: number };
  audit: SABDatabaseAudit;
  rarestListedDrops: { name: string; block: string; chancePct: number }[];
  incompleteBlocks: string[];
  highImpactWarnings: string[];
  coverageNote: string;
} {
  const audit = auditSABDatabase();
  const rarestListedDrops = LUCKY_BLOCKS.flatMap((block) => block.drops
    .filter((drop) => drop.chancePct != null)
    .map((drop) => ({ name: drop.name, block: block.name, chancePct: drop.chancePct as number })))
    .sort((a, b) => a.chancePct - b.chancePct)
    .slice(0, 12);
  return {
    version: SAB_FORMAT_VERSION,
    asOf: DB.asOf,
    counts: {
      blocks: LUCKY_BLOCKS.length,
      dropRecords: LUCKY_BLOCKS.reduce((sum, block) => sum + block.drops.length, 0),
      brainrots: BRAINROT_INDEX.length,
      brosRecipes: DB.bros.length,
      rituals: DB.rituals.length,
      mutations: DB.mutations.length,
      traitGroups: DB.traits.length,
    },
    audit,
    rarestListedDrops,
    incompleteBlocks: audit.oddsIssues.map((item) => item.block),
    highImpactWarnings: DB.dataWarnings.filter((item) => /kitsune|egg|odds|income|mutation|trait/i.test(item.field)).map((item) => `${item.field}: ${item.issue}`),
    coverageNote: `The local index currently contains ${BRAINROT_INDEX.length} Brainrots from Lucky Block pools, grails, Bros recipes, rituals and recent update highlights. It is a curated partial index, not a complete live-game roster. Do not say that an unindexed Brainrot does not exist.`,
  };
}

/**
 * Multi-target collector: finds which block gives the best chance of getting
 * at least one Brainrot from a requested set. Drop outcomes from one opening
 * are treated as mutually exclusive; repeat openings are treated as independent.
 */
export function optimizeSABCollection(targetNames: string[], targetProbabilityPct = 90): {
  targets: string[];
  targetProbabilityPct: number;
  rankedBlocks: {
    block: string;
    matchedTargets: string[];
    singleOpenChancePct: number;
    openingsNeeded: number;
    cashBudget?: string;
    robuxBudget?: number;
    confidence: SABConfidence;
    warnings: string[];
  }[];
  missingTargets: string[];
  assumptions: string[];
} {
  if (!targetNames.length) throw new Error("Provide at least one target Brainrot.");
  if (!Number.isFinite(targetProbabilityPct) || targetProbabilityPct <= 0 || targetProbabilityPct >= 100) throw new RangeError("targetProbabilityPct must be greater than 0 and less than 100.");
  const canonicalTargets = targetNames.map((requested) => {
    const match = BRAINROT_INDEX.map((entry) => ({ entry, score: sabSimilarity(requested, entry.name) })).sort((a, b) => b.score - a.score)[0];
    return match && match.score >= 0.78 ? match.entry.name : requested.trim();
  });
  const missingTargets = canonicalTargets.filter((target) => !BRAINROT_INDEX.some((entry) => sabNormalize(entry.name) === sabNormalize(target)));
  const rankedBlocks = LUCKY_BLOCKS.flatMap((block) => {
    const matched = block.drops.filter((drop) => canonicalTargets.some((target) => sabNormalize(target) === sabNormalize(drop.name)));
    if (!matched.length) return [];
    const unknown = matched.filter((drop) => drop.chancePct == null && drop.reportedChancePct == null);
    if (unknown.length) return [];
    const rates = matched.map((drop) => drop.chancePct ?? drop.reportedChancePct ?? 0);
    const singleOpenChancePct = rates.reduce((sum, rate) => sum + rate, 0);
    if (singleOpenChancePct <= 0 || singleOpenChancePct > 100) return [];
    const openingsNeeded = singleOpenChancePct >= 100 ? 1 : Math.ceil(Math.log(1 - targetProbabilityPct / 100) / Math.log(1 - singleOpenChancePct / 100));
    const warnings: string[] = [];
    if (matched.some((drop) => drop.chancePct == null)) warnings.push("At least one target rate is community-reported rather than listed as verified.");
    if (block.dataStatus !== "documented") warnings.push(`Block source status is ${block.dataStatus}.`);
    if (validateLuckyBlockOdds(block).status !== "complete-100") warnings.push("The full drop table is incomplete or has unresolved odds; only the target rows were summed.");
    return [{
      block: block.name,
      matchedTargets: matched.map((drop) => drop.name),
      singleOpenChancePct,
      openingsNeeded,
      ...(block.priceCash == null ? {} : { cashBudget: sabFormatCash(block.priceCash * openingsNeeded) }),
      ...(block.priceRobux == null ? {} : { robuxBudget: block.priceRobux * openingsNeeded }),
      confidence: matched.some((drop) => drop.chancePct == null) || block.dataStatus === "conflicted" ? "conflicted" as const : "medium" as const,
      warnings,
    }];
  }).sort((a, b) => {
    if (a.cashBudget && b.cashBudget) {
      const cashA = LUCKY_BLOCKS.find((block) => block.name === a.block)?.priceCash ?? Infinity;
      const cashB = LUCKY_BLOCKS.find((block) => block.name === b.block)?.priceCash ?? Infinity;
      return cashA * a.openingsNeeded - cashB * b.openingsNeeded;
    }
    return a.openingsNeeded - b.openingsNeeded;
  });
  return {
    targets: canonicalTargets,
    targetProbabilityPct,
    rankedBlocks,
    missingTargets,
    assumptions: [
      "A single opening can produce only one drop, so listed target probabilities within a block are summed.",
      "Repeated openings are modelled as independent and use the same rates each time.",
      "The target probability is a statistical threshold, not a guarantee or pity counter.",
      "Only blocks containing at least one requested target are shown; blocks with unknown target odds are omitted.",
      "Cash/Robux budgets multiply the recorded unit price by the required openings and do not account for event currencies or changing availability.",
    ],
  };
}

/** Built-in regression tests for the most important calculations and safeguards. */
export function runSABSelfTest(): {
  passed: number;
  failed: number;
  checks: { name: string; passed: boolean; detail: string }[];
} {
  const checks: { name: string; passed: boolean; detail: string }[] = [];
  const check = (name: string, condition: boolean, detail: string): void => { checks.push({ name, passed: condition, detail }); };
  const secret = getLuckyBlock("secretLuckyBlock");
  const egg = getLuckyBlock("eggLuckyBlock");
  const kitsune = BRAINROT_INDEX.find((entry) => entry.name === "Kitsune");
  const pegasus = analyzeSABDrop("Secret Lucky Block", "Celestial Pegasus", [2000]);
  const birdRecipe = solveSABRecipe("Bird Bros");
  const ninetyPercent = planSABOpenings("Secret Lucky Block", "Celestial Pegasus", 90);
  const collection = optimizeSABCollection(["Celestial Pegasus", "Torrtuginni Dragonfrutini"], 90);
  const audit = auditSABDatabase();
  const kitsuneAnswer = askSABLocal("How much does Kitsune make and how do I get it?");
  const ingredientAnswer = askSABLocal("Which recipes use Gobblino Uniciclino?");
  const blockListAnswer = askSABLocal("List all Lucky Blocks");
  const kitsuneRecipe = solveSABRecipe("Kitsune");
  const sleepyIncome = calculateSABIncome({ baseIncome: 100, mutationMultiplier: 1, traitMultipliers: [5], sleepy: true });
  const laSecret = BRAINROT_INDEX.find((entry) => entry.name === "La Secret Combinasion");

  check("All block ids are unique", audit.duplicateBlockIds.length === 0, `${audit.duplicateBlockIds.length} duplicate id(s)`);
  check("No repeated drop names inside a block", audit.duplicateDrops.length === 0, `${audit.duplicateDrops.length} block(s) contain duplicate names`);
  check("Secret Lucky Block odds total 100%", Boolean(secret && validateLuckyBlockOdds(secret).status === "complete-100"), `status=${secret ? validateLuckyBlockOdds(secret).status : "missing"}`);
  check("Egg Lucky Block's 98% total is not normalized", Boolean(egg && validateLuckyBlockOdds(egg).sumPct === 98), `sum=${egg ? validateLuckyBlockOdds(egg).sumPct : "missing"}`);
  check("Kitsune base income matches Update 76 ($240M/s)", Boolean(kitsune && kitsune.incomePerSecond === 240_000_000), kitsune?.incomeLabel ?? "Kitsune missing");
  check("Legacy DB fields remain available", Boolean(DB.secretLuckyBlock.length && DB.newest.length && DB.codes.length && DB.records.length), "secretLuckyBlock/newest/codes/records");
  check("Legacy Summer Lucky Block keeps its own five-row pool", Boolean(CONTAINER_DROPS.summerLuckyBlock?.length === 5 && CONTAINER_DROPS.summerLuckyBlock[0]?.name === "La Summer Grande"), `${CONTAINER_DROPS.summerLuckyBlock?.length ?? 0} legacy Summer drops`);
  check("Legacy timeline month field remains available", Boolean(DB.timeline.length && DB.timeline.every((item) => /^20\d{2}-\d{2}$/.test(item.month))), "timeline.month present");
  check("All four original ritual records remain available", ["Keyman Ritual", "Money Money Puggy Ritual", "1x1x1x1 Ritual", "Ay Mi Gatito Ritual"].every((name) => DB.rituals.some((item) => item.name === name)), `${DB.rituals.length} ritual records`);
  check("Ball Bros keeps the archived Update 76 machine recipe as one cited variant", Boolean(DB.bros.find((item) => item.name === "Ball Bros")?.recipe.includes("Futbolini Skatini + Tenini Ballini")), DB.bros.find((item) => item.name === "Ball Bros")?.recipe ?? "missing");
  check("Ball Bros source conflict is retained", Boolean(DB.bros.find((item) => item.name === "Ball Bros")?.recipeAlternatives?.some((value) => value.includes("Allesio"))), "BrainrotIntel alternative retained");
  check("Ball Bros recipe solver does not present a disputed recipe as confirmed", solveSABRecipe("Ball Bros").recipes.some((recipe) => recipe.confidence === "conflicted" && recipe.ingredients.includes("Allesio")), JSON.stringify(solveSABRecipe("Ball Bros").recipes));
  check("Ball Bros ingredient reverse lookup includes disputed alternatives", findBrosRecipesUsing("Allesio").some((recipe) => recipe.name === "Ball Bros" && recipe.confidence === "conflicted"), JSON.stringify(findBrosRecipesUsing("Allesio")));
  check("Ball Bros natural-language answer shows both recipes and conflict", (() => { const answer = askSABLocal("What is the Ball Bros recipe?"); return answer.confidence === "conflicted" && answer.text.includes("Allesio") && answer.text.includes("Futbolini Skatini"); })(), askSABLocal("What is the Ball Bros recipe?").text);
  check("Keyman ritual solver shows the separate Los Keymen purchase fee", solveSABRecipe("Los Keymen").recipes.some((recipe) => recipe.fee === "$1.275B to purchase the spawned Los Keymen"), JSON.stringify(solveSABRecipe("Los Keymen").recipes));
  check("Kitsune has a separate Bros Machine recipe route", kitsuneRecipe.recipes.some((recipe) => recipe.result === "Kitsune" && recipe.ingredients === "Papafrito + Puffin Muffin"), JSON.stringify(kitsuneRecipe.recipes));
  check("La Secret Combinasion is not assigned a false single income", Boolean(laSecret && laSecret.incomePerSecond == null && laSecret.incomeCandidates?.length === 2), laSecret?.incomeLabel ?? "missing");
  check("Sleepy is applied after normal trait calculation", Math.abs(sleepyIncome.incomePerSecond - 300) < 0.0001, `${sleepyIncome.formatted} from 100 × (1 + 5) × 0.5`);
  check("Update 75 balance patch contains all 25 changes", DB.balanceChanges.length === 25, `${DB.balanceChanges.length} balance changes`);
  check("Full-roster count remains labelled as a source-reported snapshot", DB.rosterCoverage.status === "partial" && DB.rosterCoverage.reportedSnapshotCount === 618, DB.rosterCoverage.note);
  check("Natural-language Kitsune query returns income and route", kitsuneAnswer.text.includes("$240M/s") && kitsuneAnswer.text.includes("DLC"), kitsuneAnswer.text);
  check("Ingredient reverse lookup finds Bird Bros", ingredientAnswer.text.includes("Bird Bros"), ingredientAnswer.text);
  check("Natural-language Lucky Block listing returns all indexed blocks", blockListAnswer.text.includes("16 Lucky Block entries"), blockListAnswer.text.slice(0, 120));
  check("0.05% means 1 in 2,000 on average", expectedOpeningsToHit(0.05) === 2000, `expected=${expectedOpeningsToHit(0.05)}`);
  check("2,000 attempts at 0.05% is not a guarantee", Math.abs(chanceAtLeastOne(0.05, 2000) - 63.2305) < 0.01, `chance=${chanceAtLeastOne(0.05, 2000).toFixed(4)}%`);
  check("90% plan reaches at least its target", ninetyPercent.achievedProbabilityPct != null && ninetyPercent.achievedProbabilityPct >= 90, `achieved=${ninetyPercent.achievedProbabilityPct}%`);
  check("Plan is minimal for its threshold", ninetyPercent.openingsNeeded != null && chanceAtLeastOne(0.05, ninetyPercent.openingsNeeded - 1) < 90, `opens=${ninetyPercent.openingsNeeded}`);
  check("Bird Bros recipe is searchable", birdRecipe.recipes.some((recipe) => recipe.ingredients.includes("Gobblino Uniciclino")), `${birdRecipe.recipes.length} recipe(s)`);
  check("Collection optimizer finds a target route", collection.rankedBlocks.length > 0, `${collection.rankedBlocks.length} route(s)`);
  check("Drop analysis labels the Secret block rate", pegasus.chanceType === "listed" && pegasus.chancePct === 0.05, `${pegasus.chanceType} ${pegasus.chancePct}`);
  check("Legacy Summer incomes are explicitly marked unverified", CONTAINER_DROPS.summerLuckyBlock.every((item) => /unverified legacy value/i.test(item.income ?? "")), JSON.stringify(CONTAINER_DROPS.summerLuckyBlock));
  check("Los Keymen uses $7.75M/s as medium-confidence reported value", Boolean(getBrainrot("Los Keymen")?.incomePerSecond === 7_750_000 && getBrainrot("Los Keymen")?.confidence === "medium"), JSON.stringify(getBrainrot("Los Keymen")?.incomeLabel));
  check("Los Keymen zero row is treated as unconfirmed placeholder", DB.dataWarnings.find((item) => item.field === "Los Keymen ritual")?.handling.includes("placeholder") ?? false, DB.dataWarnings.find((item) => item.field === "Los Keymen ritual")?.handling ?? "missing warning");
  check("Kitsune has primary DLC route and one-off craft is separately caveated", DB.machineRecipes.find((item) => item.result === "Kitsune")?.confidence === "low" && (DB.grails.find((item) => item.name === "Kitsune")?.obtain.includes("DLC code redemption") ?? false), DB.machineRecipes.find((item) => item.result === "Kitsune")?.note ?? "missing");
  check("Named trait lookup resolves Strawberry", askSABLocal("What multiplier does Strawberry trait give?").text.includes("Strawberry: 8×"), askSABLocal("What multiplier does Strawberry trait give?").text);
  check("Named trait lookup resolves Key with reported confidence", askSABLocal("What is the Key trait multiplier?").text.includes("Key: 5.5×"), askSABLocal("What is the Key trait multiplier?").text);
  check("Rebirth multiplier must be explicit rather than guessed from a count", Math.abs(calculateSABIncome({ baseIncome: 100, rebirthMultiplier: 3 }).incomePerSecond - 300) < 0.001, calculateSABIncome({ baseIncome: 100, rebirthMultiplier: 3 }).formula);

  const passed = checks.filter((item) => item.passed).length;
  return { passed, failed: checks.length - passed, checks };
}

/** Exact or typo-tolerant lookup in the searchable Brainrot index. */
export function getBrainrot(name: string): SABBrainrotEntry | undefined {
  const cleaned = name.trim();
  if (!cleaned) return undefined;
  const exact = BRAINROT_INDEX.find((entry) => sabNormalize(entry.name) === sabNormalize(cleaned) || entry.aliases.some((alias) => sabNormalize(alias) === sabNormalize(cleaned)));
  if (exact) return exact;
  const ranked = BRAINROT_INDEX.map((entry) => ({ entry, score: Math.max(sabSimilarity(cleaned, entry.name), ...entry.aliases.map((alias) => sabSimilarity(cleaned, alias))) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0] && ranked[0].score >= 0.76 ? ranked[0].entry : undefined;
}

export interface BrainrotSearchOptions {
  rarity?: string;
  minIncomePerSecond?: number;
  maxIncomePerSecond?: number;
  obtainableFrom?: string;
  limit?: number;
  sortBy?: "name" | "income-desc" | "income-asc";
  includeUnknownIncome?: boolean;
}

/** Search the indexed Brainrots with typo tolerance and optional filters. */
export function searchBrainrots(query = "", options: BrainrotSearchOptions = {}): SABBrainrotEntry[] {
  const limit = options.limit ?? 50;
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("limit must be an integer from 1 to 1000.");
  const normalizedQuery = sabNormalize(query);
  let entries = BRAINROT_INDEX.filter((entry) => {
    const names = [entry.name, ...entry.aliases];
    const queryMatch = !normalizedQuery || names.some((name) => sabSimilarity(query, name) >= 0.42 || sabNormalize(name).includes(normalizedQuery));
    const rarityMatch = !options.rarity || sabNormalize(entry.rarity ?? "") === sabNormalize(options.rarity);
    const income = entry.incomePerSecond;
    const incomeMatch = income == null
      ? options.includeUnknownIncome !== false && options.minIncomePerSecond == null && options.maxIncomePerSecond == null
      : (options.minIncomePerSecond == null || income >= options.minIncomePerSecond) && (options.maxIncomePerSecond == null || income <= options.maxIncomePerSecond);
    const sourceMatch = !options.obtainableFrom || [...entry.obtainedFrom, ...entry.appearsInBlocks, ...entry.recipeMentions].some((value) => sabSimilarity(options.obtainableFrom!, value) >= 0.48 || sabNormalize(value).includes(sabNormalize(options.obtainableFrom!)));
    return queryMatch && rarityMatch && incomeMatch && sourceMatch;
  });
  if (options.sortBy === "income-desc") entries.sort((a, b) => (b.incomePerSecond ?? -1) - (a.incomePerSecond ?? -1));
  else if (options.sortBy === "income-asc") entries.sort((a, b) => (a.incomePerSecond ?? Number.MAX_SAFE_INTEGER) - (b.incomePerSecond ?? Number.MAX_SAFE_INTEGER));
  else entries.sort((a, b) => a.name.localeCompare(b.name));
  return entries.slice(0, limit);
}

/** Return the locally indexed profile with separate drop, machine-recipe, ritual and acquisition relationships. */
export function getBrainrotProfile(name: string): {
  found: boolean;
  brainrot?: SABBrainrotEntry;
  luckyBlockRoutes: ReturnType<typeof findLuckyBlockRoutes>["routes"];
  recipes: ReturnType<typeof solveSABRecipe>["recipes"];
  obtainmentRoutes: string[];
  relatedUpdates: typeof DB.updateHighlights;
  warnings: string[];
} {
  const brainrot = getBrainrot(name);
  if (!brainrot) return { found: false, luckyBlockRoutes: [], recipes: [], obtainmentRoutes: [], relatedUpdates: [], warnings: ["No close Brainrot name was found. Try the full in-game spelling."] };
  const routeInfo = findLuckyBlockRoutes(brainrot.name);
  const recipeInfo = solveSABRecipe(brainrot.name);
  const relatedUpdates = DB.updateHighlights.filter((item) => sabNormalize(item.name) === sabNormalize(brainrot.name));
  const obtainmentRoutes = [...new Set(brainrot.obtainedFrom)];
  const warnings = [...brainrot.notes];
  if (brainrot.confidence === "conflicted") warnings.push("One or more values or sources disagree. Do not treat the candidate values as a single confirmed number.");
  if (brainrot.incomePerSecond == null) warnings.push("Base income is not recorded in the current snapshot.");
  if (!obtainmentRoutes.length) warnings.push("No specific acquisition route is documented in this database snapshot.");
  return { found: true, brainrot, luckyBlockRoutes: routeInfo.routes, recipes: recipeInfo.recipes, obtainmentRoutes, relatedUpdates, warnings };
}

/** Rank the indexed database by base income (not trade value or rarity). */
export function rankBrainrotsByIncome(options: { rarity?: string; limit?: number; includeConflicted?: boolean } = {}): SABBrainrotEntry[] {
  const limit = options.limit ?? 25;
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new RangeError("limit must be an integer from 1 to 1000.");
  return BRAINROT_INDEX
    .filter((entry) => entry.incomePerSecond != null)
    .filter((entry) => !options.rarity || sabNormalize(entry.rarity ?? "") === sabNormalize(options.rarity))
    .filter((entry) => options.includeConflicted !== false || entry.confidence !== "conflicted")
    .sort((a, b) => (b.incomePerSecond ?? 0) - (a.incomePerSecond ?? 0))
    .slice(0, limit);
}

/** Compare two base-income records without pretending income equals trading value. */
export function compareBrainrotIncome(firstName: string, secondName: string): {
  first?: SABBrainrotEntry;
  second?: SABBrainrotEntry;
  differencePerSecond?: number;
  higherIncome?: string;
  note: string;
} {
  const first = getBrainrot(firstName);
  const second = getBrainrot(secondName);
  if (!first || !second || first.incomePerSecond == null || second.incomePerSecond == null) {
    return { ...(first ? { first } : {}), ...(second ? { second } : {}), note: "Both Brainrots need a recorded base income before a numerical comparison can be made." };
  }
  const differencePerSecond = Math.abs(first.incomePerSecond - second.incomePerSecond);
  const higherIncome = first.incomePerSecond === second.incomePerSecond ? "Tie" : first.incomePerSecond > second.incomePerSecond ? first.name : second.name;
  return {
    first,
    second,
    differencePerSecond,
    higherIncome,
    note: `${higherIncome} has the higher recorded base income by ${sabFormatIncome(differencePerSecond)}. This is an income comparison only, not a trade-value verdict.`,
  };
}

/** Estimate total base income for a named lineup; unknown names are returned, not ignored. */
export function calculateLineupIncome(names: string[], options: { mutationMultiplier?: number; traitMultipliers?: number[]; sleepy?: boolean; rebirthMultiplier?: number } = {}): {
  totalPerSecond: number;
  formatted: string;
  matched: { name: string; baseIncomePerSecond: number; adjustedIncomePerSecond: number }[];
  missing: string[];
  formula: string;
} {
  const matched: { name: string; baseIncomePerSecond: number; adjustedIncomePerSecond: number }[] = [];
  const missing: string[] = [];
  const mutationMultiplier = options.mutationMultiplier ?? 1;
  const traitTotal = (options.traitMultipliers ?? []).reduce((sum, value) => sum + value, 0);
  const sleepyMultiplier = options.sleepy ? 0.5 : 1;
  const rebirthMultiplier = options.rebirthMultiplier ?? 1;
  if (![mutationMultiplier, traitTotal, sleepyMultiplier, rebirthMultiplier].every(Number.isFinite) || mutationMultiplier < 0 || traitTotal < 0 || rebirthMultiplier < 0) throw new RangeError("The combined multipliers must be finite and non-negative.");
  const multiplier = (mutationMultiplier + traitTotal) * sleepyMultiplier * rebirthMultiplier;
  for (const requestedName of names) {
    const brainrot = getBrainrot(requestedName);
    if (!brainrot || brainrot.incomePerSecond == null) { missing.push(requestedName); continue; }
    matched.push({ name: brainrot.name, baseIncomePerSecond: brainrot.incomePerSecond, adjustedIncomePerSecond: brainrot.incomePerSecond * multiplier });
  }
  const totalPerSecond = matched.reduce((sum, item) => sum + item.adjustedIncomePerSecond, 0);
  return { totalPerSecond, formatted: sabFormatIncome(totalPerSecond), matched, missing, formula: `sum(base income × (mutation ${mutationMultiplier} + trait modifiers ${traitTotal}) × Sleepy ${sleepyMultiplier} × explicit Rebirth multiplier ${rebirthMultiplier})` };
}

/** Parse a cash/income label into a numeric amount; returns null for unknown formats. */
export function parseSABAmount(value: string): number | null {
  if (!value.trim()) return null;
  const match = value.replace(/,/g, "").match(/\$\s*(\d+(?:\.\d+)?)\s*([KMBT])?/i);
  if (!match) return null;
  const scale: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9, T: 1e12 };
  return Number(match[1]) * (scale[(match[2] ?? "").toUpperCase()] ?? 1);
}

/** Human-readable confidence labels for display in BrainrotIntel UI badges. */
export function getConfidenceLabel(confidence: SABConfidence): string {
  const labels: Record<SABConfidence, string> = { high: "High confidence", medium: "Community sourced", "community-reported": "Community-reported", low: "Low confidence", conflicted: "Sources disagree", unknown: "Not verified" };
  return labels[confidence];
}

export const SAB_ORACLE_FEATURES = [
  "Fuzzy natural-language knowledge retrieval",
  "Backward-compatible original DB/CONTAINER_DROPS fields",
  "Update 75 full 25-entry balance patch with previous/current base incomes",
  "Explicit multi-source income conflict ledger that withholds false single values",
  "Ritual vs recipe vs obtainment routes kept as separate answer categories",
  "Sleepy and rebirth modifiers handled separately from additive traits",
  "Update 74–77 highlights indexed for recent Brainrot lookup",
  "Brainrot profile, rarity/income filters, leaderboard and lineup-yield calculator",
  "Paginated roster access with an explicit partial-coverage warning",
  "Natural-language listing of Bros Machine recipes and ingredient reverse lookup with disputed alternatives clearly flagged",
  "Natural-language listing of all indexed Lucky Blocks, codes and developer/game notes",
  "Explicit refusal to invent live trade values when no value feed exists",
  "Confidence labels and source/conflict-aware profile retrieval",
  "Evidence-aware local question answering",
  "Brainrot index built from block drops, grails, Bros recipes, special machine recipes, balance patches and conflict ledger",
  "Reverse obtainment and recipe lookup",
  "Lucky Block probability and expected-budget planner",
  "Multi-target collection optimizer",
  "Mutation/trait income calculator with selectable stacking model",
  "Knowledge graph and relationship explorer",
  "Database integrity audit and regression self-tests",
  "Pluggable external LLM provider interface with strict factual guardrails",
  "Session-only player correction memory that labels reports instead of silently rewriting sources",
] as const;
