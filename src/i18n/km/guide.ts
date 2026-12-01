/**
 * Khmer for the mayor's guide (`game/rules/guide.ts`): what each step
 * asks for, why, and what closes it; and what the guide says of the town as
 * it stands (what is under way, what opens a building, what comes next).
 * The rules hold the guide's order and its conditions and say the rest as
 * data; every word of it is here.
 *
 * The texts are written for someone who has never played a town-builder,
 * and once for mouse and touch. A step is one thing to do (`action`, one
 * sentence, short enough for a phone's peek), one reason for it (`why`, a
 * sentence or two), and what puts it away (`goal`, a few words that read
 * after "done when"). In them:
 * - a building is named with `k`, and a good with `g`, so it shows as a
 *   chip: a building the step asks for (`asks`, in the rules) as one that
 *   starts placing it, one that already stands near as one that goes to it;
 * - a tool, a panel, the clock, or a map view is named with `tool` or `map`
 *   (`[homes]`, `[town]`, `[view:fire]`), a chip that picks it and, on a
 *   keyboard, carries its key: a text never names a key itself;
 * - what a finger does and what a mouse does are said with `token.device`
 *   ("tap" on a touch screen, "click" with a mouse).
 * Amounts stay words here ("200 coins"): the guide's card is read, not
 * scanned for numbers.
 */
import type { GoodId, KindId } from "../../game/content/index.ts"
import type { Chapter, GuideLocked, GuideSoon, GuideStepId, GuideWaiting } from "../../game/rules/guide.ts"
import * as token from "../token.ts"
import type { Wording } from "../wording.ts"

/** A building, as a chip: by its plain name, or by the word the sentence needs ("សាលផ្សារ", for the market's). */
const k = (id: KindId, shown?: string) => token.kind(id, shown)
/** A good, as a chip: by its plain name, or as the sentence writes it. */
const g = (id: GoodId, shown?: string) => token.good(id, shown)
const tool = token.command
const map = token.view
const tap = token.device("ប៉ះ", "ចុច")
const Tap = token.device("ប៉ះ", "ចុច")

/** A step in words: what to do, why, and when it is done. */
interface Step {
  readonly action: string
  readonly why: string
  readonly goal: string
}

const chapters = {
  founding: "ការបង្កើតក្រុង",
  standing: "ការថែទាំក្រុង",
  citizens: "ការបង្កើនពលរដ្ឋ",
  governing: "ការគ្រប់គ្រងក្រុង"
} satisfies Record<Chapter, string>

