/**
 * English for what the view reads off the town (`src/view`): the panels of
 * a building, a home, a park, and a ruin; why something is not working and
 * what to do about it; the alerts; the tooltip under the pointer; the map
 * views' legends; and what an upgrade changes.
 *
 * Two kinds of entry. Where the game's rules name a cause as data (a home's
 * unmet need, a building's problem, what an upgrade changes, what a street
 * is made of), there is a table with one function for each tag (`satisfies
 * Wording<…>`), so a new cause does not compile until it is worded. Where
 * the view only has numbers to say, it calls a function here with them.
 *
 * What a line names beyond words is a token (`../token.ts`), by where the
 * page shows it: a row's value and note, the tooltip, and a stroke show
 * amounts as icons; what to do about something (`fix`) and the alerts show
 * buildings, goods, and tools as chips besides; everything else (labels,
 * headings, a problem in a line) is plain words.
 */
import { COMMUTE, home, type Crew, type GoodId, type GroundId, type Kind, type KindId, type Need, type PropId, type Tier } from "../../game/content/index.ts"
import type { Cause, RiskId, Street } from "../../game/rules/explain.ts"
import type { GoalId } from "../../game/rules/goals.ts"
import type { Salvage } from "../../game/rules/salvage.ts"
import type { Change } from "../../game/rules/upgrades.ts"
import type { Lock } from "../../game/said.ts"
import type { Status } from "../../game/schema.ts"
import type { AppealLabel, AppealPart, ParkLabel } from "../../game/world/appeal.ts"
import type { Problem } from "../../view/facts.ts"
import type { PlaceProblem } from "../../view/interaction/placing.ts"
import type { LegendKeys } from "../../view/overlay.ts"
import type { WantedReason } from "../../view/upgrades.ts"
import * as token from "../token.ts"
import { say, type Wording } from "../wording.ts"
import { count, noun, signed } from "./grammar.ts"
import { built, goods, grounds, needs, props, tiers } from "./nouns.ts"
import { cost, lock, salvage } from "./said.ts"

const homes = noun("ផ្ទះ", "ខ្នង"), cells = noun("ក្រឡា"), roadCells = noun("ផ្លូវ", "ក្រឡា"), residents = noun("អ្នករស់នៅ")
const kindName = (id: KindId, level = 0) => built(id, level).noun.word
/** A building as a chip, by the word given (an upgrade's name) or its plain name. */
const chip = (id: KindId, shown?: string) => token.kind(id, shown)
const town = token.command("town")
/** Who works a building, as its homes are called. */
const crewPeople = (crew: Crew) => tiers[crew === "citizens" ? 2 : 1].people
/** A span of seconds, to a tenth: "4.5 s". */
const seconds = (s: number) => `${Math.round(s * 10) / 10} s`

/** What a cause or a problem says: why, and (when there is something to do) what. */
interface Told {
  readonly why: string
  readonly fix?: string
}
/** A building's problem: in a word or two, why in a line, and what to do. */
interface ToldProblem extends Told {
  readonly label: string
}
/** One thing an upgrade changes, as a row: what, from what to what, and what qualifies it. */
interface Gain {
  readonly label: string
  readonly value?: string
  readonly note?: string
}

// ── Streets: what makes one, and what would lift it ───────────────────────

/** What a source of desirability is called in a street's readout. */
const source = {
  kind: (l) => kindName(l.kind, l.level),
  homes: () => "ផ្ទះល្អៗក្បែរនោះ",
  water: () => "ទឹក",
  woods: () => "ព្រៃឈើ",
  paved: () => "ផ្លូវក្រាលថ្ម",
  ruin: () => "អគារបែកបាក់",
  worn: () => "ផ្ទះទ្រុឌទ្រោម",
  park: () => "សួនច្បារ"
} satisfies Wording<AppealLabel>

/** What counts most against a street, in a line: "quarry −6, warehouse −2". */
const against = (parts: ReadonlyArray<AppealPart>, most = 2): string =>
  parts.filter((p) => p.value < 0).slice(0, most).map((p) => `${say(source, p.label)} ${signed(p.value)}`).join(", ")

const street = {
  source,
  against,
  /** A street against what the next tier needs: "−4 here, 5 needed: quarry −6". */
  short: (s: Street, needed: number): string => {
    const why = against(s.parts)
    return `នៅទីនេះ ${signed(s.desirability)} ត្រូវការ ${needed}${why ? `៖ ${why}` : ""}`
  },
  /** What would lift a street: the things a mayor can do (`dragged`: something drags it down). Buildings as chips. */
  advice: (dragged: boolean): string =>
    dragged ? `រើឧស្សាហកម្មចេញឆ្ងាយ ឬបន្ថែមសួនច្បារ ${chip("chapel")} ឬផ្លូវក្រាលថ្ម` : `សួនច្បារ ${chip("chapel")} ឬផ្លូវក្រាលថ្មនៅក្បែរ`
}

// ── Why a home lacks something ────────────────────────────────────────────

const notLately = {
  food: "អ្នកដើរនាំទំនិញរបស់ផ្សារមិនបានឆ្លងកាត់ថ្មីៗនេះទេ",
  bread: "អ្នកដើរនាំទំនិញរបស់ផ្សារមិនបានឆ្លងកាត់ជាមួយនំប៉័ងថ្មីៗនេះទេ",
  cloth: "អ្នកដើរនាំទំនិញរបស់ផ្សារមិនបានឆ្លងកាត់ជាមួយក្រណាត់ថ្មីៗនេះទេ",
  faith: "អ្នកនាំជំនឿរបស់វិហារមិនបានឆ្លងកាត់ថ្មីៗនេះទេ",
  furniture: "អ្នកដើរនាំទំនិញរបស់ផ្សារមិនបានឆ្លងកាត់ជាមួយគ្រឿងសង្ហារិមថ្មីៗនេះទេ"
} satisfies Record<Need, string>

