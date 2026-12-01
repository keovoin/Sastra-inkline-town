/**
 * Khmer for what the player can pick (`view/tools.ts`): what each tool,
 * panel, and map view is called, what its chip says on hover, and what the
 * tool bar says of each tool. A label sits on a tool-bar button, a phone's
 * among them, so each is kept to one short word.
 */
import { home, PAVE_COST, PAVED_PACE, ROAD_COST } from "../../game/content/index.ts"
import type { CommandId, MapViewId, ToolbarId } from "../../view/tools.ts"
import * as token from "../token.ts"
import { cost } from "./said.ts"

/** A command: its label on a button or a chip, and what it does, in a line. */
export const commands = {
  select: { label: "ជ្រើស", title: "ជ្រើស៖ ជ្រើសអគារ ឬផ្ទះ ដើម្បីមើលមុខងាររបស់វា" },
  road: { label: "ផ្លូវ", title: "ផ្លូវ៖ អូសដើម្បីដាក់ផ្លូវមួយ" },
  pave: { label: "ក្រាលថ្ម", title: "ក្រាលថ្ម៖ អូសតាមផ្លូវដើម្បីក្រាលថ្ម" },
  homes: { label: "ផ្ទះ", title: "ផ្ទះ៖ អូសតាមផ្លូវដើម្បីដាក់ផ្ទះមួយជួរ" },
  build: { label: "សង់", title: "បើកម៉ឺនុយសាងសង់" },
  bulldoze: { label: "រុះរើ", title: "រុះរើ៖ ដកអ្វីដែលនៅលើក្រឡាចេញ" },
  town: { label: "ក្រុង", title: "បើកផ្ទាំងក្រុង៖ គោលដៅ ពន្ធ និងពាណិជ្ជកម្ម" },
  speed: { label: "លឿន", title: "បង្កើនល្បឿនពេលវេលា៖ 1×, 2×, 4×" },
  pause: { label: "ផ្អាក", title: "ផ្អាកក្រុង ឬដំណើរការវាឡើងវិញ" }
} satisfies Record<CommandId, { readonly label: string; readonly title: string }>

/** What the tool bar says of each tool on hover. */
export const toolbar = {
  select: "ចុចអគារ ឬផ្ទះ ដើម្បីមើលមុខងាររបស់វា · អូសដើម្បីរំកិល · រមូរដើម្បីពង្រីក",
  road: `អូសដើម្បីដាក់ផ្លូវ · ${token.coins(ROAD_COST)} ក្នុងមួយក្រឡា`,
  pave: `អូសតាមផ្លូវដើម្បីក្រាលថ្ម៖ អ្នកដឹកជញ្ជូន និងអ្នកដើរធ្វើដំណើរលឿនជាង ${PAVED_PACE}× ហើយផ្ទះក្បែរនោះពេញចិត្តវា · ${token.coins(PAVE_COST.coins)} និង ${token.amount("stone", PAVE_COST.stone)} ក្នុងមួយក្រឡា`,
  homes: `អូសដើម្បីដាក់ផ្ទះមួយជួរតាមផ្លូវ · ${cost(home.cost)} ក្នុងមួយផ្ទះ`,
  build: "ជ្រើសអគារ រួចចុចដើម្បីដាក់វា · Esc ដើម្បីឈប់",
  bulldoze: "ចុចអគារ ផ្ទះ ផ្លូវ ដើមឈើ ឬចម្ការ ដើម្បីរុះរើវា"
} satisfies Record<ToolbarId, string>

/** A map view: what it is called in the list, on a chip ("ផែនទីភ្លើង"), and what it colours the map by. */
export const mapViews = {
  appeal: { label: "ភាពទាក់ទាញ", chip: "ផែនទីភាពទាក់ទាញ", title: "ដាក់ពណ៌ផែនទីតាមភាពទាក់ទាញ" },
  workers: { label: "កម្មករ", chip: "ផែនទីកម្មករ", title: "ដាក់ពណ៌ផែនទីតាមកម្មករ" },
  fire: { label: "ភ្លើង", chip: "ផែនទីភ្លើង", title: "ដាក់ពណ៌ផែនទីតាមហានិភ័យភ្លើង" },
  health: { label: "សុខភាព", chip: "ផែនទីសុខភាព", title: "ដាក់ពណ៌ផែនទីតាមហានិភ័យសុខភាព" },
  order: { label: "សណ្តាប់ធ្នាប់", chip: "ផែនទីសណ្តាប់ធ្នាប់", title: "ដាក់ពណ៌ផែនទីតាមហានិភ័យនៃការលួច" },
  condition: { label: "ស្ថានភាពអគារ", chip: "ផែនទីស្ថានភាពអគារ", title: "ដាក់ពណ៌ផែនទីតាមស្ថានភាពអគារ" }
} satisfies Record<MapViewId, { readonly label: string; readonly chip: string; readonly title: string }>