const steps = {
  // ── The opening, in order ──
  homes: {
    action: `ជ្រើស ${tool("homes")} រួចអូសតាមផ្លូវពណ៌ប្រផេះជុំវិញសាលាក្រុង${token.device(" រួចប៉ះ សង់", "")}។`,
    why: "អ្នកតាំងទីលំនៅចូលរស់ក្នុងផ្ទះដែលភ្ជាប់នឹងផ្លូវ ហើយផ្ទះនីមួយៗបង់ពន្ធ៖ នោះជាចំណូលរបស់ក្រុង។",
    goal: "ផ្ទះមួយខ្នងឈរឡើង"
  },
  road: {
    action: `ជ្រើស ${tool("road")} រួចអូសផ្លូវមួយពីផ្លូវរបស់សាលាក្រុងឆ្ពោះទៅរកទឹក។`,
    why: `គ្រប់អគារត្រូវការផ្លូវប៉ះនឹងចំណុចកណ្តាលនៃជ្រុងមួយរបស់ខ្លួន បើមិនដូច្នេះទេគ្មាននរណាអាចទៅដល់វាបានឡើយ។ បន្ទាប់មកគឺ ${k("fishery")} ហើយវាត្រូវការទឹកនៅក្បែរ។`,
    goal: "ផ្លូវមកដល់ចម្ងាយពីរក្រឡាពីទឹក"
  },
  fishery: {
    action: `${Tap} ${k("fishery")} រួចដាក់វានៅលើផ្លូវនោះ ដោយទឹកនៅមិនលើសពីពីរក្រឡា។`,
    why: `អ្នកតាំងទីលំនៅបរិភោគ ${g("fish")}។ ក្រុងចាប់ផ្តើមដោយមានបន្តិច ហើយ ${g("fish")} ខូចក្នុងឃ្លាំង។`,
    goal: `${k("fishery")} មួយឈរឡើង`
  },
  look: {
    action: `ជ្រើស ${tool("select")} រួច${tap} ${k("fishery")} ដើម្បីបើកផ្ទាំងរបស់វា។`,
    why: "អគារត្រូវការកម្មករពីផ្ទះនានាក្នុងចម្ងាយ 15 ក្រឡាផ្លូវ។ ផ្ទាំងរបស់វាបង្ហាញថាមានប៉ុន្មាននាក់ និងអ្វីដែលរារាំងវា។ កម្មករសរុបនៅផ្នែកខាងលើបូកបញ្ចូលគ្នាទាំងអស់។",
    goal: "ផ្ទាំងអគារមួយត្រូវបានបើក"
  },
  lumberjack: {
    action: `សាងសង់ ${k("lumberjack")} នៅលើផ្លូវក្បែរដើមឈើ។`,
    why: `${g("planks")} កំពុងអស់ ហើយផ្ទះ និងអគារនីមួយៗត្រូវចំណាយវា។ ${g("wood")} គឺជាដើមកំណើតនៃ ${g("planks")}។`,
    goal: `${k("lumberjack")} មួយឈរឡើង`
  },
  sawmill: {
    action: `សាងសង់ ${k("sawmill")} នៅលើផ្លូវក្បែរ ${k("lumberjack")}។`,
    why: `ទំនិញមកជាខ្សែសង្វាក់៖ ${k("lumberjack")} កាប់ ${g("wood")} ហើយ ${k("sawmill")} អារវាទៅជា ${g("planks")}។ អ្នកដឹកជញ្ជូនដើរយកទំនិញរវាងពួកវាតាមផ្លូវ។`,
    goal: `${k("sawmill")} មួយឈរឡើង`
  },
  term: {
    action: `បើកផ្ទាំង ${tool("town")} រួចអានគោលដៅនៅផ្នែកខាងលើ។`,
    why: `ការសម្រេចគោលដៅទាំងនោះជំរុញក្រុងពីភូមិតូចទៅជាភូមិ ទៅជាទីប្រជុំជន និងទៅជាទីក្រុង ដោយមានរង្វាន់ពីរាជវាំងរាល់ដំណាក់កាល។ ${tool("pause")} បញ្ឈប់នាឡិកា នៅពេលអ្នកត្រូវការគិត។`,
    goal: "ផ្ទាំងក្រុងត្រូវបានបើក"
  },
  grow: {
    action: "ដាក់ផ្លូវ និងផ្ទះបន្ថែម រហូតដល់មានផ្ទះដប់ខ្នង។",
    why: `មនុស្សកាន់តែច្រើន បង់ពន្ធកាន់តែច្រើន ហើយបើកអគារថ្មីៗក្នុង ${tool("build")}។ មគ្គុទ្ទេសក៍សុំសាងសង់អគារណាមួយ លុះត្រាតែក្រុងត្រូវការវា។`,
    goal: "មានផ្ទះ 10 ខ្នង"
  },

  // ── The course goes on: citizens ──
  quarry: {
    action: `សាងសង់ ${k("quarry")} នៅលើផ្លូវក្បែរថ្មស្លេក។`,
    why: `${g("stone")} កំពុងអស់ ហើយរោងជាងដែលពលរដ្ឋត្រូវការត្រូវចំណាយវា។ ថ្មពណ៌ខ្មៅគឺ ${g("ore")} ទុកសម្រាប់ពេលក្រោយ។`,
    goal: `${k("quarry")} មួយឈរឡើង`
  },
  cloth: {
    action: `សាងសង់ ${k("sheep")} និង ${k("weaver")} នៅលើផ្លូវក្បែរគ្នា។`,
    why: `ផ្ទះមួយក្លាយជាផ្ទះរបស់ពលរដ្ឋ ដោយមាន ${g("bread")} ${g("cloth")} និងជំនឿ។ ${k("sheep")} កាត់ ${g("wool")} ហើយ ${k("weaver")} ត្បាញវាទៅជា ${g("cloth")}។`,
    goal: `${k("sheep")} និង ${k("weaver")} ឈរឡើង`
  },
  chapel: {
    action: `សាងសង់ ${k("chapel")} នៅលើផ្លូវក្នុងចំណោមផ្ទះ។`,
    why: `ជំនឿគឺជាតម្រូវការទីពីរ។ អ្នកដើររបស់ ${k("chapel")} នាំវាទៅផ្ទះនានាដែលវាឆ្លងកាត់ ហើយ ${k("chapel")} ធ្វើឱ្យផ្លូវរបស់វាគួរឱ្យរស់នៅជាងមុន។`,
    goal: `${k("chapel")} មួយឈរឡើង`
  },
  wheat: {
    action: `សាងសង់ ${k("farm")} និង ${k("mill")}។`,
    why: `${g("bread")} គឺជាតម្រូវការទីបី និងជាខ្សែសង្វាក់វែងបំផុត៖ ${k("farm")} ដាំ ${g("wheat")} ហើយ ${k("mill")} កិនវាទៅជា ${g("flour")}។`,
    goal: `${k("farm")} និង ${k("mill")} ឈរឡើង`
  },
  bakery: {
    action: `សាងសង់ ${k("bakery")} ក្បែរ ${k("mill")}។`,
    why: `វាដុត ${g("flour")} របស់ ${k("mill")} ទៅជា ${g("bread")}។ សូម្បីតែផ្ទះឈើរបស់អ្នកតាំងទីលំនៅ ដែលមាន ${g("bread")} នៅលើតុ ក៏បង់ពន្ធបន្ថែមពាក់កណ្តាលដែរ។`,
    goal: `${k("bakery")} មួយឈរឡើង`
  },
  citizens: {
    action: `ជ្រើស ${tool("select")} រួច${tap}ផ្ទះមួយ ដើម្បីមើលថាវាខ្វះអ្វីទៀត ដើម្បីផ្ទុកពលរដ្ឋ។`,
    why: `ដោយមាន ${g("bread")} ${g("cloth")} ជំនឿ និងផ្លូវដែលមានភាពទាក់ទាញ 5 ផ្ទះមួយនឹងឡើងថ្នាក់ នៅពេលឃ្លាំងបង់ ${g("planks")} និង ${g("stone")}។ ផ្ទាំងរបស់វារាយអ្វីដែលខ្វះ។`,
    goal: "ផ្ទះដំបូងមានពលរដ្ឋរស់នៅ"
  },
  goals: {
    action: `បើកផ្ទាំង ${tool("town")} ដើម្បីមើលថាគោលដៅនៅជិតប៉ុណ្ណា។`,
    why: "ពលរដ្ឋដំបូងបានចូលរស់ហើយ ហើយឋានៈនីមួយៗទាមទារចំណែកពលរដ្ឋកាន់តែច្រើន។",
    goal: "ផ្ទាំងក្រុងត្រូវបានបើក"
  },
  ranks: {
    action: `សម្រេចគោលដៅទាំងអស់ក្នុងផ្ទាំង ${tool("town")} ដើម្បីដំឡើងឋានៈក្រុង។`,
    why: `រក្សាគោលដៅទាំងនោះឱ្យបានពីរនាទី ក្រុងនឹងឡើងឋានៈ រហូតដល់ទីក្រុង។ ឋានៈក្រុងបើកការដំឡើងសម្រាប់ ${k("market")} និង ${k("chapel")}។ មគ្គុទ្ទេសក៍នឹងប្រាប់អ្នក នៅពេលមានអ្វីត្រូវការអ្នក។`,
    goal: "ក្រុងក្លាយជាទីក្រុង"
  },

  // ── Around the course, when the town needs them ──
  crown: {
    action: "ផ្ញើទៅរាជវាំងនូវអ្វីដែលវាសុំ ដោយប្រើប៊ូតុងផ្ញើនៅលើសំណើរបស់វា នៅផ្នែកខាងលើ។",
    why: "វាផ្តល់កាក់មាស។ សំណើដែលមិនឆ្លើយតបត្រូវផាកពិន័យ ហើយការខកខានបីដងជាប់គ្នាបញ្ចប់អាណត្តិរបស់អ្នក។",
    goal: "ទំនិញត្រូវបានផ្ញើ"
  },
  winter: {
    action: `សាងសង់ ${k("granary")} ឬ ${k("smokehouse")} មុនរដូវរងាមកដល់។`,
    why: `ក្នុងរដូវរងា ការនេសាទថយចុះ ផ្ទះនានាបរិភោគច្រើនជាងមុន ហើយ ${g("fish")} ខូចក្នុងឃ្លាំង។ ${k("granary")} រក្សាវាបានយូរជាងប្រាំដង ហើយ ${g("smoked")} រក្សាបានពេញមួយរដូវរងា។`,
    goal: `${k("granary")} ឬ ${k("smokehouse")} ឈរឡើង`
  },
  tools: {
    action: `ក្នុងផ្ទាំង ${tool("town")} ក្រោមទំនិញ និងពាណិជ្ជកម្ម កំណត់ ${g("tools")} ឱ្យទិញ។`,
    why: `រោងជាងប្រើ ${g("tools")} អស់ ហើយមានតែ ${k("smithy")} ទេដែលផលិតថ្មីបាន ដែលបើកនៅ 10 ពលរដ្ឋ។`,
    goal: `ក្រុងទិញ ${g("tools")} ឬ ${k("smithy")} ឈរឡើង`
  },
  forester: {
    action: `សាងសង់ ${k("forester")} ក្បែរ ${k("lumberjack")}។`,
    why: `${k("lumberjack")} កំពុងអស់ដើមឈើ ហើយ ${k("forester")} ដាំដើមថ្មីៗជំនួស។`,
    goal: `${k("forester")} មួយឈរឡើង`
  },
  firewatch: {
    action: `សាងសង់ ${k("firewatch")} នៅលើផ្លូវក្នុងចំណោមផ្ទះ។`,
    why: `ផ្ទះឈើងាយឆេះ ហើយភ្លើងរាលដាលទៅអ្នកជិតខាង។ អ្នកយាមរបស់វាបន្ថយហានិភ័យ ហើយអ្នកពន្លត់ភ្លើងរបស់វាពន្លត់ភ្លើង។ ${map("fire")} បង្ហាញហានិភ័យ។`,
    goal: `${k("firewatch")} មួយឈរឡើង`
  },
  builder: {
    action: `សាងសង់ ${k("builder")} ក្បែរអគារទ្រុឌទ្រោម។`,
    why: `អគារទ្រុឌទ្រោមធ្វើការបានតែពាក់កណ្តាល ហើយអាចរលំបាន។ ជាងរបស់វាជួសជុលផ្ទះ និងអគារដែលវាឆ្លងកាត់ ដោយ ${g("planks")} និង ${g("stone")}។ ${map("condition")} បង្ហាញស្ថានភាពរបស់ពួកវា។`,
    goal: `${k("builder")} មួយឈរឡើង`
  },
  market: {
    action: `សាងសង់ ${k("market")} ក្នុងចំណោមផ្ទះដែលឆ្ងាយបំផុតពីសាលាក្រុង។`,
    why: `ផ្ទះខ្លះនៅហួសពីអ្នកដើររបស់សាលាក្រុង ដែលទៅដល់តែ 20 ក្រឡាផ្លូវ ដូច្នេះមិនបានអាហារ។ អ្នកដើររបស់ ${k("market")} នាំអាហារទៅបានឆ្ងាយជាង។`,
    goal: `${k("market")} មួយឈរឡើង`
  },
  markethall: {
    action: `${Tap} ${k("market")} (ព្រួញមាសនៅលើវា) រួចចាប់ផ្តើម ${k("market", "សាលផ្សារ")} ពីផ្ទាំងរបស់វា។`,
    why: `ផ្ទះខ្លះនៅហួសពីអ្នកដើរនាំអាហារគ្រប់រូប។ អ្នកដើររបស់ ${k("market", "សាលផ្សារ")} ទៅឆ្ងាយជាង និងញឹកញាប់ជាង ដោយមិនចាំបាច់មានថ្លៃថែទាំ ${k("market")} ទីពីរ។`,
    goal: `${k("market", "សាលផ្សារ")} មួយឈរឡើង`
  },
  street: {
    action: `ដំឡើងផ្លូវរបស់ផ្ទះនេះឱ្យដល់ភាពទាក់ទាញ 5៖ បន្ថែម ${k("chapel")} ${k("market")} ឬសួនឧទ្យាននៅក្បែរ ហើយរក្សារោងជាងឱ្យនៅឆ្ងាយ។`,
    why: `ផ្ទះនេះមាន ${g("bread")} ${g("cloth")} និងជំនឿ ប៉ុន្តែពលរដ្ឋរស់នៅតែលើផ្លូវដែលសមរម្យ។ ${map("appeal")} បង្ហាញភាពទាក់ទាញ។`,
    goal: "ផ្ទះមួយនៅលើផ្លូវល្អមានពលរដ្ឋរស់នៅ"
  },
  carpenter: {
    action: `សាងសង់ ${k("carpenter")}៖ វាផលិត ${g("furniture")} ពី ${g("planks")}។`,
    why: `អ្នកមានក្រុងរស់នៅក្នុងផ្ទះជាប់ជួរ ហើយផ្ទះបែបនោះត្រូវការ ${g("furniture")}៖ ពីរដុំដើម្បីឡើងដល់កម្រិតមួយ ហើយត្រូវមានដុំថ្មីពី ${k("market")} ម្តងម្កាល ដើម្បីរក្សាកម្រិតនោះ។ ផ្ទះជាប់ជួរបង់ពន្ធច្រើនបំផុត និងផ្ទុកមនុស្សបានច្រើនបំផុត។`,
    goal: `${k("carpenter")} មួយឈរឡើង`
  },
  healer: {
    action: `សាងសង់ ${k("healer")} នៅលើផ្លូវក្នុងចំណោមផ្ទះ។`,
    why: `ជំងឺកំពុងរាលដាល ហើយផ្ទះដែលមានជំងឺផ្ទុកមនុស្សបានតែពាក់កណ្តាល។ ពេទ្យរបស់ ${k("healer")} ទៅជួបផ្ទះនានា ហើយព្យាបាលពួកគេ។ ${map("health")} បង្ហាញហានិភ័យ។`,
    goal: `${k("healer")} មួយឈរឡើង`
  },
  watchhouse: {
    action: `សាងសង់ ${k("watchhouse")} នៅលើផ្លូវក្នុងចំណោមផ្ទះ។`,
    why: `ផ្លូវក្រីក្រ ផ្ទះដែលមនុស្សរស់តែពាក់កណ្តាល និងការគាំទ្រទាប បង្កើតចោរ។ នគរបាលរបស់វាដើរតាមផ្លូវ ហើយរក្សាសណ្តាប់ធ្នាប់។ ${map("order")} បង្ហាញហានិភ័យ។`,
    goal: `${k("watchhouse")} មួយឈរឡើង`
  },
  trade: {
    action: `ក្នុងផ្ទាំង ${tool("town")} ក្រោមទំនិញ និងពាណិជ្ជកម្ម លក់ទំនិញដែលកកកុញ ឬទិញទំនិញដែលខ្វះ។`,
    why: "ក្រុងមិនធ្វើពាណិជ្ជកម្មអ្វីទេ លុះត្រាតែអ្នកប្រាប់វា ហើយទំនិញលើសគឺជាកាក់មាសដែលរង់ចាំរកបាន។",
    goal: "ក្រុងលក់ ឬទិញអ្វីមួយ"
  },
  taxes: {
    action: `ដំឡើងពន្ធបន្តិចនៅក្នុងផ្ទាំង ${tool("town")}។`,
    why: "ក្រុងពេញចិត្ត ប៉ុន្តែកំពុងខាតកាក់ ហើយការគាំទ្រអាចទ្រាំនឹងពន្ធខ្ពស់ជាងបាន។ លើសពី 125% បន្សល់ការគំនុំដែលនៅយូរ។",
    goal: "អត្រាពន្ធត្រូវបានផ្លាស់ប្តូរ"
  },
  smithy: {
    action: `សាងសង់ ${k("mine")} ក្បែរថ្មពណ៌ខ្មៅដែលមានសរសៃច្រែះ រួចសាងសង់ ${k("smithy")}។`,
    why: `${g("tools")} កំពុងអស់ ហើយរោងជាងនីមួយៗប្រើវាអស់។ ${k("mine")} ជីក ${g("ore")} ហើយ ${k("smithy")} ចម្រាញ់វាទៅជា ${g("tools")}។`,
    goal: `${k("mine")} និង ${k("smithy")} ឈរឡើង`
  }
} satisfies Record<GuideStepId, Step>