const noneInTown = {
  food: { why: "ក្នុងក្រុងគ្មានអាហារសល់ក្នុងឃ្លាំងទេ", fix: `សាងសង់ ${chip("fishery")} នៅមាត់ទឹក៖ នោះជាផ្លូវលឿនបំផុត` },
  bread: { why: "ក្នុងក្រុងគ្មាននំប៉័ងទេ", fix: `សាងសង់ ${chip("bakery")}៖ ${token.good("wheat")} ពី${chip("farm")} ទៅ${chip("mill")} ហើយ ${token.good("flour")} របស់វាទៅ${chip("bakery")}` },
  cloth: { why: "ក្នុងក្រុងគ្មានក្រណាត់ទេ", fix: `សាងសង់ ${chip("weaver")}៖ វាត្បាញ ${token.good("wool")} ពី${chip("sheep")}` },
  furniture: { why: "ក្នុងក្រុងគ្មានគ្រឿងសង្ហារិមទេ", fix: `សាងសង់ ${chip("carpenter")}៖ វាធ្វើ ${token.good("furniture")} ពី ${token.good("planks")}` }
} satisfies Record<Exclude<Need, "faith">, Told>

const risks = { fire: "អគ្គិភ័យ", health: "ជំងឺ", order: "សណ្តាប់ធ្នាប់" } satisfies Record<RiskId, string>

/** Why a need is unmet, and what to do about it: the cause in a line, the cure with its buildings as chips. */
const cause: Wording<Cause, Told> = {
  noWalker: (c) =>
    c.service === "market"
      ? { why: "គ្មានអ្នកដើរនាំទំនិញរបស់ផ្សារមកដល់ផ្លូវនេះទេ", fix: `សាងសង់ ${chip("market")}៖ អ្នកដើររបស់វាដើរ ${c.range} ក្រឡាផ្លូវ រីឯ${chip("townhall")} ${c.hallRange}` }
      : { why: "គ្មានអ្នកនាំជំនឿរបស់វិហារមកដល់ផ្លូវនេះទេ", fix: `សាងសង់ ${chip("chapel")}៖ អ្នកដើររបស់វាដើរ ${c.range} ក្រឡាផ្លូវ` },
  tooPoor: (c) => ({
    why: `${needs[c.need]} មិនត្រូវបាននាំមកទីនេះទេ៖ មានតែទៅផ្លូវដែលមាន ${c.needed} ឬច្រើនជាងប៉ុណ្ណោះ ហើយផ្លូវនេះមាន ${signed(c.desirability)}`,
    fix: "លើកកម្ពស់ផ្លូវ (មើលជួរផ្លូវ)"
  }),
  noneInTown: (c) => noneInTown[c.need],
  notLately: (c) => ({ why: notLately[c.need] }),
  unkept: (c) => ({
    why: `${c.high.map((r) => risks[r]).join(", ")} មិនត្រូវបានទប់ស្កាត់`,
    fix: `${chip("firewatch")} ${chip("healer")} និង${chip("watchhouse")} ត្រូវមកដល់ទីនេះទាំងអស់`
  })
}

// ── Why a building is not working ─────────────────────────────────────────

const sources = { stone: "ថ្ម", ore: "រ៉ែ", field: "ដំណាំទុំ" } as const

/** Why a building is not working: in a word or two, why in a line, and what to do (its buildings and goods as chips). */
const problem: Wording<Problem, ToldProblem> = {
  unconnected: () => ({ label: "គ្មានផ្លូវ", why: "វាត្រូវការផ្លូវនៅកណ្តាលជ្រុងមួយរបស់វា", fix: "ក្រាលផ្លូវតាមជ្រុងមួយរបស់វា" }),
  noWorkersNear: (p) => ({
    label: "គ្មានកម្មករ",
    why: `គ្មាន${p.crew === "citizens" ? "ផ្ទះរបស់ពលរដ្ឋ (ឬអ្នកតាំងទីលំនៅ)" : "ខ្ទមរបស់អ្នកតាំងទីលំនៅ"} ក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវទេ`,
    fix: "សាងសង់ផ្ទះឱ្យកៀកជាងនេះ ឬក្រាលផ្លូវទៅផ្ទះនៅក្បែរ"
  }),
  workersTaken: () => ({ label: "គ្មានកម្មករ", why: "អ្នកនៅក្បែរមានការងារទាំងអស់ហើយ", fix: `សាងសង់ផ្ទះបន្ថែមក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវ` }),
  full: () => ({ label: "ពេញ", why: "គ្មានកន្លែងទទួលអ្វីដែលវាផលិត", fix: `សាងសង់ ${chip("warehouse")} នៅក្បែរ ឬលក់អ្វីដែលលើសក្នុងផ្ទាំង${town}` }),
  paused: () => ({ label: "ផ្អាក", why: "គ្មានកម្មករ ថ្លៃថែទាំមួយភាគបួន", fix: "បន្តការងារខាងក្រោម" }),
  fishedOut: (p) => ({
    label: "គ្មានត្រី",
    why: `ទឹកក្នុងរង្វង់ដៃត្រូវនេសាទអស់ហើយ៖ តំបន់ទឹកនីមួយៗសម្រាក ${p.seconds} s ក្រោយការនេសាទម្តង`,
    fix: `ផ្តល់មាត់ទឹកផ្ទាល់ខ្លួនឱ្យវាវែងជាងនេះ ឬកាត់បន្ថយ${chip("fishery")} លើទឹកនេះ`
  }),
  noWater: (p) => ({ label: "គ្មានទឹក", why: `គ្មានទឹកក្នុងរង្វង់ ${p.radius} ក្រឡាទេ`, fix: "សាងសង់វាឡើងវិញនៅមាត់ច្រាំង" }),
  workedOut: (p) => ({
    label: "អស់ធនធាន",
    why: `ផ្ទៃរ៉ែដែលជីករួចក្នុងរង្វង់ដៃ ផ្តល់ ${goods[p.source].word}បន្តិចម្តងៗ`,
    fix: `សាងសង់វាក្បែររ៉ែថ្មី ឬទិញ ${token.good(p.source)} ក្នុងផ្ទាំង${town}`
  }),
  growing: (p) => ({ label: "រង់ចាំ", why: `${p.source === "tree" ? "ដើមឈើ" : "ដំណាំ"} ក្នុងរង្វង់ដៃនៅតែលូតលាស់` }),
  noTrees: (p) => ({ label: "គ្មានដើមឈើ", why: `គ្មានដើមឈើពេញវ័យក្នុងរង្វង់ ${p.radius} ក្រឡាទេ`, fix: `សាងសង់ ${chip("forester")} នៅក្បែរ៖ វាដាំដើមឈើឡើងវិញ` }),
  noSource: (p) => ({ label: `គ្មាន${sources[p.source]}`, why: `គ្មាន${sources[p.source]} ក្នុងរង្វង់ ${p.radius} ក្រឡាទេ`, fix: "សាងសង់វាឡើងវិញឱ្យកៀកជាងនេះ" }),
  noInput: (p) => ({
    label: `គ្មាន${goods[p.good].word}`,
    why: `កំពុងរង់ចាំ${goods[p.good].word}`,
    fix: p.maker ? `សាងសង់ ${chip(p.maker)} ឬទិញ ${token.good(p.good)} ក្នុងផ្ទាំង${town}` : `ទិញ ${token.good(p.good)} ក្នុងផ្ទាំង${town}`
  }),
  nothingToHandOut: () => ({ label: "គ្មានអ្វីចែក", why: "គ្មានត្រី នំប៉័ង ឬក្រណាត់នៅទីនេះ", fix: "បំពេញស្តុក៖ វាទាញយកពីឃ្លាំង" }),
  noPlanks: () => ({ label: "គ្មានក្តារ", why: "គ្មានអ្វីសម្រាប់ជួសជុល", fix: `សាងសង់ ${chip("sawmill")}` }),
  waiting: () => ({ label: "រង់ចាំ", why: "រង់ចាំ" }),
  onFire: () => ({ label: "ឆេះ!", why: "ក្រុមកម្មករបានរត់គេច", fix: `អ្នកយាមរបស់${chip("firewatch")} ពន្លត់ភ្លើង` })
}

