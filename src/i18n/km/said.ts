/**
 * Khmer for what the simulation says as data (`game/said.ts`): the
 * chronicle's news, the answers to an edit, why a term ended, and what
 * something costs and gives back. One function for each thing it can say,
 * and the compiler holds the table to every one of them.
 */
import type { GoodId, Kind, KindId } from "../../game/content/index.ts"
import type { Salvage } from "../../game/rules/salvage.ts"
import type { Event, Lock, Notice, Reason } from "../../game/said.ts"
import * as token from "../token.ts"
import { say, type Wording } from "../wording.ts"
import { and, count, noun, signed } from "./grammar.ts"
import { names } from "./nouns.ts"

/** A building in the news, as a chip, by what it is called at its level. */
const building = (id: KindId, level = 0) => token.kind(id, names.kind.name(id, level))
const ware = (id: GoodId) => token.good(id)

// ── Costs ─────────────────────────────────────────────────────────────────

const entries = (materials: Partial<Record<GoodId, number>>) =>
  (Object.entries(materials) as Array<[GoodId, number]>).filter(([, n]) => n > 0)

/** A cost as amounts side by side: its coins (when it has any), then each material. */
export const cost = (c: Kind["cost"]): string =>
  [...(c.coins > 0 ? [token.coins(c.coins)] : []), ...entries(c.materials).map(([g, n]) => token.amount(g, n))].join(" · ")

/** What pulling something down costs and gives back: "−25 [coins] · ទទួលវិញ 2 [planks], 3 [stone]" (nothing: an empty line). */
export const salvage = (s: Salvage): string => {
  const back = entries(s.back).map(([g, n]) => token.amount(g, n)).join(", ")
  return [...(s.fee !== 0 ? [token.coins(-s.fee, true)] : []), ...(back ? [`ទទួលវិញ ${back}`] : [])].join(" · ")
}

const coin = noun("កាក់")
/** A number as it is, or (`marked`) with its sign: "+25", "−25". */
const figure = (n: number, marked: boolean) => (marked ? signed(n) : `${n}`)

/** An amount in words, where an icon cannot go (a tooltip, a title): "25 កាក់", "+3 កាក់ ក្នុងមួយនាទី", "2 ក្តារ". */
export const amount = {
  coins: (n: number, marked = false): string => `${figure(n, marked)} ${count(Math.abs(n), coin)}`,
  rate: (n: number, marked = false): string => `${figure(n, marked)} ${count(Math.abs(n), coin)} ក្នុងមួយនាទី`,
  good: (id: GoodId, n: number): string => `${n} ${names.good.name(id)}`,
  /** After a number of coins beside their icon: a minute's worth. */
  perMinute: "/នាទី"
}

// ── The chronicle ─────────────────────────────────────────────────────────

const homes = noun("ផ្ទះ", "ខ្នង"), buildings = noun("អគារ", "ខ្នង")

