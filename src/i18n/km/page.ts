/**
 * English for the page itself (`ui/dom` and what starts it, `app/browser.ts`):
 * its buttons, headings, tooltips, dialogs, and the chips a message's tokens
 * become. One entry for each part of the page, under that part's name.
 *
 * What a part shows through markup (a toast, a panel row's value or note)
 * may hold tokens (`../token.ts`), so its amounts show as icons; what it
 * sets as plain text (a button, a `title`) is words alone. A sentence with
 * the page's own markup set into it (a bold number, a good's icon) takes
 * each such piece as a string and says where it goes, so another language
 * can order them as it reads (see `compose` in `ui/dom/kit/text.ts`).
 *
 * Where what a finger does and what a mouse does read differently, both
 * are given (`token.device`), and the page says the one that fits.
 */
import { COMMUTE, home, mood, park, type Category, type GoodId, type GroundId, type KindId, type LandId, type PropId, type SizeId, type Tier, type WinterId } from "../../game/content/index.ts"
import type { Status } from "../../game/schema.ts"
import type { Trouble } from "../../platform/save.ts"
import type { Offered, ShareFailure } from "../../platform/share/client.ts"
import type { Panel } from "../../view/contracts.ts"
import * as token from "../token.ts"
import type { Wording } from "../wording.ts"
import { a, capital, signed } from "./grammar.ts"
import { built, goods, grounds, lands, names, props, sizes, tiers, winters } from "./nouns.ts"

const rank = (n: number) => names.rank(n)
/** A number with its sign as a slider or a chip shows it: "+4", "-4", "0". */
const plus = (n: number) => `${n > 0 ? "+" : ""}${n}`

/** A workplace short of its crew, as the view names it. */
interface ShortPlace {
  readonly title: string
  readonly assigned: number
  readonly needed: number
  readonly nobodyNear: boolean
}

/** A warning over the town: what it is, in a word or two, and what it says. */
const warning = (lead: string, text: string) => ({ lead, text })

/** Asking before something that replaces the town: the question, what it means, and its two ways on. */
const leave = (title: string, text: string, saveThen: string, without: string) => ({ title, text, saveThen, without })