// ── Upgrades ──────────────────────────────────────────────────────────────

/** What an upgrade changes, a row each: what, from what to what, and (after a comma, in a line) what qualifies it. */
const change: Wording<Change, Gain> = {
  output: (c) => ({ label: goods[c.good].word, value: `${c.from} → ${c.to} ក្នុងមួយនាទី (មួយដុំរាល់ ${seconds(c.secondsFrom)} → ${seconds(c.secondsTo)})` }),
  workers: (c) => ({ label: "កម្មករ", value: `${c.from} → ${c.to}` }),
  holds: (c) => ({ label: "ផ្ទុកបាន", value: `${c.from} → ${c.to} ក្នុងមួយមុខទំនិញ` }),
  carriers: (c) => ({ label: "អ្នកដឹកទំនិញ", value: `${c.from} → ${c.to}` }),
  firefighters: (c) => ({ label: "អ្នកពន្លត់ភ្លើង", value: `${c.from} → ${c.to}` }),
  reach: (c) => ({ label: "ចម្ងាយអ្នកដើរ", value: `${c.from} → ${c.to} ក្រឡាផ្លូវ` }),
  calls: (c) => ({ label: "អ្នកដើរចេញរាល់", value: `${seconds(c.from)} → ${seconds(c.to)}` }),
  deep: () => ({ label: "កាត់ថ្មអស់រ៉ែដោយល្បឿនពេញ មិនមែនមួយភាគបី" }),
  admin: (c) => ({ label: "ការគ្រប់គ្រង", value: `${c.from}% → ${c.to}% តិចជាង` }),
  appeal: (c) => ({
    label: "ភាពទាក់ទាញជុំវិញ",
    value: `${c.from === null ? "0" : signed(c.from)} → ${signed(c.to)}`,
    ...(c.reach === null ? {} : { note: `រហូត ${c.reach} ក្រឡា` })
  }),
  upkeep: (c) => ({ label: "ថ្លៃថែទាំ", value: `${c.from} → ${token.rate(c.to)}` })
}

/** Why the town needs an upgrade now. In an alert its buildings and goods are chips; in a panel it is said in words. */
const wanted = {
  nextRank: "ឋានៈបន្ទាប់ទាមទារវា",
  shelvesFull: "ធ្នើរបស់វាពេញហើយ",
  rockWorked: "វាជីករ៉ែអស់ហើយ",
  millsWait: `${chip("mill")} កំពុងរង់ចាំ ${token.good("wheat")}`,
  breadShort: `ផ្ទះនានាខ្វះ ${token.good("bread")} ខណៈវាធ្វើការពេញល្បឿន`,
  unreached: "មានផ្ទះហួសពីអ្នកដើរចែកអាហារទាំងអស់",
  beyondPriest: "មានផ្ទះហួសពីបុព្វជិតរបស់វា",
  fireRisk: "ផ្ទះនៅតាមផ្លូវរបស់វាមានហានិភ័យអគ្គិភ័យខ្ពស់"
} satisfies Record<WantedReason, string>

const upgrade = {
  change,
  /** A change in one line: "desirability nearby +4 → +6, out to 6 cells". */
  line: (g: Gain): string => `${[g.label, ...(g.value === undefined ? [] : [g.value])].join(" ")}${g.note === undefined ? "" : `, ${g.note}`}`,
  /** What starting an upgrade costs: coins now, and the materials carriers then bring. */
  price: (c: Kind["cost"]): string => {
    const carried = cost({ coins: 0, materials: c.materials })
    return `${token.coins(c.coins)} ឥឡូវ${carried ? ` · អ្នកដឹកទំនិញនាំមក ${carried}` : ""}`
  },
  /** The treasury lacks this much of what it costs to begin. */
  short: (n: number): string => `ខ្វះ ${token.coins(n)}`,
  wanted,
  /** The first upgrade the town needs, in the ticker: why, what becomes what, and how to begin. */
  hint: (h: { readonly reason: WantedReason; readonly kind: KindId; readonly level: number }): string =>
    `${wanted[h.reason]}៖ ${chip(h.kind, kindName(h.kind, h.level))} អាចក្លាយជា${kindName(h.kind, h.level + 1)}។ ${token.device("ប៉ះ", "ចុច")} វានៅក្រោមសញ្ញាព្រួញមាស ដើម្បីចាប់ផ្តើម`,
  /** The upgrade tool's tooltip. */
  path: (kind: KindId, level: number): string => `${kindName(kind, level)} → ${kindName(kind, level + 1)}`,
  underWay: "កំពុងដំណើរការ៖ អ្នកដឹកទំនិញកំពុងនាំសម្ភារៈមក",
  begin: "ចុចដើម្បីចាប់ផ្តើម៖ វាបន្តធ្វើការក្នុងពេលនោះ",
  pick: (kind: KindId): string => `ដំឡើងកម្រិត៖ ជ្រើស ${kindName(kind)} · Esc ដើម្បីបោះបង់`,
  /** The gestures' answers. */
  pickOne: "ជ្រើសអគារមួយដើម្បីដំឡើងកម្រិត",
  already: (kind: KindId): string => `${kindName(kind)} កំពុងត្រូវបានដំឡើងកម្រិតរួចហើយ`,
  /** An upgrade under way, in the building's panel. */
  becoming: (kind: KindId, level: number): string => `កំពុងក្លាយជា${kindName(kind, level)}`,
  built: "សាងសង់រួច",
  stillBring: (left: string): string => `អ្នកដឹកទំនិញនៅតែនាំ ${left} មក៖ វាបន្តធ្វើការ`,
  allIn: "សម្ភារៈមកដល់គ្រប់ហើយ៖ ជាងកំពុងដំឡើង ហើយវាបន្តធ្វើការ"
}

