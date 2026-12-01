/**
 * Khmer names for what the town is made of: its buildings and what they
 * become when upgraded, its goods, homes, ranks, lands, winters, and parks.
 * Every table is keyed by the game's ids and checked against them, as
 * English's are.
 *
 * How things are named. A building is the place its trade works in: a shed
 * or yard (រោង, ទីធ្លា), a store (ឃ្លាំង, ជង្រុក), a hall (សាលា), or a pit
 * (អណ្តូងថ្ម, អណ្តូងរ៉ែ), the plainest word the trade has. An upgrade takes a
 * name of its own rather than a word for "bigger": សាលាក្រុង → សាលាសមាគមជាង →
 * សាលារាជធានី, ចម្ការ → ចម្ការធំ, វិហារ → ព្រះវិហារ. The people who walk from a
 * building are named by what they carry: អ្នកនាំស្បៀង, អ្នកដឹកទំនិញ,
 * អ្នកនាំជំនឿ, អ្នកពន្លត់ភ្លើង, ឆ្មាំក្រុង, ជាងសំណង់.
 *
 * Each noun carries its classifier (`grammar.ts`) where one helps: a
 * building or home ខ្នង, a cell of park ground ក្រឡា. Goods and people are
 * counted bare ("20 ក្តារ", "3 នាក់"), as Khmer counts them.
 *
 * Khmer sets no capitals, so a heading is the same word as a sentence's
 * (`title` reads as `name`). A street is a landmark's word after one of six
 * ways (`ផ្លូវឈើ`, `ច្រកជង្រុក`), the town hall's a courtyard
 * (`ទីធ្លាសាលាក្រុង`).
 */
import type { GoodId, GroundId, KindId, LandId, Need, PropId, SizeId, Tier, WinterId } from "../../game/content/index.ts"
import type { Place } from "../../game/said.ts"
import { noun, type Noun } from "./grammar.ts"

/** Something built: what it is called, and what it is for, in a line. */
export interface Thing {
  readonly noun: Noun
  readonly blurb: string
}
const thing = (word: Noun, blurb: string): Thing => ({ noun: word, blurb })
/** A building: counted in ខ្នង. */
const building = (word: string, blurb: string): Thing => thing(noun(word, "ខ្នង"), blurb)
/** A piece of park ground: counted in ក្រឡា. */
const plot = (word: string, blurb: string): Thing => thing(noun(word, "ក្រឡា"), blurb)