export const chronicle = {
  founded: (e) => `បង្កើតឡើងលើទឹកដី${names.size(e.size)} ${names.land.name(e.land)} សម្រាប់អាណត្តិ ${e.term} នាទី។`,
  nextTerm: (e) => `អាណត្តិទី ${e.term}៖ ចៅហ្វាយក្រុងបន្តកាន់តំណែង ${e.minutes} នាទីទៀត។`,
  residents: (e) => `មានអ្នកស្រុក ${e.mark} នាក់។`,
  treasuryEmpty: () => "រតនាគារអស់កាក់៖ មិនអាចបើកប្រាក់ឈ្នួលបានឡើយ។",
  uproar: () => "ក្រុងកំពុងចលាចល។",
  bankrupt: () => "ក្ស័យធន៖ រាជវាំងបានដករតនាគារពីដៃចៅហ្វាយក្រុង។",
  revolt: () => "បះបោរ៖ អ្នកក្រុងបានបណ្តេញចៅហ្វាយក្រុងចេញ។",
  abandoned: () => "បោះបង់៖ ប្រជាជនបានចាកចេញពីក្រុង។",
  dismissed: (e) => `ដកតំណែង៖ រាជវាំងបានជំនួសចៅហ្វាយក្រុង ដែលទុកសំណើ ${e.patience} មិនឆ្លើយតប។`,
  termOver: (e) => `អាណត្តិទី ${e.term} បានបញ្ចប់៖ ក្រុងនៅតែឈរជា${names.rank(e.rank)}។`,
  goalsMet: (e) => `គោលដៅទាំងអស់របស់${names.rank(e.rank)}ត្រូវបានសម្រេច៖ ក្រុងគ្រាន់តែត្រូវរក្សាវាប៉ុណ្ណោះ។`,
  rankReached: (e) => `ក្រុងបានក្លាយជា${names.rank(e.rank)}៖ រាជវាំងផ្តល់ ${e.reward} កាក់។`,
  crownAsks: (e) => `រាជវាំងសុំ ${e.amount} ${ware(e.good)} ក្នុងរយៈពេល ${e.minutes} នាទី ដោយផ្តល់ ${e.reward} កាក់។`,
  crownUnanswered: (e) => `សំណើរបស់រាជវាំងសុំ ${e.amount} ${ware(e.good)} មិនត្រូវបានឆ្លើយតប៖ ផាកពិន័យ ${e.fine} កាក់។`,
  crownSent: (e) => `បានផ្ញើ ${e.amount} ${ware(e.good)} ទៅរាជវាំង ដោយទទួល ${e.reward} កាក់។`,
  winter: (e) =>
    `រដូវរងា${names.winter(e.severity)} ឆ្នាំទី ${e.year}៖ ស្រែចម្ការនៅស្ងប់ស្ងាត់ ហើយការនេសាទបានត្រឹម ${e.fishing}%${e.heating ? " ហើយផ្ទះនានាដុតភ្លើងដើម្បីកម្តៅ" : ""}។`,
  spring: (e) => `រដូវផ្ការីក ឆ្នាំទី ${e.year}។`,
  winterComing: (e) => `រដូវរងាមកដល់ក្នុងមួយនាទី ហើយប្រតិទិនថានឹង${names.winter(e.severity)}៖ មានអាហារ ${e.larder} ក្នុងឃ្លាំង ហើយក្រុងបរិភោគ ${e.eats} ក្នុងមួយនាទី។`,
  fire: (e) => `ភ្លើងឆេះនៅ ${names.place(e.place)}!`,
  fireOver: (e) => {
    const took = [...(e.homes > 0 ? [count(e.homes, homes)] : []), ...(e.buildings > 0 ? [count(e.buildings, buildings)] : [])]
    return `ភ្លើងឆេះនៅ ${names.place(e.place)}៖ ${took.length > 0 ? `${and(took)} ត្រូវឆេះខូច` : "ត្រូវបានពន្លត់"}។`
  },
  sickness: (e) => `ជំងឺនៅ ${names.place(e.place)}៖ ពេទ្យអាចព្យាបាលវាបាន។`,
  theftCoins: (e) => `ចោរនៅ ${names.place(e.place)} បានលួចយក ${e.coins} កាក់។`,
  theftGoods: (e) => `ចោរនៅ ${names.place(e.place)} បានលួចយក ${ware(e.good)}។`,
  derelict: (e) => `ផ្ទះមួយនៅ ${names.place(e.place)} នៅទទេរក្រោយការលួច ហើយត្រូវបោះបង់ចោល។`,
  collapsed: (e) => `${e.kind === null ? "ផ្ទះមួយ" : building(e.kind)} នៅ ${names.place(e.place)} បានរលំ៖ គ្មាននរណាជួសជុលវាទេ។`,
  rotted: (e) =>
    `ក្នុងនាទីនេះ ត្រី ឬនំប៉័ង ${e.rotted} ខូចក្នុងឃ្លាំង៖ ${
      e.made === null
        ? `${building("granary")} រក្សា ${ware("fish")} និង ${ware("bread")} បានយូរជាងប្រាំដង ហើយ ${ware("smoked")} រក្សាបានពេញមួយរដូវរងា`
        : `ក្រុងផលិតអាហារប្រហែល ${e.made} ក្នុងមួយនាទី តែបរិភោគ ${e.eaten}៖ កាត់បន្ថយ${token.kind("fishery")} បន្ថែម${building("smokehouse")} ឬលក់ ${ware("fish")} នឹងបញ្ចប់ការខាតបង់`
    }។`,
  lastRock: (e) =>
    e.ore
      ? `រ៉ែ ${ware("ore")} នៅលើផ្ទៃដីចុងក្រោយត្រូវបានជីកអស់ហើយ៖ ជញ្ជាំងរ៉ែដែលជីករួចនៅតែផ្តល់បន្តិចម្តងៗយឺតៗ។ ពាណិជ្ជករលក់ ${ware("ore")} និង ${ware("tools")}។`
      : `ថ្ម ${ware("stone")} នៅលើផ្ទៃដីចុងក្រោយត្រូវបានកាប់អស់ហើយ៖ ជញ្ជាំងថ្មដែលកាប់រួចនៅតែផ្តល់បន្តិចម្តងៗយឺតៗ។ ពាណិជ្ជករលក់ ${ware("stone")}។`,
  worksBegin: (e) => `ការងារចាប់ផ្តើមលើ ${building(e.kind, e.level - 1)}៖ វានឹងក្លាយជា${names.kind.name(e.kind, e.level)}។`,
  upgraded: (e) => `${building(e.kind, e.level - 1)} ឥឡូវគឺជា${names.kind.name(e.kind, e.level)}។`,
  legacy: (e) => e.text
} satisfies Wording<Event>