// ── Placing ───────────────────────────────────────────────────────────────

const gathered = { tree: "ដើមឈើ", stone: "ថ្មស", ore: "ថ្មរ៉ែខ្មៅ", water: "ទឹក" } as const

const place = {
  /** What is wrong with a building where it would stand. */
  problem: {
    noRoad: () => "ត្រូវការផ្លូវនៅកណ្តាលជ្រុងមួយ",
    nothingNear: (p) => `គ្មាន${gathered[p.source]} ក្នុងរង្វង់ ${p.radius} ក្រឡាទេ`
  } satisfies Wording<PlaceProblem>,
  /** A building refused where it was put down: "A fishery needs a road at the middle of one side". */
  refused: (kind: KindId, why: string): string => `${kindName(kind)} ${why}`
}

// ── Map views ─────────────────────────────────────────────────────────────

/** Each map view's legend: its heading, what each colour means, and how the reading works. */
const legend = {
  appeal: {
    title: "ភាពទាក់ទាញ",
    keys: {
      townhouses: `${home.tiers[3].appeal}+៖ ផ្ទះជាប់ជួរ`,
      citizens: `${home.tiers[2].appeal}+៖ ផ្ទះពលរដ្ឋ`,
      settlers: "0 ដល់ 4៖ តែអ្នកតាំងទីលំនៅ",
      fewer: "ក្រោម 0៖ មនុស្សតិចជាង ពន្ធតិចជាង",
      squalid: `${home.squalid} ឬតិចជាង៖ កខ្វក់គួរខ្ពើម`
    },
    note: "គ្រប់ពិន្ទុសុទ្ធតែមានន័យ៖ ខ្ទមមួយផ្ទុកមនុស្សតិចជាង និងបង់ពន្ធតិចជាង សម្រាប់រាល់ពិន្ទុក្រោម 0 ហើយបង់ច្រើនជាងនៅពីលើ 0។ ឧស្សាហកម្មរុញផ្ទះចេញ រីឯសួនច្បារ (កាន់តែច្រើន កាន់តែទៅឆ្ងាយ) វិហារ ផ្សារ និងផ្លូវក្រាលថ្ម ទាញពួកវាចូលមក។"
  },
  workers: {
    title: "កម្មករ",
    keys: { staffed: "មានកម្មករពេញ", short: "ខ្វះកម្មករ", none: "គ្មានកម្មករ", settlers: "ផ្ទះអ្នកតាំងទីលំនៅ", citizens: "ផ្ទះពលរដ្ឋ" },
    note: `អ្នករស់នៅដើរទៅធ្វើការបានចម្ងាយបំផុត ${COMMUTE} ក្រឡាផ្លូវ។ ជ្រើសកន្លែងធ្វើការមួយ ដើម្បីមើលចម្ងាយដៃ និងផ្ទះនានាក្នុងវា។`
  },
  fire: {
    title: "អគ្គិភ័យ",
    keys: { good: "បានយាម", fair: "កើនឡើង", bad: "ប្រឈម ឬកំពុងឆេះ" },
    note: "អគារក៏យកពណ៌នេះដែរ។ អ្នកយាមរបស់រោងយាមភ្លើង កំណត់ហានិភ័យឡើងវិញឱ្យផ្ទះ និងសិប្បកម្មគ្រប់ខ្នងតាមផ្លូវដែលគាត់ឆ្លងកាត់។ ពណ៌ក្រហមចាស់មានន័យថាហួសពាក់កណ្តាលហើយ ដូច្នេះនៅមានពេល។ ខ្ទមឈើ ឡដុត ចង្រ្កានដែក និងភាពចង្អៀត សុទ្ធតែបង្កើនវា។"
  },
  health: {
    title: "សុខភាព",
    keys: { good: "បានពិនិត្យ", fair: "កើនឡើង", bad: "ប្រឈម ឬឈឺ" },
    note: "គ្រូពេទ្យចុះមកពិនិត្យ កំណត់ហានិភ័យឡើងវិញ និងព្យាបាលអ្នកឈឺ។ ភាពអត់ឃ្លាន ភាពចង្អៀត ភាពកខ្វក់ ធូលីរោងជីកថ្ម និងទឹកនឹង សុទ្ធតែបង្កើនវា។"
  },
  order: {
    title: "សណ្តាប់ធ្នាប់",
    keys: { good: "មានរបៀបរៀបរយ", fair: "កើនឡើង", bad: "មានចោរ" },
    note: "ឆ្មាំក្រុងរបស់រោងយាមរក្សាសណ្តាប់ធ្នាប់។ ការគាំទ្រទាប ភាពកខ្វក់ និងផ្ទះដែលមិនពេញ សុទ្ធតែបង្កើនវា។ ការលួចកើតឡើងមុន បន្ទាប់មកផ្ទះនោះត្រូវបោះបង់ចោល។"
  },
  condition: {
    title: "ស្ថានភាព",
    keys: { good: "ថែទាំល្អ", fair: "ត្រូវជួសជុល", bad: "ទ្រុឌទ្រោម៖ ល្បឿនពាក់កណ្តាល" },
    note: "ទីធ្លាជាងសំណង់ជួសជុលអ្វីដែលជាងសំណង់របស់វាឆ្លងកាត់ ដោយប្រើក្តារ និងថ្ម។ លុះដល់សូន្យ វានឹងរលំ។"
  }
} satisfies { readonly [V in keyof LegendKeys]: { readonly title: string; readonly keys: Readonly<Record<LegendKeys[V], string>>; readonly note: string } }

// ── Parks and ruins ───────────────────────────────────────────────────────

/** What a park does for the streets around it. */
const parkWorth = (value: number, reach: number): string => `ភាពទាក់ទាញ ${signed(value)} រហូត ${reach} ក្រឡា`
/** What became of a ruin, in a word. */
const ruinCause = { burnt: "ឆេះខូច", collapsed: "រលំ", derelict: "ចោលទំនេរ" }