/** Each building as it is built, then as each of its upgrades (see `Kind.upgrade`). */
export const kinds = {
  townhall: [
    building("សាលាក្រុង", "បេះដូងនៃក្រុង៖ ឃ្លាំងស្តុក ពន្ធ និងអ្នកនាំស្បៀងម្នាក់"),
    building("សាលាសមាគមជាង", "សាលាក្រុងដែលមានប៉មនាឡិកា៖ ផ្ទុកបានពីរដង បញ្ជូនអ្នកដឹកទំនិញច្រើនជាង អ្នកនាំស្បៀងដើរឆ្ងាយជាង ហើយចំណាយលើការដំណើរការក្រុងតិចជាងមួយភាគដប់"),
    building("សាលារាជធានី", "អាសនៈនៃទីក្រុងក្រោមដំបូលមូល៖ ផ្ទុកបានច្រើនបំផុត បញ្ជូនអ្នកដឹកទំនិញច្រើនបំផុត ដើរឆ្ងាយបំផុត ហើយចំណាយលើការដំណើរការទីក្រុងតិចជាងមួយភាគប្រាំ")
  ],
  warehouse: [
    building("ឃ្លាំង", "ផ្ទុកទំនិញជិតកន្លែងផលិត និងកន្លែងប្រើប្រាស់"),
    building("ស្ថានីយផ្ទុក", "ទីធ្លាផ្ទុកទំនិញ និងរនាស់ទាញ៖ ផ្ទុកបានច្រើនជាងពីរដង ហើយបញ្ជូនអ្នកដឹកទំនិញបន្ថែមពីរនាក់")
  ],
  granary: [building("ជង្រុក", "ផ្ទុកអាហារ ហើយរក្សាត្រី និងនំប៉័ងបានយូរជាងប្រាំដង")],
  lumberjack: [building("រោងកាប់ឈើ", "កាប់ដើមឈើធំៗនៅជិត សម្រាប់យកឈើ")],
  forester: [building("រោងដាំព្រៃ", "ដាំដើមឈើលើដីទំនេរនៅជិត")],
  quarry: [
    building("អណ្តូងថ្ម", "កាប់ថ្មពីផ្ទាំងថ្មនៅជិត"),
    building("រោងជាងថ្ម", "រនាស់ទាញ និងរោងជាងថ្ម៖ បន្តកាប់ថ្មនៅកន្លែងអស់ថ្មបានដោយល្បឿនពេញ មិនមែនត្រឹមមួយភាគបីទេ តែជាអ្នកជិតខាងដែលបញ្ចេញធូលីច្រើនជាង")
  ],
  mine: [building("អណ្តូងរ៉ែ", "ជីករ៉ែពីកន្លែងរ៉ែនៅជិត")],
  fishery: [building("ស្ថានីយនេសាទ", "ចាប់ត្រី៖ ត្រូវការទឹកដោយឡែករបស់ខ្លួនក្នុងរង្វង់ពីរក្រឡា")],
  smokehouse: [building("រោងឆ្អើរត្រី", "ឆ្អើរត្រី ឲ្យរក្សាទុកបានពេញមួយរដូវរងារ")],
  sawmill: [building("រោងអារឈើ", "អារឈើជាក្តារ")],
  smithy: [building("រោងជាងដែក", "ដុតរ៉ែចម្រាញ់ធ្វើជាឧបករណ៍")],
  farm: [
    building("ចម្ការ", "ព្រោះស្រែជុំវិញខ្លួន ហើយច្រូតកាត់ស្រូវសាលី"),
    building("ចម្ការធំ", "ជង្រុកស្រូវ និងសំបុកព្រាប៖ មានដៃទីបីមកច្រូតស្រែដដែល លឿនជាងមុនកន្លះដង")
  ],
  mill: [building("រោងម៉ាស៊ីន", "កិនស្រូវសាលីជាម្សៅ")],
  bakery: [
    building("ហាងនំប៉័ង", "ដុតម្សៅធ្វើជានំប៉័ង"),
    building("ឡដុតនំប៉័ង", "ឡទីពីរ និងអ្នកដុតនំម្នាក់បន្ថែម៖ បាននំប៉័ងរៀងរាល់បួនវិនាទី ជំនួសឱ្យប្រាំមួយ")
  ],
  sheep: [building("ចម្ការចៀម", "កាត់រោមពីចៀម")],
  weaver: [building("រោងត្បាញ", "ត្បាញរោមចៀមធ្វើជាក្រណាត់")],
  carpenter: [building("រោងជាងឈើ", "ធ្វើគ្រឿងសង្ហារិមពីក្តារ សម្រាប់ផ្ទះជាប់ជួររបស់អ្នកមានក្រុង")],
  market: [
    building("ផ្សារ", "អ្នកដើរនាំត្រី នំប៉័ង ក្រណាត់ និងគ្រឿងសង្ហារិម ទៅតាមផ្ទះនានាដែលគាត់ដើរកាត់"),
    building("សាលផ្សារ", "សាលមានដំបូល៖ អ្នកដើរនាំទំនិញដើរឆ្ងាយជាង ញឹកញាប់ជាង ហើយផ្លូវជុំវិញកាន់តែគួរឲ្យរស់នៅ")
  ],
  chapel: [
    building("វិហារ", "អ្នកនាំជំនឿដើរតាមផ្លូវ នាំជំនឿទៅដល់ផ្ទះនានាដែលគាត់កាត់"),
    building("ព្រះវិហារ", "វិហារដែលមានប៉ម៖ បូជាចារ្យដើរឆ្ងាយជាង ញឹកញាប់ជាង ហើយផ្លូវជុំវិញស្រស់ស្អាតបំផុត")
  ],
  firewatch: [
    building("រោងយាមភ្លើង", "អ្នកយាមពិនិត្យផ្ទះ និងរោងជាងតាមផ្លូវរកភ្លើង ហើយអ្នកពន្លត់ភ្លើងរត់ទៅគ្រប់កន្លែងដែលឆេះ"),
    building("កងពន្លត់អគ្គិភ័យ", "ប៉មកណ្តឹង និងម៉ាស៊ីនបូមទឹក៖ អ្នកយាមដើរឆ្ងាយជាង ញឹកញាប់ជាង ហើយអ្នកពន្លត់ភ្លើងបួននាក់រត់ ជំនួសពីរនាក់")
  ],
  healer: [building("ផ្ទះគ្រូពេទ្យ", "គ្រូពេទ្យចុះទៅផ្ទះនានាតាមផ្លូវ ហើយព្យាបាលអ្នកជំងឺ")],
  hospital: [building("មន្ទីរពេទ្យ", "គ្រូពេទ្យមកញឹកញាប់ជាង ហើយដើរឆ្ងាយជាង")],
  watchhouse: [building("រោងយាម", "ឆ្មាំក្រុងដើរតាមផ្លូវ រក្សាសណ្តាប់ធ្នាប់ដល់ផ្ទះនានាដែលគាត់កាត់")],
  builder: [building("ទីធ្លាជាងសំណង់", "ជាងសំណង់ជួសជុលផ្ទះ និងអគារតាមផ្លូវ ដោយក្តារ និងថ្ម")]
} satisfies Record<KindId, readonly [Thing, ...ReadonlyArray<Thing>]>