// ── Why a term ended ──────────────────────────────────────────────────────

/** How a term ended, in a word, for the reckoning's heading. */
export const ended = {
  bankrupt: "ក្ស័យធន",
  revolt: "បះបោរ",
  abandoned: "បោះបង់",
  dismissed: "ដកតំណែង",
  over: "អាណត្តិបានបញ្ចប់"
} satisfies Record<Exclude<Reason, "none">, string>

// ── What an edit answers with ─────────────────────────────────────────────

/** What a town still lacks before it can build something: "ត្រូវការ 20 អ្នកស្រុក (ក្រុងមាន 12)". */
export const lock = {
  residents: (l) => `ត្រូវការ ${l.needs} អ្នកស្រុក (ក្រុងមាន ${l.has})`,
  citizens: (l) => `ត្រូវការ ${l.needs} ពលរដ្ឋ (ក្រុងមាន ${l.has})`
} satisfies Wording<Lock>

/** What keeps a town from an upgrade: the rank it must reach first. */
export const needsRank = (n: number): string => `ត្រូវការឱ្យក្រុងក្លាយជា${names.rank(n)}`

export const notice = {
  locked: (n) => `${names.kind.title(n.kind)} ${say(lock, n.lock)}`,
  pieceLocked: (n) => `${names.prop.title(n.prop)} ត្រូវការក្រុងធំជាងនេះ`,
  noRoom: () => "គ្មានកន្លែងទំនេរនៅទីនោះ",
  short: (n) => `មិនគ្រប់ ${n.of === "coins" ? "កាក់" : names.good.name(n.of)}`,
  parkFirst: () => "ដាក់ដីសួនឧទ្យានជាមុនសិន",
  rockUnworked: () => "ជីកឱ្យអស់ជាមុនសិន៖ មានតែផ្ទៃដែលជីករួចទេដែលអាចរុះរើបាន",
  hallStays: () => "សាលាក្រុងមិនអាចរុះរើបានទេ",
  salvageFee: (n) => `ការរុះរើត្រូវចំណាយ ${token.coins(n.fee)}`,
  pulledDown: (n) => {
    const said = salvage(n.salvage)
    return `${n.cancelled ? "បានបោះបង់" : "បានរុះរើ"}${said ? ` · ${said}` : ""}${n.lost > 0 ? ` (${n.lost} គ្មានកន្លែងក្នុងឃ្លាំង)` : ""}`
  },
  crownSent: (n) => `បានផ្ញើ · ${token.coins(n.reward, true)}`,
  upgradeBlocked: (n) => `${names.kind.title(n.kind, n.level)} ${needsRank(n.rank)}`,
  worksBegun: (n) => `${names.kind.title(n.kind, n.level)} · ${token.coins(-n.coins, true)} · អ្នកដឹកជញ្ជូននាំ ${cost({ coins: 0, materials: n.materials })}`
} satisfies Wording<Notice>