export const page = {
  /** What a building's chip in a message says on hover. */
  chips: {
    goTo: (id: KindId): string => `ទៅ ${built(id).noun.word}`,
    /** A row that places a building, on hover. */
    place: (id: KindId): string => `សាងសង់ ${built(id).noun.word}`,
    build: (id: KindId): string => `សាងសង់ ${built(id).noun.word}: ${built(id).blurb}`
  },
  /** How long ago a save was made, roughly. */
  ago: {
    now: "ថ្មីបំផុត",
    minutes: (n: number): string => `${n} នាទីមុន`,
    hours: (n: number): string => `${n} ម៉ោទង់មុន`,
    yesterday: "ម្សិលមិញ",
    days: (n: number): string => `${n} ថ្ងៃមុន`
  },
  /** Words more than one part of the page says. */
  common: {
    close: "បិទ",
    closeEsc: "បិត (Esc)",
    cancel: "បោះបង់",
    /** A section's ⓘ. */
    whatThisMeans: "អ្វីគឺមាននៅក្បឤន",
    showWhere: "បង្ហាញកន្លែក",
    dismiss: "ចាកចេញ",
    coins: "កាក់"
  },

  // ── The map and its tools ───────────────────────────────────────────────

  /** What picking something to put on the map says, and the bar a held stroke waits at. */
  map: {
    place: (id: KindId): string => {
      const what = built(id).noun.word
      return token.device(`ចុចទីកន្លែងមុន បន្ទាប់ ចុចម្តងទៀតដើម្បីស្នើ`, `ចុចដើម្បីស្នើ ${a(what)} · Esc ដើម្បីបិទ`)
    },
    layGround: (id: GroundId): string => {
      const what = grounds[id].noun.word
      return token.device(`ទុកជុំវិចក្រាលដើម្បីបង្កើត ${what}, បន្ទាប់ ចុចស្នើ`, `ទុកជុំវិចក្រាលបង្កើត ${what} · Esc ដើម្បីបិទ`)
    },
    furnish: (id: PropId): string => {
      const what = props[id].noun.word
      return token.device(`ចុចគ្រឹះផ្ទះរបស់ ${what} មុន ចុចម្តងទៀតដើម្បីកំណត់`, `ចុចគ្រឹះផ្ទះរបស់ ${a(what)} ដើម្បីកំណត់ · Esc ដើម្បីបិទ`)
    },
    /** A touch tap that holds what it would do: tapped again, it does it. */
    tapAgain: { remove: "ចុចម្តងទៀតដើម្បីលុបវា", build: "ចុចម្តងទៀតដើម្បីស្នើនៅទីនោះ" },
    overlays: "ផលិតផ្ទះ",
    stroke: { build: "ស្នើ", cancel: "បោះបង់" }
  },
  toolbar: {
    town: { label: "ក្រុង", title: "គន្លឹះភ្លើង, តម្លៃ, រាល់កាក់ និងពលបាក់ (T)" },
    more: "ចែកជានិមិត្ត, មូលដ្ឋាន, រក្សាទុក, ទាញយក, ថ្មី",
    pause: "ផ្ដាច់ពេល, ឬបន្តិលពេលមុន (space)",
    /** A speed's button: "Run the town at 2× (2)". */
    runAt: (speed: string, key: string): string => `បន្តិលពេលមុន ${speed} (${key})`,
    cycle: "ផ្លាស់ប្តូរឡង់នៅ: 1×, 2×, 4×",
    /** The pause switch, read aloud: what pressing it does now. */
    run: "បន្តិលពេលមុន",
    pauseNow: "ផ្ដាច់ពេលមុន",
    runAtLast: (last: number): string => `បន្តិលពេលមុន ${last}×`,
  },
  mapViews: {
    title: "ផលិតផ្ទះ",
    help: "មើលដែនផ្ទះតាមជម្រាលមួយនៃនេះ ដើម្បីមើលដូចម្តេចដែលក្រុងកំពុងធ្វើបាន ឬមិនធ្វើបាន បន្តិលពេលមុនវិញ (ឬចុីឡើងវិញ) ដើម្បីលក់",
    show: (label: string, key: string): string => `បង្ហាញ ${label} លើផ្ទះ (${key}); ឡើងវិញដើម្បីលក់`,
  },
  /** Share, the guide, save, load, and new town: each button's label and what it says on hover. */
  system: {
    share: { label: "ចែកជានិមិត្ត", tip: "ចម្លងរូបភាពនៃក្រុង ឬតំណភក្នុងដើម្បីមើលនិងបន្តិលពេលមុននៅ" },
    guide: {
      label: "guide",
      tip: "បើក ឬបិទមគ្គុទ្ទេសក៍: វារៀបចំអ្នកម្នាក់បង្ហាញអ្វីដែលគួរធ្វើបន្ទាប់ និងហេតុ",
      turnOn: "បើកមគ្គុទ្ទេសក៍ឡើងវិញ: ជំហានបន្ទាប់មក និងហេតុនៅក្បឤនជំហាន",
      turnOff: "បិទមគ្គុទ្ទេសក៍",
    },
    language: { label: "ភាសា", tip: "ជ្រើសភាសាដែលក្រុងត្រូវបានអាន" },
    save: { label: "រក្សាទុក", tip: "រក្សាទុកក្រុងនេះក្នុងកម្មវិធីប្រព័ន្ធដែលនៅ (វាក៏សូម្បទុករក្សាទុករហូតដល់មួយនាទីដែរ)" },
    load: { label: "ទាញយក", tip: "ទាញយករក្សាទុកដ៏ថ្មីបំផុត: របស់លោកអ្នក របស់លោកអ្នក ទាញយករក្សាទុកដែលជាថ្មីបំផុត" },
    newTown: { label: "ថ្មី", tip: "បង្កើតក្រុងថ្មីនៅល្អនៅដែនថ្មី" },
    recentre: { label: "លើកឡើងវិញ", tip: "ត្រឡើងវិញទៅកាន់ទម្រង់និងកណ្តាឞដើម" },
    leave: {
      load: leave("ទាញយករក្សាទុកដ៏ថ្មីបំផុត?", "ក្រុងដែលមានឥទ្ធិពលបច្ចុប្បន្នត្រូវបានជំនួសដោយរក្សាទុកដ៏ថ្មីបំផុត (របស់លោកអ្នក របស់លោកអ្នក ទាញយករក្សាទុកដែលជាថ្មីបំផុត).", "រក្សាទុក បន្ទាប់ ទាញយក", "ទាញយកដោយមិនរក្សាទុក"),
      newTown: leave("បានបង្កើតក្រុងថ្មី?", "ក្រុងនេះត្រូវបេត្រូវតែត្រូវបានរក្សាទុកមុនពេលដែលវាត្រូវបេត្រ", "រក្សាទុក បន្ទាប់ ជ្រើសថ្មី", "ជ្រើសថ្មីដោយមិនរក្សាទុក"),
      stay: "លាក់ពីការងារ"
    }
  },
  /** The camera bar in the map's corner (the renderer draws it): its two drag modes, the zoom, and the way back. */
  camera: {
    label: "កំរៃផ្ទះ",
    pan: { label: "ផ្លាស់ប្តូរ", title: "ទុកដើម្បីផ្លាស់ប្តូរ; ឧបករណ៍ផ្លូវ, បង្កើត, ផ្ទះ និងផ្ទះរបស់ផ្ទះដើមតែផ្លាស់ប្តូរ" },
    rotate: { label: "បង្វិល", title: "ទុកដើម្បីបង្វិលប្រាជ្ញ ជំនាញ. ទុកដើម្បីស្នើម្តងទៀតក៏បាន និង Q និង E បង្វិលមួយមួយ" },
    zoomOut: "បង្វិលកំរៃឡើង",
    zoom: "កំរៃផ្ទះ",
    zoomIn: "បង្វិលកំរៃក្រោយ",
    reset: { label: "កំរៃឡើងវិញ", title: "ទម្រង់និងកណ្តាឞដើម (Home)" }
  },
  /** Choosing the language: every language is listed by its own name, so only what is around the list is said here. */
  language: {
    /** On the language now in use, read aloud. */
    current: (name: string): string => `${name} (កំពុងប្រើប្រាស់)`,
    /** The browser would not keep the choice, so the page stays as it is. */
    notKept: "កម្មវិធីនេះមិនអាចរក្សាជ្រើសរើសបានទេ ដូច្នេះភាសានោះរាប់បន្តិលពេលមុនដូចជ្នាក់"
  },
  /** The maker's credit: what each link is, read aloud. */
  credit: {
    sastra: "Sastra Town: គេហទំព័រនៃក្រុង ដែលវាត្រូវបានអាននិងបង្កើតនៅ",
    ritmo: "ritmo នៅ GitHub: រចនាសម្ព័ន្ធផ្ទៃ ECS ដែល Sastra Town បង្កើត ដោយ",
    madeWith: "បង្កើត ដោយ",
    madeBy: "Sastra Town, បង្កើត ដោយ ritmo",
    newTab: (label: string): string => `${label} (បើកនៅក្នុងបន្ទាត់ថ្មី)`
  },

  // ── The heads-up display ────────────────────────────────────────────────

  hud: {
    /** What each good is for: who makes it, who takes it. */
    goods: {
      wood: "លំដាប់ដើរដើលវា ទៅជាក្តា ឬក្តារ",
      planks: "អ្វីដែលផ្ទះ និងបង្កើតប្រព័ន្ធត្រូវបានស្នើពី: ម៉ោទង់ស៊ីអ៊ីវីនធ្វើវាពីក្តា",
      stone: "សម្រាប់ផ្ទះ និងផ្លូវកណ្តាល: កង់ជាតិកាត់វាពីថង់ដីដែលនៅលើ",
      ore: "ត្រូវបានប្រើសម្រាប់ឧបករណ៍៖ នៅពេលដែលក្រុងមានជនអ្នកជន 10 នាក់ កង់ស៊ីចាក់វាពីជាតិដែលមានពណ៌ស៊ីរុង និងម៉ោទង់ស៊ីអ៊ីវីនធ្វើវាជាឧបករណ៍",
      tools: "សម្រាប់ផ្ទះ និងកង់ស៊ីអ៊ីវីនចាក់វាលើរហូតដល់ 50 ឬ 60 នាទី ម៉ោទង់ស៊ីអ៊ីវីនធ្វើវា",
      fish: "អាហារសម្រាប់អ្នកចិញ្ចឹម កង់ស៊ីអ៊ីវីនចាក់វាពីទឹក វាចក់ចិញ្ចឹមប្រហែល 3 នាទីមកហូត",
      smoked: "ត្រីដែលរក្សាទុកលើសពីកន្លែង ម៉ោទង់ស៊ីអ៊ីវីនធ្វើវាឱ្យឆ្អាំ",
      wheat: "ផ្ទះដើរវា; ម៉ោទង់ស៊ីអ៊ីវីននឹងបង្វិលវាជាសាលី (មិននៅក្នងឡើយ)",
      flour: "ម៉ោទង់ស៊ីអ៊ីវីននឹង; ម៉ាកាយប៉ាក់ប៊ីនធ្វើវាជារូបថានបុគ្គល",
      bread: "អាហារដែលមនុស្សជនពិតប្រាកដទាមទារ និងផ្ទះស្នាមដែលមានរូបថានបុគ្គលចង់បំផុសពីរ: វាចក់ចិញ្ចឹមប្រហែល 5 នាទី",
      wool: "ផ្ទះដើរដែលឈ្លាក់វា; ម៉ាកាយប៉ាក់ប៊ីនធ្វើវាជាជ្រាប",
      cloth: "មនុស្សជនពិតប្រាកដទាមទារ តែត្រូវបានចាប់ផ្ដើមចេញទៅផ្ទះដែលមានសង្ឃឹម 5 នាក់លើ",
      furniture: "អ្នកមានក្រុងជានិមិត្តនៅផ្ទះក្រុងរបស់ពួកគាត់ ម៉ោទង់ស៊ីអ៊ីវីនធ្វើវាពីក្តា តែត្រូវបានចាប់ផ្ដើមចេញទៅផ្ទះដែលមានសង្ឃឹម 12 នាក់លើ",
    } satisfies Record<GoodId, string>,
    /** A good and what it is for: "planks: what homes and buildings are built from…". */
    good: (name: string, help: string): string => `${name}: ${help}`,
    /** A good's last minute, under what it is for. */
    goodFlow: (f: { readonly made: number; readonly used: number; readonly traded: number; readonly stock: number; readonly elsewhere: number }): string =>
      `Last minute: made ${f.made}, used ${f.used}${f.traded !== 0 ? `, ${f.traded > 0 ? "bought" : "sold"} ${Math.abs(f.traded)}` : ""}. ${f.stock} in storage, ${f.elsewhere} about town (in workshops and markets, and on the way).`,
    stock: "Goods in the town's storage, and which way each is going · click for what the town makes and uses",
    goodsChip: "អាហារក្នុងកន្លែងរក្សាទុកនៃក្រុង",
    folk: "បើកលេខកណ្តាលនៃក្រុង គន្លឹះភ្លើង និងឧបករណ៍ (T)",
    treasury: {
      plain: "កាក់ក្នុងកន្លែងដែលក្រុងដាច់ និងអ្វីដែលវាទទួលបាន (ឬបាត់បង់) មួយនាទីនៅលំដាប់បច្ចុប្បន្ន · ចុីដើម្បីមើលលើសពីមួយនាទីរបស់ក្រុង",
      counted: (f: { readonly change: number; readonly made: number; readonly used: number; readonly traded: number; readonly net: number }): string =>
        `កាក់ក្នុងកន្លែងដែលក្រុងដាច់ · ចុីដើម្បីមើលលើសពីមួយនាទីរបស់ក្រុង
លើសពីមួយនាទី: ${signed(f.change)} (បង្កើត ${f.made}, ប្រើ ${f.used}${f.traded !== 0 ? `, ទូលាយ ${signed(f.traded)}` : ""})
នៅលំដាប់បច្ចុប្បន្ន: ${signed(f.net)}/នាទី (រាល់កាក់ ពលបាក់ កាត់បន្តិច និងគ្រប់គ្រង)`,
    },
    clock: {
      paused: "ផ្ដាច់ពេល",
      /** Under the clock: "year 2 · winter in 3:20 (hard)". `until` is one of the three below. */
      year: (year: number, until: string): string => `ឆ្នាំ ${year} · ${until}`,
      winter: (severity: WinterId, spring: string): string => `${winters[severity]} កន្លែង · កើនឡើងក្នុង ${spring}`,
      winterIn: (left: string, coming: WinterId): string => `កន្លែង កន្លែង ${left} (${winters[coming]})`,
      noMoreWinters: "កន្លែងមិនមែកទេកន្លែងនេះកន្លែង",
      /** The clock on hover: the season, the almanac's next two winters (`null`: beyond the term), and what each kind does to a catch (percent). */
      title: (c: { readonly winter: boolean; readonly coming: WinterId | null; readonly after: WinterId | null; readonly fishing: Readonly<Record<WinterId, number>> }): string =>
        `${c.winter ? "រដូវរងា៖ វាលស្រែស្ងប់ ការនេសាទយឺត ហើយផ្ទះបរិភោគលឿនជាង" : "ពេលវេលាដែលនៅសល់ក្នុងអាណត្តិ"}\nប្រតិទិន៖ រដូវរងាខាងមុខគឺ ${c.coming === null ? "ហួសអាណត្តិ" : winters[c.coming]} បន្ទាប់មក ${c.after === null ? "ហួសអាណត្តិ" : winters[c.after]}។\nស្រាល៖ នេសាទ ${c.fishing.mild}%។ ធម្មតា៖ ${c.fishing.normal}%។ ធ្ងន់៖ យូរជាងមួយដងកន្លះ នេសាទ ${c.fishing.hard}% ហើយផ្ទះកំដៅមានហានិភ័យភ្លើង។`,

    },
    approval: "ការយល់ព្រម",
    settlers: "អ្នកតាំងទីលំនៅ",
    citizens: "ពលរដ្ឋ",
    /** Beside the citizens, once there are any: "· 12 burghers". */
    burghers: (n: number): string => `${n} អ្នកមានក្រុង`,
    jobs: {
      short: (n: number): string => `${n} ខ្វះ · ចុច`,
      filled: "ការងារពេញ",
      filledTitle: `កម្មករដែលធ្វើការ ធៀបនឹងកម្មករដែលត្រូវការ៖ រាល់កន្លែងធ្វើការមានក្រុមរបស់វា។ អ្នករស់នៅដើរបានចម្ងាយបំផុត ${COMMUTE} ក្រឡាផ្លូវទៅធ្វើការ។`,
      /** How many workplaces are short, and the first few of them. */
      shortTitle: (n: number, places: ReadonlyArray<ShortPlace>): string =>
        `កម្មករដែលធ្វើការ ធៀបនឹងកម្មករដែលត្រូវការ។ ${n} កន្លែងធ្វើការខ្វះ៖ ${places.map((w) => `${w.title} ${w.assigned}/${w.needed}${w.nobodyNear ? ` (គ្មានផ្ទះក្នុងចម្ងាយ ${COMMUTE} ក្រឡាផ្លូវ)` : ""}`).join(", ")}។ ចុចដើម្បីទៅមើលម្តងមួយ។`
    },
    /** The goods' last minute, side by side: each column, and what it counts. */
    flow: {
      counting: "កំពុងរាប់ទំនិញរបស់ក្រុង៖ លេខដំបូងនឹងមកក្នុងកន្លះនាទី…",
      made: { label: "ផលិត", title: "ផលិតដោយរោងជាង និងអ្នកប្រមូល ក្នុងនាទីមុន" },
      used: { label: "ប្រើ", title: "បរិភោគ កែច្នៃ សាងសង់ រលួយ ឬបញ្ជូនចេញ ក្នុងនាទីមុន" },
      traded: { label: "ជួញដូរ", title: "ទិញ (+) ឬលក់ (−) ក្នុងនាទីមុន" },
      storage: { label: "ស្តុក", title: "នៅសាលាក្រុង ឃ្លាំង និងជង្រុក" },
      about: { label: "នៅក្រុង", title: "នៅរោងជាង និងផ្សារ កន្ត្រកអ្នកដើរ និងរទេះអ្នកដឹក" }
    },
    /** The crown's request: `amount` and `good` are set in bold, the good with its icon. */
    crown: {
      asks: (amount: string, good: string): string => `ព្រះមហាក្សត្រសុំ ${amount} ${good}`,
      inStore: (n: number): string => `${n} នៅក្នុងស្តុក`,
      /** What is in store (coloured by whether it is enough), when it is due (bold), and what it pays. */
      terms: (inStore: string, due: string, reward: string): string => `${inStore} · ត្រូវដល់ក្នុង ${due} · ${reward}`,
      reward: (coins: number): string => `+${coins} កាក់`,
      send: "បញ្ជូន",
      sendTitle: (good: GoodId, amount: number, reward: number): string => `បញ្ជូន ${amount} ${goods[good].word} ទៅព្រះមហាក្សត្រ ដើម្បី ${reward} កាក់`,
      notEnough: (good: GoodId): string => `មិនទាន់មាន ${goods[good].word} គ្រប់គ្រាន់នៅក្នុងស្តុក`
    },
    /** What threatens the term, or is about to raise the town a rank: `left` is a clock. */
    warnings: {
      bankruptIn: (left: string) => warning("ក្រុងហាក់ស្ងប់ នៃការទទួលបានក្រុង:", `ក្រុងបាត់បង់នៅ ${left} ដូច្នេះកន្លែងដែលក្រុងដាច់នឹងទទួលបានក្រុង`),
      debt: warning("ក្រុងហាក់ស្ងប់ នៃការទទួលបានក្រុង:", "កាសែតពិបាក ដែលក្រុងបានបដិសេធ"),
      revoltIn: (left: string) => warning("ក្រុងហាក់ស្ងប់ នៃការបដិសេធ:", `ក្រុងនឹងបេត្រក្នុង ${left}`),
      restless: warning("ក្រុងហាក់ស្ងប់ នៃការមិនចាំបាច់:", "កាសែតពិបាក ដែលក្រុងបានបដិសេធ"),
      emptying: warning("ក្រុងហាក់ស្ងប់ នៃការដកទៅ:", "មនុស្សកំពុងដកទៅ"),
      patience: (streak: number) => warning("ក្រុងហាក់ស្ងប់ នៃការចាំបាច់ពលរដ្ឋ:", `${streak} សំណួរត្រូវបានភ្លេចបន្តិច និងមួយនាទីទៀតនឹងបណ្តាលឱ្យពលរដ្ឋបណ្តាល`),
      /** Every goal of the next rank (`to`) is met and holding. */
      rises: (to: number, left: string) => warning("គ្រប់គ្រងបានដោយ:", `ក្រុងនេះ ${a(rank(to))} នៅ ${left}`),
    }
  },

  // ── The ticker ──────────────────────────────────────────────────────────

  ticker: {
    bulb: "មគ្គុទ្ទេសក៍ និងអ្វីដែលត្រូវឲ្យមើលនៅក្នុងពេលនេះ",
    tucked: "មគ្គុទ្ទេសក៍នៅក្នុងប្លង់នៅក្បឤនខ្ឨះ",
    guideOff: "មគ្គុទ្ទេសក៍បិទ · បើកឡើងវិញពីក្បឤនខ្ឨះ",
    /** How long ago a piece of news happened, in the town's own time. */
    ago: {
      now: "ឥឡូវនេះ",
      seconds: (n: number): string => `${n} វិនាទីមុន`,
      minutes: (n: number): string => `${n} min ago`
    },
    /** The guide's heading: "guide · Founding". */
    guide: (chapter: string): string => `${chapter} · មគ្គុទ្ទេសក៍`,
    step: (at: number, of: number): string => `ជំហាន ${at} នៃ ${of}`,
    firstSteps: "ជំហានដំបូងនៃក្រុងថ្មី",
    hide: "លាក់មគ្គុទ្ទេសក៍",
    hideTitle: "បិទមគ្គុទ្ទេសក៍ (ប្លង់នៅក្បឤនខ្ឨះបើកឡើងវិញ)",
    /** Under a step: what closes it. `goal` is the step's own words. */
    doneWhen: (goal: string): string => `រួចហាក់ទៅ ${goal}`,
    skip: "បដិសេធជំហាននេះ",
    tuck: "លាក់: មគ្គុទ្ទេសក៍នៅក្នុងប្លង់នៅក្បឤនខ្ឨះ",
    now: "now",
    lately: "ថ្ងៃនោះ និងថ្ងៃនេះ",
  },

  // ── The panels ──────────────────────────────────────────────────────────

  town: {
    title: "ក្រុង",
    /** Under the heading: "medium, fair land · a village · term 2, 60 minutes". */
    sub: (c: { readonly size: SizeId; readonly land: LandId; readonly rank: number; readonly term: number; readonly minutes: number }): string =>
      `${sizes[c.size]}, ${lands[c.land].name} ដី · ${a(rank(c.rank))} · មណ្ឌរ ${c.term}, ${c.minutes} នាទី`,
    seed: (seed: number): string => `ចំនួនចិត្ត ${seed}`,
    goals: {
      title: "គោលដៅ",
      help: "ក្រុងត្រៀមរីកពីជនជាតិដើម ទៅជាភូមិ ក្រុង និងទីក្រុង។ ប្រើប្រាស់គោលដៅគ្រប់គ្រងនៃមណ្ឌរក្នុងមួយនាទី ហើយរក្សាទុកវាសម័យពីរនាទីមក: ពលរដ្ឋបានផល ហើយការដើិប្បាយរាល់មួយ។ មណ្ឌរមិនអាចបាត់បង់ទេ.",
      top: (now: number): string => `${capital(a(rank(now)))}, មណ្ឌរជំហានខ្ពស់: រក្សាទុកវា មុនមួយមួយ`,
      holding: (now: number, left: string): string => `គ្រប់គ្រងបាន: រក្សាទុកវា ${left} នាទីទៀត ហើយ ${rank(now)} ក្លាយជា ${a(rank(now + 1))}`,
      toward: (now: number): string => `${capital(a(rank(now)))} ឥឡូវនេះ: វាធ្វើឲ្យវា ${a(rank(now + 1))}.`,
    },
    approval: {
      title: "កាសែត",
      help: "ផ្ទះរឹងបន្ថែមអ្នកជាបុរសនៅពេលដែលកាសែតយកខ្ពស់ និងបន្ថែមខ្ពស់ប្រហែសនៅពេលដែលកាសែតប៉ុន្តៃ។ នៅ −50 សប្បាហ៍ពីរ ក្រុងបណ្តាលពលរដ្ឋ.",
      heading: "ឥឡូវ → ស្តាប់សម័យ",
    },
    treasury: {
      title: "ទីក្រុង",
      help: "កាក់មួយនាទី។ រាល់កាក់មួយត្រូវបានផ្តល់ពីផ្ទះដែលត្រូវបានពន្លឺ ដោយគ្រប់គ្រងដូចនេះ រីករាល់ដោយផ្ទះ។ ការគ្រប់គ្រងត្រូវបានគណនាដោយផ្ទះ ហើយចៀរក្រុងចៀរក្រុង៖ នៅក្រុងធំ ផ្ទះថ្មីមួយជំនួសបានប្រហែសពីប្រហែសនៅដូចនេះ ដោយផ្ទះជនជាតិឬផ្ទះភូមិដែលរឹងបន្ថែមបុរសបីបុរីសម័យពីរ។ នៅ −3 នាទី ក្រុងបាត់បង់.",
      taxes: "រាល់កាក់",
      supplied: "បើមានផ្ទះនូវបញ្ញា",
      trade: "ទិដ្ឋភាព",
      upkeep: "ការរក់",
      admin: "ការគ្រប់គ្រង",
      net: "មួយនាទី",
      /** The sum of the above, with its sign: "+12 coins". */
      netCoins: (n: number): string => `${signed(n)} កាក់`,
      leftOnTable: (gap: number): string => `${gap} កាក់មួយនាទីនៅលំដាប់លើតារ: ផ្ទះអាងមិនផ្តល់លើឡើយ ផ្ទះស្នាមដែលមានរូបថានបុគ្គលចង់បំផុសពីរ ផ្ទះដាច់បន្តិចមួយត្រជាក់ជ្រាប`,
    },
    taxes: {
      title: "លម្អិតរាល់កាក់",
      help: `Lower taxes raise approval, higher ones lower it, weighed by how many of each tier there are. Above 100% some residents also move away, settlers sooner than citizens, so a higher rate does not always bring in more: under each rate is what the homes would pay at each step once they settle there. Above ${mood.grudge.above}% the town also keeps a grudge that outlasts the rate: cutting taxes at the end does not undo a term of squeezing.`,
      slider: "ទុកដើម្បីកំណត់លម្អិត; ប្លង់ដើម្បី 100% ធម្មតា",
      /** What a rate does to approval (`sway`: 0 at the usual rate), and whether it is high enough to leave a grudge. */
      effect: (sway: number, grudge: boolean): string =>
        `${sway === 0 ? "លម្អិតធម្មតា" : `${signed(sway)} កាសែត`}${grudge ? " · កាសែតចូលរួចរាល់ពេលនេះ ហើយចូលរួចយកចុះហាយយកបានយ៉ាងយក" : ""}`,
      /** Taxes a minute at each step of the rate, and the step that brings in most. */
      outlook: (steps: ReadonlyArray<{ readonly rate: number; readonly taxes: number }>, best: number): string =>
        `រាល់កាក់មួយនាទី ប្រហែសបើនេះត្រូវបានចូល: ${steps.map((o) => `${o.rate}% ${o.taxes}`).join(" · ")} · ចំពោះ ${best}%`,
      outlookTitle: "រាល់ផ្ទះបើនេះកំណត់លម្អិត ហើយផ្ទះបានចូល: មនុស្សបាត់បង់ជាង 100% ហើយកាសែតតាមលម្អិត",
    },
    people: {
      title: "មនុស្ស",
      settlers: "អ្នកចិញ្ចឹម",
      citizens: "ជនជាតិ",
      burghers: "រហូតដល់ ជនជាតិ",
      homes: "ផ្ទះ",
      jobs: "ការងារបានបំពេញ",
      jobsOf: (employed: number, jobs: number): string => `${employed} នៃ ${jobs}`,
      staffed: "មានត្រូវការនៅមានក្រុម",
      /** How many workplaces are short, the first few (`more`: there are others), and where to find them. */
      short: (n: number, places: ReadonlyArray<ShortPlace>, more: boolean): string =>
        `${n} short of workers: ${places.map((w) => `${w.title} ${w.assigned}/${w.needed}${w.nobodyNear ? " (nobody within reach)" : ""}`).join(", ")}${more ? ", …" : ""} · click the jobs counter to visit them`
    },
    needs: {
      title: "homes supplied",
      help: "A hungry home pays no taxes. Settlers need food (fish, smoked fish, or bread) from a market, and a cottage with bread besides pays half again; a visit feeds a home a fish or a loaf for every four residents, so a citizens' home eats twice what a cottage does and a townhouse three times; citizens and burghers need bread, cloth, and faith, and burghers furniture from a carpenter besides. Cloth is only brought to streets with desirability 5 or more, furniture to streets of 12 or more. Fish rots in about three minutes and bread in five; a granary keeps them five times as long.",
      larder: "food in store",
      eaten: "eaten · rotted last minute",
      trouble: "sick homes · on fire"
    },
    crown: {
      title: "ពលរដ្ឋ",
      help: "បង្ហាញអ្វីដែលពលរដ្ឋស្នើ បានផល។ សំណួរដែលភ្លេចគឺជាកាសែត ហើយក្រុងចូលរួចរាល់ពេលណាមួយ និងបណ្តាលពលរដ្ឋបានបដិសេធពលរដ្ឋបានបានពីរនាទីទៀតទៅលើមណ្ឌររបស់ពលរដ្ឋ.",
      tally: "សំណួរដែលបានបំពេញ · ភ្លេច",
      /** An open request: `what` (so many of a good) is set in bold. */
      wants: (what: string, left: string, reward: string): string => `ចង់ ${what} · ${left} នៅលំដាប់ · ${reward}`,
      what: (good: GoodId, amount: number): string => `${amount} ${goods[good].word}`,
      reward: (coins: number): string => `+$ ${coins}`,
      next: (left: string, patience: number): string => `សំណួរបន្តបនាមកនៅ ${left} · ${patience} ភ្លេចបន្តិច នឹងបានលុបមណ្ឌរ`,
    },
    trade: {
      title: "ទិដ្ឋភាព និងជំនាញ",
      help: "អ្នកជំនាញជំនាញមកដល់មួយចំនួនពេលមួយចំនួនវិនាទី។ បង្អាញប្លង់នៃផីម្តងទៀតដើម្បីលក់វាខ្ពស់ដល់ទីនោះ (និយមត្រូវបានកាត់បន្ថែមមួយដង) កាន់តែខ្ពស់លើនេះ កាន់តែច្រើននូវមធ្លាប់រក្សាទុកនៅក្នុងជំហានមួយ; កណ្ដាលមិនលក់ទៅដល់ទេ។ តំលៃចុះចុះដើម្បីលក់ និងឡើងដើម្បីទុកលក់ ដោយលម្បីជាមួយយ៉ាងធ្ងន់ធ្ងរជាមួយផីម្តង; តំលៃគឺមានភាពងាយស្រួលដល់យកលើសព្វវិនាទីម្តងទៀត ដូច្នេះការទុកលក់បន្ថែមទឹកដកចេញពីការខូចខ្វះប៉ុន្តែក្រុងដែលត្រូវបានពន្លឺចូលរួចបន្ត់បន្តិចមើលមធ្លាប់មានរយៈពេលច្រើនជាងនេះ។",
      keep: "រក្សាទុកនៅតាមគុណ",
      keepTitle: "តម្លៃនៃផីម្តងដែលក្រុងរក្សាទុក: វាលក់ត្រឹមត្រូវខ្ពស់លើនេះ ហើយទុកលក់ត្រឹមត្រូវទីនោះ",
      keepNote: "ផីម្តងម្តង: លក់ត្រឹមត្រូវខ្ពស់លើនេះ ទុកលក់ត្រឹមត្រូវទីនោះ",
      deal: (good: GoodId): string => `បង្អាញខាងឆ្វេងដើម្បីលក់ ${goods[good].word}, ខាងស្ដាយដើម្បីទុកវា; ចំនួនចំនួនចំនួន, ច្រើនជាងនេះនឹងមានមធ្លាប់រក្សាទុកនៅក្នុងជំហានមួយ។ ប្លង់ដើម្បីបញ្ឈប់ទិដ្ឋភាពវា។`,
      /** What a good's slider is set to: nothing, or the most it sells or buys a minute. */
      none: "មិនទិដ្ឋភាព",
      sell: (most: number): string => `លក់ ≤${most} កាក់/នាទី`,
      buy: (most: number): string => `ទុកលក់ ≤${most} កាក់/នាទី`,
      /** A good's price in coins, and (when it is not the usual) in percent of the usual: "3.5c (120%)". */
      price: (coins: number, percent: number | null): string => `${coins} កាក់${percent === null ? "" : ` (${percent}%)`}`,
      asks: "អ្វីដែលអ្នកជំនាញស្នើឡើងសម្រាប់មួយ",
      pays: "អ្វីដែលអ្នកជំនាញដាក់បន្តិច",
    },
    chronicle: "ប្រវត្តិសាស្ត្រ",
  },
  build: {
    title: "បង្កើត",
    sub: token.device("ជ្រើសរើសមួយ បន្ទាប់មកបង្ហាញទីនោះ", "ជ្រើសរើសមួយ បន្ទាប់មកចុចក្រុង · Esc ដើម្បីលុប"),
    categories: { storage: "កន្លែងរក្សាទុក", gathering: "ការផ្ទាល់យក", crafts: "កីឡាធីរីក", food: "អាហារ", services: "សេវាកម្ម" } satisfies Record<Category, string>,
    cost: "ថ្លែង",
    does: "ដើរតួ",
    /** What keeps the town from building something yet, in place of what it is for. */
    needsResidents: (n: number): string => `គឺត្រូវមាន ${n} អ្នកជាបុរស`,
    needsCitizens: (n: number): string => `គឺត្រូវមាន ${n} ជនជាតិ`,
    /** What each of a building's chips says on hover. */
    recipe: (r: { readonly input: GoodId | null; readonly inputs: number; readonly output: GoodId; readonly batch: number; readonly seconds: number }): string =>
      `${r.input ? `បកប្រែ ${r.inputs} នៃ ${goods[r.input].word} ជាមួយ ${r.batch} នៃ ${goods[r.output].word}` : `បង្កើត ${r.batch} នៃ ${goods[r.output].word}`} រយៈពេល ${r.seconds} វិនាទី`,
    serves: (range: number): string => `មធ្លាប់របស់វាជាមួយផ្ទះនៅចន្លោះ ${range} រង្កាល់ដំណាក់កាល`,
    holds: (cap: number, keeps: number | null): string => `រក្សាទុកបានលើស ${cap} នៃផីម្តងម្តង${keeps === null ? "" : ` និងរក្សាទុកអាហារ ${keeps} ដងទាបជាងនេះ`}`,
    crew: (workers: number, tier: Tier): string => `${workers} នៃ ${tiers[tier].people} ដើរតួវា, មកពីផ្ទះនៅចន្លោះ ${COMMUTE} រង្កាល់ដំណាក់កាល`,
    appeal: (value: number, reach: number): string => `គួរឲ្យរស់នៅ ${plus(value)} ជុំវិញ, ទៅ ${reach} រង្កាល់ដំណាក់កាល${value < 0 ? ": រក្សាទុកផ្ទះចោល" : ": ផ្ទះនឹងរស់នៅ"}`,
    upkeep: "ការរក់: កាក់មួយនាទីនៅពេលវារហូប (ការចំណាយបន្ថែមបន្ថែមពីរនៃចំនួននៅពេលផ្ទិច)",
    /** A building's whole line on hover: what it is, who works it, how far it reaches, what it does to its street, and what it costs to keep. */
    option: (id: KindId, k: { readonly workers: number; readonly citizens: boolean; readonly range: number | null; readonly appeal: { readonly value: number; readonly reach: number } | null; readonly upkeep: number }): string =>
      `${names.kind.title(id)}: ${built(id).blurb}${k.workers > 0 ? ` · ${k.workers} នៃ ${k.citizens ? "ជនជាតិ" : "អ្នកចិញ្ចឹម"} ដើរតួពីក្នុង ${COMMUTE} រង្កាល់ដំណាក់កាល` : ""}${k.range === null ? "" : ` · មធ្លាប់របស់វា ${k.range} រង្កាល់ដំណាក់កាល`}${k.appeal ? ` · គួរឲ្យរស់នៅ ${plus(k.appeal.value)} ទៅ ${k.appeal.reach} រង្កាល់ដំណាក់កាល` : ""} · ${k.upkeep} កាក់មួយនាទី`,
    parks: {
      title: "ជម្រាប",
      help: `ដាក់ដី បន្ទាប់មកដាក់ផ្ទះផ្ទាល់លើវា។ ដីដែលដាក់ជាមួយគ្នាជាមួយមួយជម្រាប: ចំនួនដែលវារក្សាទុក ក្លាព្យាយាយក្នុងតំបន់ផ្លូវជុំវិញវា (ជនជាតិត្រូវបាន ${home.tiers[2].appeal}, ផ្ទះជនជាតិ ${home.tiers[3].appeal}). មួយផ្ទះផ្ទាល់គឺជាមួយ ${park.cellsPerProp} រង្កាល់ដំណាក់កាល; ជម្រាបមានគ្នា, ចំនួនដែលច្រើនជាងនេះសរសើរជាងនេះ។`,
      ground: "ដី · ថែមបន្ទាត់",
      furnishings: "ផ្ទះផ្ទាល់ · ចុចផ្ទះនៃជម្រាប",
      beauty: "គុណភាពដែលវាបន្ថែមទៅជម្រាប",
      upkeep: "ការរក់ កាក់មួយនាទី",
      /** A park piece's whole line on hover: `name` and `blurb` are its own. */
      piece: (name: string, blurb: string, p: { readonly beauty: number; readonly upkeep: number; readonly ground: boolean }): string =>
        `${name}: ${blurb} · គុណភាព +${p.beauty}${p.ground ? " មួយរង្កាល់ដំណាក់កាល" : ""} · ${p.upkeep} កាក់មួយនាទី`,
    }
  },
  /** The panel of what is picked: a building, a home, a park, or a ruin. */
  selection: {
    park: "ជម្រាប",
    ruin: "បង្អាយ",
    /** Under the heading: who lives in a home of each tier, and what a ruin or a park is for. */
    home: {
      1: "អ្នកចិញ្ចឹមបូរសព្វលម្អិតដែលធ្វើដើរ",
      2: "អ្នកក្រុងរស់នៅទីនេះ ធ្វើការជំនាញ ហើយបង់ពន្ធពីរដង",
      3: "អ្នកមានក្រុងរស់នៅទីនេះ ហើយបង់ពន្ធល្អបំផុត"
    } satisfies Record<Tier, string>,
    aboutRuin: "បោះបង់វាដើម្បីជំរុញផ្ទះ",
    aboutPark: "ផ្ទះនៃដីដែលជាមួយនេះ: បន្ថែមបន្ទាត់ ឬដាក់ផ្ទះផ្ទាល់លើវា ដើម្បីធ្វើឱ្យផ្លូវជុំវិញវាលក់បានល្អជាងនេះ",
    status: "ស្ថានភាព",
    /** How a building is, in a word, when nothing is wrong with it. */
    statuses: {
      building: "building",
      idle: "idle",
      working: "working",
      starved: "starved",
      blocked: "blocked",
      unstaffed: "unstaffed",
      unconnected: "unconnected",
      paused: "paused"
    } satisfies Record<Status, string>,
    causes: { burnt: "ស្លាប់ប៉ូរ", collapsed: "រលាក", derelict: "គ្រឿងបណ្តោះអាសន្ន" } satisfies Record<Extract<Panel, { readonly type: "ruin" }>["cause"], string>,
    /** A park's worth in a word: the desirability it gives, and how far. */
    parkWorth: (value: number, reach: number): string => `${plus(value)} ទៅ ${reach} រង្កាល់ដំណាក់កាល`,
    whatMakesIt: "អ្វីដែលធ្វើឲ្យវា",
    whatIsLeft: "អ្វីដែលនៅលំដាប់",
    pause: "ផ្ទួលការងារ",
    resume: "បន្តការងារ",
    pauseTitle: "ផ្ទះដែលផ្ទិចមានជនជាតិមិនមានជនជាតិទេ ហើយបង្កើតបានបង្កើតបន្ថែមបន្ថែមបន្ថែ",
    closeHome: "បិទផ្ទះ",
    reopenHome: "បើកផ្ទះឡើងវិញ",
    closeTitle: "ផ្ទះដែលបិទនៅលំដាប់មានអាងគ្មានកាក់ និងមិនមានការគ្រប់គ្រងរហូតដល់ផ្ទះឃុំទេ។ បើកវាឡើងវិញ អ្នកចិញ្ចឹមនឹងចូលមកវិញ។",
    remove: "លុប"
  },
  /** What upgrading a building would cost and give: `to` is the level it would stand at. */
  upgrade: {
    title: (id: KindId, to: number): string => `ជំនាញទៅ ${built(id, to).noun.word}`,
    begin: (id: KindId, to: number): string => `ចាប់ផ្តើម ${built(id, to).noun.word}`,
    needed: (why: string): string => `ត្រូវបានទាមទារឥឡូវនេះ: ${why}`,
    notNeeded: "មិនទាមទារទេ: ពុះក្រឡាបង្ហាញពេលណាគឺ",
    pay: "អ្នកបង្កើត",
    get: "អ្នកទទួល",
    now: "ឥឡូវនេ្ត ដើម្បីចាប់ផ្តើម",
    price: (coins: number): string => token.coins(coins),
    short: (coins: number): string => `${token.coins(coins)} short`,
    later: "later, carried in",
    lacks: (lacking: ReadonlyArray<{ readonly good: GoodId; readonly count: number }>): string =>
      `the store lacks ${lacking.map((l) => token.amount(l.good, l.count)).join(", ")}: the works wait for them`,
    fromStore: "from the store: the works go on as they come",
    upkeepAfter: "upkeep after",
    goesOn: "it goes on working while the works go on, and scaffolding rises inside its plot"
  },

  // ── The sheets ──────────────────────────────────────────────────────────

  /** Founding a town: the charter. */
  charter: {
    basedOn: "based on Inkline Town by",
    sub: "Pick the land, then grow the town to its goal before the term runs out.",
    land: {
      title: "land",
      /** What a land of this size asks of a town: each figure is a chip. */
      note: (residents: string, income: string): string => `a town at ${residents}${income}`,
      residents: (n: number): string => `${n} residents`,
      income: (coins: number): string => `+${coins}/min`,
      tip: (residents: number, income: number): string => `The town rank asks ${residents} residents and an income of ${income} coins a minute; a village less, a city more`
    },
    term: {
      title: "term",
      label: (minutes: number): string => `${minutes} min`,
      years: (years: number, minutes: number): string => `${years} years of ${minutes} min`,
      winters: (n: number): string => `${n} winters`,
      tip: (minutes: number, years: number): string => `${minutes} minutes at 1×: ${years} years, a winter at the end of each after the first`
    },
    richness: {
      title: "richness",
      coins: (n: number): string => `${n} coins to start`
    },
    reroll: "↻ other land",
    rerollTitle: (seed: number): string => `Draw other land (this is seed ${seed})`,
    cells: (n: number): string => `${n} cells`,
    trees: (n: number): string => `${n} trees`,
    stone: (n: number): string => `${n} stone`,
    ore: (n: number): string => `${n} ore`,
    start: "ថ្មីបង្កើត",
    resume: "បន្តពីដំណាក់កាលដើម",
    /** The town saved in this browser, by its title, and (when known) how long ago it was saved. */
    resumeTitle: (title: string, saved: string | null): string => `Carry on with the town saved in this browser: ${title}${saved === null ? "" : `, saved ${saved}`}`
  },
  /** The end of the term. */
  reckoning: {
    lost: "the term is lost · see how",
    over: (term: number): string => `term ${term} is over · see how`,
    /** The heading of a term that ran its course: `verdict` is one of `verdict` below. */
    title: (term: number, verdict: string): string => `term ${term} is over: ${verdict}`,
    /** What became of a town whose term ran out. */
    verdict: { unrooted: "the town never took root", flourishing: "flourishing", holding: "holding on", declining: "declining" },
    facts: {
      rank: "rank",
      minutes: "minutes in office",
      residents: "អ្នករស់នៅ",
      citizens: "citizens · burghers",
      coins: "កាក់",
      approval: "ការយល់ព្រម",
      crown: "crown met · missed",
      score: "score"
    },
    legend: "— residents (dashed: the next rank) · coins · - - approval · shaded: winters",
    next: "កន្លែងបន្តបនា",
    nextTitle: (minutes: number): string => `Stand for another ${minutes} minutes: the same town, new winters, and the crown's requests start small again`,
    retire: "Retire: found a new town",
    found: "បង្កើតក្រុងថ្មី",
    look: "មើលក្រុង",
    share: "ចែកជានិមិត្តក្រុង",
    shareTitle: "រូបភាពក្រុង និងសេចក្តីសម្រេចរបស់វា ឬតំណដែលនរណាក៏អាចបើកបាន"
  },
  /** The picture a town is shared as, and the lines a link to it previews with. */
  card: {
    /** How a lost term ended (`ended`: the view's word for it), as a headline. */
    lost: (ended: string): string => capital(ended),
    over: (now: number, term: number, verdict: string): string => `${a(rank(now))}: អាណត្តិ ${term} បានបញ្ចប់, ${verdict}`,
    playing: (now: number, year: number, term: number): string => `${a(rank(now))} · ឆ្នាំ ${year} · អាណត្តិ ${term}`,
    land: (size: SizeId, land: LandId, minutes: number): string => `${sizes[size]}, ដី${lands[land].name} · អាណត្តិ ${minutes} នាទី`,
    residents: "អ្នករស់នៅ",
    citizens: "ពលរដ្ឋ",
    coins: "កាក់",
    approval: "ការយល់ព្រម"
  },
  share: {
    title: "share the town",
    sub: "Post the picture anywhere, or make a link: whoever opens it sees this town running, from where you look at it now, and can play on from here.",
    /** The picture's button: a phone hands it to its share sheet, a computer saves it. */
    sharePicture: "ចែកជារូបថត",
    savePicture: "រក្សាទុករូបថត",
    makeLink: "បង្កើតតំណដាន",
    making: "Making a link…",
    again: "ព្យាយាមតំណដានទៀត",
    shareLink: "ចែកជាតំណដាន",
    copyLink: "ចម្លងតំណដាន",
    open: "បើក",
    noPicture: "រូបថតមិនអាចបង្កើតបាន",
    /** What handing the picture or the link to the device came to. */
    offered: {
      shared: () => "បានចែកជា",
      notShared: () => "មិនបានចែកជា",
      saved: (o) => `Saved the picture as ${o.name}`,
      copied: () => "តំណដានបានចម្លង",
      link: (o) => o.url
    } satisfies Wording<Offered>,
    /** Why a town could not be shared, or a shared one opened. What the server itself says (`error`) is in its own words. */
    failed: {
      unreachable: (f): string => (f.sending ? "មិនអាចទៅដល់ប្រព័ន្ធផ្តល់ដឹកជញ្ជូនដើម្បីចែកជាក្រុង" : "មិនអាចទៅដល់ក្រុងនោះ"),
      notFound: () => "No town is shared under that link (shares are kept for six months)",
      refused: (f) => `${f.sending ? "មិនអាចចែកជាក្រុង" : "មិនអាចបើកក្រុងនោះ"}: ${f.error ?? `ប្រព័ន្ធឆ្ញៈដឹកជញ្ជូនដឹកជញ្ជូនដែលឆ្ញៅដឹកជញ្ជូនបាន ${f.status}`}`,
      unpacked: () => "មិនអាចបង្រួបបង្រួមក្រុងបាន"
    } satisfies Wording<ShareFailure>,
    notShared: "មិនអាចចែកជាក្រុង",
    notOpened: "មិនអាចបើកក្រុងនោះ"
  },
  /** Visiting a shared town. */
  visit: {
    shared: "a shared town",
    play: "ងាយសាយពីទីនេះ",
    playTitle: "Make this town yours: build, govern, and it autosaves in this browser",
    yours: "The town is yours: it autosaves as you play",
    own: "ស្វែងរកក្រុងរបស់អ្នក"
  },
  /** Saving and loading. */
  save: {
    notReady: "មិនអាចដឹកជញ្ជូនបាន",
    saved: "បានរក្សាទុក",
    /** A save's title, as it is listed: "medium, fair land · year 2 · 23 min in". */
    title: (c: { readonly size: SizeId; readonly land: LandId; readonly year: number; readonly minutes: number }): string =>
      `${sizes[c.size]}, ${lands[c.land].name} land · year ${c.year} · ${c.minutes} min in`,
    untitled: "a town",
    /** A save from before saves had titles. */
    earlier: "an earlier save",
    loaded: (title: string): string => `Loaded ${title}`,
    loadedAuto: (title: string): string => `Loaded the autosave: ${title}`,
    /** What went wrong with a save. */
    trouble: {
      nothingSaved: (e): string => (e.auto ? "មិនអាចរក្សាទុកដំណាក់កាលទេ" : "មិនអាចរក្សាទុកទេ"),
      unreadable: () => "មិនអាចឃីតាការរក្សាទុក",
      wrongVersion: (e): string => (e.older ? "ការរក្សាទុកនោះមកពីកំពុងកំពុងបើក" : "ការរក្សាទុកនោះមកពីកំពុងកំពុងបើក"),
      rejected: (e) => `The save does not fit this game: ${e.reason}`,
      storageFailed: (e) => `Could not save: ${e.reason}`,
      unsaveable: (e) => `Could not save the town: ${e.reason}`
    } satisfies Wording<Trouble>
  },
  /** On the card shown while the town is drawn for the first time (the page's own HTML says it in English until the language is known). */
  loading: "drawing the town…",
  /** The town could not start, or stopped: said in place of the page. */
  fatal: {
    start: (why: string): string => `The town could not start: ${why}`,
    frame: (delta: number): string => `Invalid frame delta: ${delta}`,
    stopped: "The town stopped after a system failure.",
    loop: (field: string): string => `Invalid fixed-loop option: ${field}`
  }
}
