/**
 * Khmer (ខ្មែរ). The same catalog as English, part for part (`satisfies
 * Catalog` holds it to every message, and to reading each one's numbers as
 * English does), with a grammar of its own: no articles, no plurals, no
 * gender, and no capitals to set a heading apart. Most nouns take no
 * classifier; those that read better with one carry it (`grammar.ts`), and
 * names (Sastra Town, Sandro Maglione, ritmo, the goods) stay as they are.
 */
import type { Catalog } from "../en/index.ts"
import { and, grouping, or, signed } from "./grammar.ts"
import { guide } from "./guide.ts"
import { names } from "./nouns.ts"
import { page } from "./page.ts"
import { amount, chronicle, cost, ended, lock, needsRank, notice, salvage } from "./said.ts"
import { commands, mapViews, toolbar } from "./tools.ts"
import { view } from "./view.ts"

export const km = {
  locale: "km",
  format: { signed, grouping, and, or },
  ...names,
  cost,
  salvage,
  amount,
  chronicle,
  ended,
  notice,
  lock,
  needsRank,
  commands,
  toolbar,
  mapViews,
  guide,
  view,
  page
} satisfies Catalog