/** A building at its level of upgrades (0: as built). A level it has no name for reads as the last it has. */
export const built = (id: KindId, level = 0): Thing => {
  const levels: readonly [Thing, ...ReadonlyArray<Thing>] = kinds[id]
  return levels[Math.max(0, Math.min(level, levels.length - 1))] ?? levels[0]
}

/** A good: the ware, counted bare ("20 ក្តារ"). */
export const goods = {
  wood: noun("ឈើ"),
  planks: noun("ក្តារ"),
  stone: noun("ថ្ម"),
  ore: noun("រ៉ែ"),
  tools: noun("ឧបករណ៍"),
  fish: noun("ត្រី"),
  smoked: noun("ត្រីឆ្អើរ"),
  wheat: noun("ស្រូវសាលី"),
  flour: noun("ម្សៅ"),
  bread: noun("នំប៉័ង"),
  wool: noun("រោមចៀម"),
  cloth: noun("ក្រណាត់"),
  furniture: noun("គ្រឿងសង្ហារិម")
} satisfies Record<GoodId, Noun>

/** A tier of homes: who lives there, and what the home is called. */
export const tiers = {
  1: { people: "អ្នកតាំងទីលំនៅ", home: noun("ខ្ទមអ្នកតាំងទីលំនៅ", "ខ្នង") },
  2: { people: "ពលរដ្ឋ", home: noun("ផ្ទះពលរដ្ឋ", "ខ្នង") },
  3: { people: "អ្នកមានក្រុង", home: noun("ផ្ទះជាប់ជួរ", "ខ្នង") }
} satisfies Record<Tier, { readonly people: string; readonly home: Noun }>

/** The town's ranks, lowest first (see `ranks` in the content). */
export const ranks = [noun("ភូមិតូច"), noun("ភូមិ"), noun("ទីប្រជុំជន"), noun("ទីក្រុង")] as const

export const sizes = { small: "តូច", medium: "មធ្យម", large: "ធំ" } satisfies Record<SizeId, string>
export const lands = {
  rich: { name: "សម្បូរ", blurb: "ព្រៃជ្រៅ ថ្ម និងរ៉ែច្រើន បឹងពីរ និងរតនាគារពេញ" },
  fair: { name: "សមល្មម", blurb: "គ្រប់យ៉ាងគ្រប់គ្រាន់ បើមិនខ្ជះខ្ជាយ" },
  harsh: { name: "ហួតហែង", blurb: "ព្រៃស្តើង ថ្មតិច រ៉ែតែមួយកន្លែង និងបឹងតែមួយ" }
} satisfies Record<LandId, { readonly name: string; readonly blurb: string }>
export const winters = { mild: "ស្រាល", normal: "ធម្មតា", hard: "ខ្លាំង" } satisfies Record<WinterId, string>

export const grounds = {
  lawn: plot("វាលស្មៅ", "ស្មៅសម្រាប់រៀបចំឧទ្យាន"),
  flowers: plot("រងផ្កា", "រងផ្កាតាមគែម៖ ស្រស់ស្អាតជាងវាលស្មៅ"),
  path: plot("ផ្លូវគ្រួស", "ផ្លូវដើរកាត់ឧទ្យាន"),
  square: plot("ទីធ្លាក្រាលថ្ម", "ថ្មរៀបជាប់គ្នា សម្រាប់ដាក់រូបសំណាក ឬទឹកផុស")
} satisfies Record<GroundId, Thing>
export const props = {
  lamp: thing(noun("ចង្កៀង"), "បង្គោលភ្លើងដែកតាមផ្លូវដើរ"),
  fountain: thing(noun("ទឹកផុស"), "អាងថ្មដែលមានទឹកសាបផុសឡើង"),
  statue: thing(noun("រូបសំណាក"), "រូបសំណាកថ្មរបស់អ្នកបង្កើតក្រុង ជាមោទនភាពនៃឧទ្យាន")
} satisfies Record<PropId, Thing>