/** What is happening, once the mayor has done a step's part and the town is at work on it. */
const waiting = {
  homesNoPlanks: () => `ផ្ទះនានារង់ចាំ ${g("planks")} តែឃ្លាំងគ្មានសល់។`,
  homesRising: () => `ជាងកំពុងដឹក ${g("planks")} ពីឃ្លាំងទៅផ្ទះថ្មីៗ ហើយអ្នកតាំងទីលំនៅចូលរស់ នៅពេលផ្ទះមួយឈររួច។ ${tool("speed")} ធ្វើឱ្យពេលវេលាដើរលឿនជាង។`,
  siteNoPlanks: () => `ឃ្លាំងអស់ ${g("planks")} ដូច្នេះការដ្ឋានរង់ចាំ៖ លក់អ្វីមួយក្នុងផ្ទាំង ${tool("town")} ឬទិញ ${g("planks")} នៅទីនោះ។`,
  siteRising: () => `ឥឡូវវានៅជាការដ្ឋានសំណង់៖ អ្នកដឹកជញ្ជូននាំ ${g("planks")} និង ${g("stone")} របស់វាពីឃ្លាំង រួចជាងសង់វាឡើង។ ${tool("speed")} ធ្វើឱ្យពេលវេលាដើរលឿនជាង។`,
  homesLaid: () => "ផ្ទះដប់ខ្នងត្រូវបានដាក់ហើយ៖ ជាងកំពុងសាងសង់វា។"
} satisfies Wording<GuideWaiting>