// ── The catalog's part ────────────────────────────────────────────────────

export const view = {
  /** What a building is doing, in a word. */
  status: {
    building: "កំពុងសាងសង់", idle: "ស្ងាត់", working: "កំពុងធ្វើការ", starved: "ខ្វះវត្ថុធាតុ", blocked: "ស្ទះ", unstaffed: "គ្មានកម្មករ", unconnected: "គ្មានផ្លូវ", paused: "ផ្អាក"
  } satisfies Record<Status, string>,
  street,
  cause,
  /** A cause in one line: "why: what to do". */
  causeLine: (told: Told): string => (told.fix === undefined ? told.why : `${told.why}៖ ${told.fix}`),
  problem,
  /** A problem in one line, for the panel's header and the tooltip: "no road: it needs a road at the middle of one of its sides". */
  problemLine: (told: ToldProblem): string => `${told.label}៖ ${told.why}`,
  upgrade,
  place,
  legend,
  /** How a risk reads: "ok", "40%", or "high, 85%". */
  risk: { ok: "ល្អ", some: (percent: number): string => `${percent}%`, high: (percent: number): string => `ខ្ពស់ ${percent}%` },
  /** What pulling something down (or cancelling a site) costs and gives back: "pull down: −25 coins · 2 planks, 3 stone back". */
  salvage: (s: { readonly cancelled: boolean; readonly salvage: Salvage }): string => {
    const said = salvage(s.salvage)
    return `${s.cancelled ? "បោះបង់" : "កម្ទេច"}${said ? `៖ ${said}` : ""}`
  },

  /** What moves the town's approval, a row each. */
  mood: {
    base: "អារម្មណ៍របស់ក្រុង",
    needs: "តម្រូវការដែលបានបំពេញ",
    taxes: "ពន្ធបច្ចុប្បន្ន",
    grudge: "ការតូចចិត្តពីពន្ធកន្លងមក",
    debt: "ប្រាក់ឈ្នួលជំពាក់",
    crown: "ការមិនពេញចិត្តរបស់រាជវង្ស",
    winter: "រដូវរងាអត់ឃ្លាន"
  },

  /** What the next rank asks: each goal, and how the town stands against it. */
  goal: {
    text: {
      residents: (target) => `${target} អ្នករស់នៅ`,
      citizens: (target) => `${target}% ក្នុងចំណោមពួកគេជាពលរដ្ឋ`,
      burghers: (target) => `${target}% ក្នុងចំណោមពួកគេជាអ្នកមានក្រុង`,
      approval: (target) => `ការគាំទ្រ ${target} ឡើងទៅ`,
      income: (target) => `${target} កាក់ក្នុងមួយនាទី ដោយគ្មានបំណុល`,
      hall: (target) => kindName("townhall", target)
    } satisfies Record<GoalId, (target: number) => string>,
    value: {
      residents: (value) => `${value}`,
      citizens: (value) => `${value}%`,
      burghers: (value) => `${value}%`,
      approval: (value) => `${value}`,
      income: (value) => `${value}`,
      hall: (value, target): string => (value >= target ? "សាងសង់រួច" : "មិនទាន់")
    } satisfies Record<GoalId, (value: number, target: number) => string>
  },

  /** What needs looking at now, in the ticker: buildings, goods, and tools as chips; amounts in words. */
  alerts: {
    fire: (burning: number, watched: boolean): string =>
      `${burning} កន្លែងកំពុងឆេះ៖ ${watched ? `អ្នកពន្លត់ភ្លើងរបស់${chip("firewatch")} កំពុងមកដល់` : `សាងសង់ ${chip("firewatch")} នៅក្បែរ ដែលអ្នកពន្លត់ភ្លើងរបស់វាពន្លត់ភ្លើង`}`,
    sick: (sick: number, healed: boolean): string =>
      `${count(sick, homes)} ឈឺ ផ្ទុកមនុស្សត្រឹមពាក់កណ្តាល៖ ${healed ? `គ្រូពេទ្យពី${chip("healer")} ក្នុងចម្ងាយដៃពីផ្លូវរបស់វា ព្យាបាលបាន` : `សាងសង់ ${chip("healer")} ក្នុងចំណោមផ្ទះនានា`}`,
    /** Workshops idle for want of their input, by kind: "idle: the mill needs wheat ×2. …". */
    idle: (waiting: ReadonlyArray<{ readonly kind: KindId; readonly good: GoodId; readonly n: number }>): string =>
      `ស្ទះ៖ ${waiting.map((w) => `${chip(w.kind)} ត្រូវការ ${token.good(w.good)}${w.n > 1 ? ` ×${w.n}` : ""}`).join(", ")}។ សាងសង់បន្ថែមអ្វីដែលផលិតវា ឬទិញវាក្នុងផ្ទាំង${town}`,
    /** Workplaces no home can reach, by kind. */
    remote: (remote: ReadonlyArray<{ readonly kind: KindId; readonly n: number }>): string =>
      `គ្មានកម្មករសម្រាប់ ${remote.map((w) => `${chip(w.kind)}${w.n > 1 ? ` ×${w.n}` : ""}`).join(", ")}៖ ក្រាល${token.command("homes")} ក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវពីវា ឬក្រាលផ្លូវទៅផ្ទះនៅក្បែរ`,
    hungry: `គ្មានអាហារក្នុងស្តុក ដូច្នេះផ្ទះនានាអត់ឃ្លាន និងមិនបង់ពន្ធ៖ សាងសង់ ${chip("fishery")} មួយទៀត ឬទិញ ${token.good("fish")} ក្នុងផ្ទាំង${town}`
  },

  /** A building's panel. */
  building: {
    beingBuilt: "កំពុងសាងសង់",
    waitingFor: "រង់ចាំ",
    carriersBring: "អ្នកដឹកទំនិញនាំពួកវាពីឃ្លាំង៖ ទិញអ្វីដែលក្រុងខ្វះក្នុងផ្ទាំងក្រុង",
    builders: "ជាងសំណង់",
    atWork: "កំពុងធ្វើការ",
    workers: "កម្មករ",
    staffed: (assigned: number, needed: number): string => `${assigned} ក្នុងចំណោម ${needed}`,
    nobodyNear: (crew: Crew): string => `គ្មាន${crewPeople(crew)} រស់ក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវទេ៖ សាងសង់ផ្ទះឱ្យកៀកជាងនេះ`,
    allTaken: `អ្នកនៅក្បែរមានការងារទាំងអស់ហើយ៖ សាងសង់ផ្ទះបន្ថែមក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវ`,
    apprentices: "អ្នកតាំងទីលំនៅជំនួសពលរដ្ឋ ដោយល្បឿនបីភាគបួន",
    makes: "ផលិត",
    /** What it makes: from what, into what (each with its icon), or what alone. */
    recipe: (input: GoodId | null, output: GoodId): string => (input ? `${token.good(input)} → ${token.good(output)}` : goods[output].word),
    walkersOut: "អ្នកដើរចេញ",
    handedOut: "ចែកចាយ នាទីមុន",
    handedTo: (n: number): string => `ទៅ ${count(n, homes)} តាមផ្លូវដែលវាដើរ`,
    nothing: "គ្មាន",
    nobodyNeeded: "គ្មានផ្ទះណាតាមផ្លូវវាត្រូវការអ្វីដែលវាមាន",
    shelf: "លើធ្នើឥឡូវ",
    holds: "ផ្ទុក",
    tools: "ឧបករណ៍",
    none: "គ្មាន",
    noTools: "ល្បឿនពាក់កណ្តាលរហូតមានឧបករណ៍៖ រោងជាងដែកផលិតវា ឬទិញវាក្នុងផ្ទាំងក្រុង",
    upkeep: "ថ្លៃថែទាំ",
    upkeepValue: (coins: number): string => token.rate(coins),
    condition: "ស្ថានភាព",
    runDown: "ល្បឿនពាក់កណ្តាល ហើយអាចរលំ៖ ទីធ្លាជាងសំណង់ជួសជុលវា",
    wearing: "ទីធ្លាជាងសំណង់ជួសជុលវា ពេលជាងសំណង់ឆ្លងកាត់",
    fireRisk: "ហានិភ័យអគ្គិភ័យ",
    fireCure: "អ្នកយាមរបស់រោងយាមភ្លើងបន្ថយវា ពេលគាត់ឆ្លងកាត់",
    appeal: "ភាពទាក់ទាញជុំវិញ",
    work: "ការងារ",
    running: "ដំណើរការ",
    /** Behind the ⓘ of "running it": a sentence for each thing that costs or risks something. */
    help: {
      upkeep: "ថ្លៃថែទាំត្រូវបង់រាល់នាទីដែលវានៅឈរ មួយភាគបួននៃនោះពេលផ្អាក។",
      condition: "អ្វីៗសុទ្ធតែរិលទៅតាមពេល រីឯទីធ្លាជាងសំណង់ជួសជុលវា។",
      hot: "ឡដុត ឬចង្រ្កានដែក៖ ហានិភ័យអគ្គិភ័យសម្រាប់ខ្លួនវា និងផ្ទះក្នុងរង្វង់ 2 ក្រឡា។",
      appeal: (reach: number, worse: boolean): string =>
        `វាផ្លាស់ប្តូរភាពស្រស់ស្អាតនៃផ្លូវនានា រហូត ${reach} ក្រឡា${worse ? "៖ ផ្ទះក្បែរនោះផ្ទុកមនុស្សតិចជាង និងបង់ពន្ធតិចជាង" : ""}។`
    }
  },

  /** A home's panel. */
  house: {
    household: "គ្រួសារ",
    beingBuilt: "កំពុងសាងសង់",
    builders: "ជាងសំណង់",
    waitingPlank: "រង់ចាំក្តារ",
    closed: "បិទ",
    empty: "ទំនេរ",
    closedNote: "វាមិនបង់ពន្ធ ហើយមិនចំណាយអ្វីលើសាលាក្រុងទេ៖ បើកវាឡើងវិញ អ្នកតាំងទីលំនៅនឹងត្រឡប់មកវិញ",
    /** Why it holds fewer than it could. */
    fewer: {
      sick: "ត្រឹមពាក់កណ្តាល ពេលវាឈឺ",
      disapproval: "តិចជាង ពេលក្រុងមិនពេញចិត្តនឹងចៅហ្វាយក្រុង",
      street: (advice: string): string => `តិចជាងនៅលើផ្លូវក្រីក្រ៖ ${advice}`,
      taxed: (rate: number): string => `តិចជាង ពេលយកពន្ធ ${rate}%៖ ខ្លះផ្លាស់ទីលំនៅ`,
      needs: "តិចជាង រហូតតម្រូវការទាំងអស់ពេញ"
    },
    onFire: "កំពុងឆេះ",
    fled: "អ្នកទាំងអស់រត់គេច",
    sick: "ឈឺ",
    halved: "ត្រឹមពាក់កណ្តាល",
    sickNote: "វាបាត់ទៅវិញក្នុងមួយនាទី ឬពេលគ្រូពេទ្យមកដល់",
    residents: "អ្នករស់នៅ",
    living: (n: number, room: number): string => `${n} ក្នុងចំណោម ${room}`,
    pays: "បង់",
    paying: (coins: number): string => token.rate(coins),
    hungry: "អត់ឃ្លាន",
    hungryNote: "អត់ឃ្លាន៖ គ្មានអាហារ គ្មានពន្ធ",
    could: (coins: number): string => `${token.rate(coins)} ពេលតម្រូវការទាំងអស់ពេញ`,
    worksAt: "ធ្វើការនៅ",
    workplace: (kind: KindId): string => kindName(kind),
    nothingNearby: "គ្មានអ្វីនៅក្បែរ",
    needs: "តម្រូវការ",
    met: "✓",
    missing: "ខ្វះ",
    /** What a need is wanted for: the tier it would raise the home to. */
    forTier: (tier: Tier): string => `សម្រាប់ ${tiers[tier].people}`,
    street: "ផ្លូវ",
    streetOf: (desirability: number, needed: number): string => `${signed(desirability)} ក្នុងចំណោម ${needed}`,
    desirability: (d: number): string => signed(d),
    services: "សេវាកម្ម",
    rebuilding: "សាងសង់ឡើងវិញ",
    rebuilt: "រួចរាល់ ✓",
    shortOf: (short: Kind["cost"]): string =>
      `ក្រុងខ្វះ ${[...(short.coins > 0 ? [token.coins(short.coins)] : []), ...(Object.entries(short.materials) as Array<[GoodId, number]>).map(([g, n]) => token.amount(g, n))].join(", ")}`,
    waitsForStore: `វារង់ចាំនៅកម្រិតរបស់វា រហូតឃ្លាំងមានស្តុក៖ ផលិតវា ឬទិញវាក្នុងផ្ទាំង${town}`,
    rebuiltAlready: "សាងសង់ឡើងវិញរួចហើយ៖ វាឡើងវិញដោយឥតគិតថ្លៃ",
    readyFor: (tier: Tier): string => `រួចរាល់សម្រាប់ ${tiers[tier].people}`,
    readyNote: "វាលូតឡើងពេលអ្នករស់នៅបន្ទាប់មកដល់ ហើយបង់ថ្លៃសាងសង់ឡើងវិញនៅពេលនោះ",
    safety: "ហានិភ័យ និងការរិល",
    risks: "ហានិភ័យ",
    allLow: "ទាបទាំងអស់",
    riskOf: { fire: "ហានិភ័យអគ្គិភ័យ", health: "ហានិភ័យជំងឺ", order: "ហានិភ័យលួច" } satisfies Record<RiskId, string>,
    cure: { fire: "អ្នកយាមរបស់រោងយាមភ្លើងបន្ថយវា", health: "គ្រូពេទ្យបន្ថយវា", order: "ឆ្មាំក្រុងរបស់រោងយាមបន្ថយវា" } satisfies Record<RiskId, string>,
    robbed: "ត្រូវលួច",
    times: (n: number): string => `${n}×`,
    condition: "ស្ថានភាព",
    runDown: "វាទាញផ្លូវឱ្យធ្លាក់ចុះ ហើយអាចរលំ៖ ទីធ្លាជាងសំណង់ជួសជុលវា",
    wearing: "ទីធ្លាជាងសំណង់ជួសជុលវា ពេលជាងសំណង់ឆ្លងកាត់",
    /** Behind the ⓘ of "needs", by the home's tier: what red and amber mean, and what the next tier asks. */
    needsHelp: {
      1: `ក្រហម៖ វាត្រូវការវាឥឡូវនេះ។ លឿង៖ វាត្រូវការវាដើម្បីក្លាយជាផ្ទះពលរដ្ឋ ដែលផ្ទុក និងបង់បានទ្វេដង។ ត្រឹមនំប៉័ងមួយមុខ ក៏ធ្វើឱ្យខ្ទមបង់ពន្ធច្រើនជាងមុនពាក់កណ្តាលហើយ។ អ្នកដើរនាំតម្រូវការមកតាមផ្លូវ។ រីឯផ្លូវ គឺជាកម្រិតស្រស់ស្អាតនៃទីកន្លែង (ភាពទាក់ទាញ ${home.tiers[2].appeal} សម្រាប់ពលរដ្ឋ)។`,
      2: `ក្រហម៖ វាត្រូវការវាឥឡូវនេះ បើមិនដូច្នេះវាត្រឡប់ទៅជាផ្ទះអ្នកតាំងទីលំនៅវិញ។ លឿង៖ វាត្រូវការវាដើម្បីក្លាយជាផ្ទះជាប់ជួររបស់អ្នកមានក្រុង នៅលើផ្លូវដែលមាន ${home.tiers[3].appeal} ដោយមានរោងយាមភ្លើង ផ្ទះគ្រូពេទ្យ និងរោងយាម មកដល់ទាំងអស់។`,
      3: "ក្រហម៖ វាត្រូវការវាឥឡូវនេះ បើមិនដូច្នេះវាត្រឡប់ទៅជាផ្ទះពលរដ្ឋវិញ។"
    } satisfies Record<Tier, string>,
    safetyHelp: "ហានិភ័យអគ្គិភ័យ ជំងឺ និងការលួចរបស់ផ្ទះគ្រប់ខ្នង កើនឡើងបន្តិចម្តងៗ។ អ្នកដើរពីសេវាដែលត្រូវគ្នា បន្ថយវាពេលឆ្លងកាត់។",
    /** How it is, in a word or two for the header. */
    summary: (n: number): string => count(n, residents)
  },

  /** A park's panel. */
  park: {
    worth: parkWorth,
    /** What a park's beauty is made of. */
    part: {
      ground: (l): string => (l.capped ? "ដី (គិតពេញហើយ)" : "ដី"),
      ways: () => "ច្រកចូលពីផ្លូវ",
      prop: (l) => props[l.prop].noun.word
    } satisfies Wording<ParkLabel>,
    size: "ទំហំ",
    sizeOf: (n: number, beauty: number): string => `${count(n, cells)} · សម្រស់ ${beauty}`,
    madeOf: "បង្កើតពី",
    /** Its parts with what each is worth, already worded: "ground 2, lamp 1.5". */
    parts: (parts: ReadonlyArray<{ readonly label: string; readonly value: number }>): string => parts.map((p) => `${p.label} ${p.value}`).join(", ") || "គ្មាននៅឡើយ",
    streets: "ផ្លូវជុំវិញ",
    ways: "ច្រកចូលពីផ្លូវ",
    waysIn: (n: number): string => `${n}${n > 2 ? " (គិត 2)" : ""}`,
    none: "គ្មាន",
    noWays: "ក្រាលផ្លូវក្រួស ឬទីលានក្រាលថ្ម ទៅដល់ផ្លូវ៖ +1.5 ក្នុងមួយ គិតតែពីរ",
    furnishings: "គ្រឿងតុបតែងដែលគិត",
    furnished: (placed: number, room: number): string => `${placed} ក្នុងចំណោម ${room}`,
    crowded: (n: number): string => `${n} លើស៖ គ្រឿងមួយគិតក្នុងរាល់ 2 ក្រឡាសួន ដូច្នេះក្រាលដីបន្ថែម`,
    nicerWith: "ស្អាតជាងជាមួយ",
    missing: (ids: ReadonlyArray<PropId>): string => ids.map((id) => props[id].noun.word).join(", "),
    upkeep: "ថ្លៃថែទាំ",
    upkeepValue: (coins: number): string => token.rate(coins)
  },

  /** A ruin's panel. */
  ruin: {
    cause: ruinCause,
    happened: "អ្វីដែលកើតឡើង",
    what: { burnt: "វាឆេះខូច", collapsed: "វារលំដោយគ្មានការជួសជុល", derelict: "វាត្រូវបោះបង់ចោលក្រោយការលួចច្រើនដង" },
    appeal: "ភាពទាក់ទាញជុំវិញ",
    untilCleared: "រហូតដល់សម្អាតរួច៖ កម្ទេចវា"
  },

  /** What the pointer is over, in a line; and what a tool would lay there, and for how much. Amounts as icons. */
  tooltip: {
    /** A building: what it is doing, or what keeps it from it; and what it is becoming, when works are under way. */
    building: (b: { readonly kind: KindId; readonly level: number; readonly state: string; readonly works: { readonly level: number; readonly percent: number } | null }): string =>
      `${kindName(b.kind, b.level)} · ${b.state}${b.works ? ` · កំពុងក្លាយជា${kindName(b.kind, b.works.level)} ${b.works.percent}% សាងសង់រួច` : ""}`,
    /** Bulldozing: what pulling it down gives back, or that it stays. */
    bulldozeBuilding: (kind: KindId, level: number, back: string): string => `${kindName(kind, level)} · ${back}`,
    hallStays: "សាលាក្រុងនៅដដែល",
    bulldozeHome: (tier: Tier, back: string): string => `${tiers[tier].home.word} · ${back}`,
    homeClosed: (tier: Tier): string => `${tiers[tier].home.word} · បិទ`,
    home: (h: { readonly tier: Tier; readonly residents: number; readonly desirability: number; readonly burning: boolean; readonly sick: boolean }): string =>
      `${tiers[h.tier].home.word} · ${count(h.residents, residents)} · ភាពទាក់ទាញ ${h.desirability}${h.burning ? " · កំពុងឆេះ!" : h.sick ? " · ឈឺ" : ""}`,
    ruin: (cause: "burnt" | "collapsed" | "derelict"): string => `អគារបែកបាក់ · ${ruinCause[cause]} · កម្ទេចដើម្បីសម្អាត`,
    park: (what: { readonly prop: PropId } | { readonly ground: GroundId }, whole: { readonly cells: number; readonly value: number; readonly reach: number } | null): string =>
      `សួនច្បារ · ${"prop" in what ? props[what.prop].noun.word : grounds[what.ground].noun.word}${whole ? ` · ${whole.cells} ក្រឡា · ${parkWorth(whole.value, whole.reach)}` : ""}`,
    /** Placing a building: what keeps it from here, or what it costs. */
    placeLocked: (kind: KindId, l: Lock): string => `${kindName(kind)} · ${say(lock, l)}`,
    placeNoRoom: (kind: KindId): string => `${kindName(kind)} · គ្មានកន្លែងទីនេះ`,
    placeProblem: (kind: KindId, why: string): string => `${kindName(kind)} · ${why}`,
    placeCost: (kind: KindId, c: Kind["cost"]): string => `${kindName(kind)} · ${cost(c)}`,
    pave: (c: { readonly coins: number; readonly stone: number }): string => `ក្រាលថ្ម · ${token.coins(c.coins)} និង ${token.amount("stone", c.stone)} ក្នុងមួយក្រឡា · ដើរលឿនជាង`,
    desirability: (d: number): string => `ភាពទាក់ទាញ ${d}`,
    cancel: "លែងដៃទីនេះដើម្បីបោះបង់",
    /** What new homes would bring in once fed, or that they would cost more than they pay. */
    homesWorth: (coins: number): string => (coins > 0 ? ` · ${token.rate(coins, true)} ពេលបានអាហារ` : " · ចំណាយថែទាំច្រើនជាងចំណូល៖ ផ្ទះកម្រិតខ្ពស់ជាងបង់បានច្រើនជាង"),
    homes: (c: Kind["cost"], worth: string | null): string => `ផ្ទះ · ${cost(c)} ក្នុងមួយ${worth ?? " · ក្រាលវាក្បែរផ្លូវ"}`,
    road: (coins: number): string => `ផ្លូវ · ${token.coins(coins)} ក្នុងមួយក្រឡា`,
    /** A stroke being dragged: how much it lays, and what that costs. */
    roadStroke: (n: number, c: Kind["cost"]): string => `${count(n, roadCells)} · ${cost(c)}`,
    homesStroke: (n: number, c: Kind["cost"], worth: string): string => `${count(n, homes)} · ${cost(c)}${worth}`,
    paveStroke: (n: number, c: Kind["cost"]): string => `ក្រាលថ្ម ${count(n, cells)} · ${cost(c)}`,
    groundStroke: (ground: GroundId, n: number, c: Kind["cost"]): string => `${grounds[ground].noun.word} · ${count(n, cells)} · ${cost(c)}`,
    ground: (ground: GroundId, c: Kind["cost"], park: number | null): string => `${grounds[ground].noun.word} · ${cost(c)}${park === null ? "" : ` · សួនច្បារ ${signed(park)} ភាពទាក់ទាញ`}`,
    /** A furnishing about to be set: what the park would be worth with it (and is now, when that differs), and whether it is one too many. */
    prop: (prop: PropId, c: Kind["cost"], park: { readonly value: number; readonly before: number | null; readonly crowded: boolean } | null): string =>
      `${props[prop].noun.word} · ${cost(c)}${park ? ` · សួនច្បារ ${signed(park.value)} ភាពទាក់ទាញ${park.before === null ? "" : ` (ឥឡូវ ${signed(park.before)})`}` : ""}${park?.crowded ? " · ចង្អៀតពេក" : ""}`,
    propNeedsPark: (prop: PropId): string => `${props[prop].noun.word} · ក្រាលដីសួនច្បារជាមុន`,
    removeProp: (prop: PropId): string => `ដក ${props[prop].noun.word} ចេញ`,
    removeGround: (ground: GroundId): string => `ដក ${grounds[ground].noun.word} ចេញ`,
    workedFace: (ore: boolean): string => `ផ្ទៃ${ore ? "រ៉ែ" : "ថ្ម"}ជីករួច · កម្ទេចដើម្បីសម្អាត`,
    rock: (ore: boolean, left: number): string => `${ore ? "រ៉ែ" : "ថ្ម"} · នៅសល់ ${left}`,
    /** What a thing being placed would reach, said beside its outline. */
    walkersReach: (range: number): string => `អ្នកដើររបស់វាទៅដល់ ${range} ក្រឡាផ្លូវពីទ្វារ`,
    workersFrom: `កម្មកររបស់វាមកពីផ្ទះក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវ`,
    residentsWalk: `អ្នករស់នៅដើរទៅធ្វើការក្នុងរង្វង់ ${COMMUTE} ក្រឡាផ្លូវ`
  }
}