export const needs = { food: "អាហារ", bread: "នំប៉័ង", cloth: "ក្រណាត់", faith: "ជំនឿ", furniture: "គ្រឿងសង្ហារិម" } satisfies Record<Need, string>

/** What a landmark lends its streets' names: "ផ្លូវរោងម៉ាស៊ីន", "ផ្លូវជាងដែក". */
const streets = {
  townhall: "សាលាក្រុង", warehouse: "ឃ្លាំង", granary: "ជង្រុក", lumberjack: "ឈើ", forester: "ព្រៃ", quarry: "ថ្ម",
  mine: "រ៉ែ", fishery: "នេសាទ", smokehouse: "ឆ្អើរត្រី", sawmill: "អារឈើ", smithy: "ជាងដែក", farm: "ចម្ការ", mill: "រោងម៉ាស៊ីន",
  bakery: "អ្នកដុតនំ", sheep: "គង្វាលចៀម", weaver: "ត្បាញ", market: "ផ្សារ", chapel: "វិហារ", firewatch: "យាមភ្លើង", healer: "គ្រូពេទ្យ",
  hospital: "មន្ទីរពេទ្យ", watchhouse: "ឆ្មាំ", builder: "ជាងសំណង់", carpenter: "ជាងឈើ"
} satisfies Record<KindId, string>
/** The ways a street is called: as many as `STREET_WAYS`. */
const ways = ["ផ្លូវ", "ផ្លូវតូច", "ជួរផ្ទះ", "ផ្លូវធំ", "ច្រក", "ផ្លូវដើរ"] as const

/** Where something happened: "ផ្លូវរោងម៉ាស៊ីន", "ទីធ្លាសាលាក្រុង", or "ចុងក្រុង". */
export const place = (where: Place): string =>
  where === null ? "ចុងក្រុង" : `${where.kind === "townhall" ? "ទីធ្លា" : ways[where.way % ways.length]}${streets[where.kind]}`

/**
 * The finished names, as the page reads them: a heading (`title`), the
 * word in a sentence (`name`), and what it is for (`blurb`). Khmer sets no
 * capitals, so a heading and a name are the same word.
 */
export const names = {
  kind: {
    /** "សាលផ្សារ": a building at its level of upgrades, as a heading. */
    title: (id: KindId, level = 0): string => built(id, level).noun.word,
    /** "សាលផ្សារ": as a sentence names it. */
    name: (id: KindId, level = 0): string => built(id, level).noun.word,
    blurb: (id: KindId, level = 0): string => built(id, level).blurb
  },
  good: {
    /** "ក្តារ", "ត្រីឆ្អើរ": the ware. */
    name: (id: GoodId): string => goods[id].word
  },
  tier: {
    /** "អ្នកតាំងទីលំនៅ", "ពលរដ្ឋ", "អ្នកមានក្រុង". */
    people: (tier: Tier): string => tiers[tier].people,
    /** "ខ្ទមអ្នកតាំងទីលំនៅ", "ផ្ទះពលរដ្ឋ", "ផ្ទះជាប់ជួរ". */
    home: (tier: Tier): string => tiers[tier].home.word
  },
  /** "ភូមិតូច", "ភូមិ", "ទីប្រជុំជន", "ទីក្រុង": a rank past the last reads as the last. */
  rank: (rank: number): string => (ranks[Math.max(0, Math.min(rank, ranks.length - 1))] ?? ranks[0]).word,
  size: (id: SizeId): string => sizes[id],
  land: { name: (id: LandId): string => lands[id].name, blurb: (id: LandId): string => lands[id].blurb },
  winter: (id: WinterId): string => winters[id],
  ground: { title: (id: GroundId): string => grounds[id].noun.word, name: (id: GroundId): string => grounds[id].noun.word, blurb: (id: GroundId): string => grounds[id].blurb },
  prop: { title: (id: PropId): string => props[id].noun.word, name: (id: PropId): string => props[id].noun.word, blurb: (id: PropId): string => props[id].blurb },
  need: (need: Need): string => needs[need],
  place
}
