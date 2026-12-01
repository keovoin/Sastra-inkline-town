/**
 * Khmer grammar: what a noun needs to be used in a sentence, and the little
 * a sentence needs of it. Khmer has no articles, no plural marking, no
 * gender, and no verb inflection: a noun is one word however many there
 * are, and a count is the number before it ("3 ផ្ទះ", "12 នាក់"). A
 * classifier is said where it reads better than the bare word ("ដើម" for
 * trees, "ក្រឡា" for cells); a `Noun` carries one when it has it.
 *
 * Khmer sets no space inside a phrase: words run together and a space
 * separates phrases, so a count keeps one space between the number and what
 * it counts, and none before a token or a unit.
 *
 * The `Intl` formatters are made once, here: making one is the slow part,
 * and messages are worded every frame.
 */
const conjunction = new Intl.ListFormat("km", { type: "conjunction" })
const disjunction = new Intl.ListFormat("km", { type: "disjunction" })
/** Latin digits, as the town's own numbers and its HUD read them. */
const grouped = new Intl.NumberFormat("km-KH-u-nu-latn")

/** A noun as Khmer counts it: the word, and the classifier a number of it may take ("" when it is counted bare). */
export interface Noun {
  readonly word: string
  readonly measure: string
}
/** A noun and its classifier: `noun("ផ្ទះ", "ខ្នង")`, `noun("ឈើ")`. */
export const noun = (word: string, measure = ""): Noun => ({ word, measure })

/** A number with its classifier and the word: "3 ខ្នងផ្ទះ", "12 នាក់", "20 ឈើ". */
export const count = (n: number, word: Noun): string => (word.measure === "" ? `${n} ${word.word}` : `${n} ${word.measure}${word.word}`)
/** A number with its classifier alone, where the word is already said: "3 ខ្នង", "12 នាក់". */
export const counted = (n: number, word: Noun): string => (word.measure === "" ? `${n} ${word.word}` : `${n} ${word.measure}`)

/** "ឧទ្យាន វិហារ និងផ្លូវក្រាលថ្ម": a list as Khmer sets it. */
export const and = (words: ReadonlyArray<string>): string => conjunction.format(words)
/** "ឧទ្យាន វិហារ ឬផ្លូវក្រាលថ្ម". */
export const or = (words: ReadonlyArray<string>): string => disjunction.format(words)
/** Khmer has no articles: a word stands as it is ("ផ្ទះ", not "a house"). */
export const a = (word: string): string => word
/** Khmer sets no capitals: a heading is the same word as a sentence's. */
export const capital = (text: string): string => text

/** A large number as Khmer groups it: "12,500". */
export const grouping = (n: number): string => grouped.format(n)
/** A number with its sign, the minus a true minus: "+3", "−2", "0". */
export const signed = (n: number): string => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}`