/** Why the town cannot build what a step asks for yet, and what to do meanwhile. */
const locked = {
  residents: (l) => `${k(l.kind)} បើកនៅ ${l.needs} អ្នកស្រុក (ឥឡូវ ${l.now})៖ ដាក់ ${tool("homes")} បន្ថែម ហើយផ្តល់អាហារឱ្យពួកគេ។`,
  citizens: (l) => `${k(l.kind)} បើកនៅ ${l.needs} ពលរដ្ឋ (ឥឡូវ ${l.now})។`,
  coins: (l) => `សន្សំសំចៃ៖ ${k(l.kind)} តម្លៃ ${l.cost} កាក់ (ឥឡូវ ${l.now})។ ផ្ទះបង់ពន្ធរាល់នាទី។`
} satisfies Wording<GuideLocked>

/** The next step that waits for the town to need it: what it will ask for, and when it comes. */
const upcoming = {
  lumberjack: (s) => `បន្ទាប់៖ ${k("lumberjack")} និង ${k("sawmill")} នៅពេល ${g("planks")} ធ្លាក់ក្រោម ${s.below} (ឥឡូវ ${s.now})។`,
  sawmill: (s) => `បន្ទាប់៖ ${k("sawmill")} នៅពេល ${g("planks")} ធ្លាក់ក្រោម ${s.below} (ឥឡូវ ${s.now})។`,
  quarry: (s) => `បន្ទាប់៖ ${k("quarry")} នៅពេល ${g("stone")} ធ្លាក់ក្រោម ${s.below} (ឥឡូវ ${s.now})។`
} satisfies Wording<GuideSoon>

export const guide = { chapters, steps, waiting, locked, upcoming }
