/**
 * The maker's credit: "Sastra Town", a link to the game's own site, and
 * "made with ritmo", a link to the GitHub repository of the ECS runtime the
 * town is built on. Two places carry it, both out of the way of play:
 *
 * - `corner`: a small, pale note just above the system bar in the bottom
 *   right, quieter than the town's own cards. It rides with the bar, never
 *   asks for anything, and steps aside while the panel is open and on a phone.
 * - `line`: a footer along the bottom of the charter and the reckoning, the two
 *   moments the town is waiting anyway.
 *
 * Every link is a real `<a>` that opens a new tab, so the town is never left.
 * While that tab is in front the town's frames stop (the loop clamps a frame to
 * a quarter of a second), so the term does not run on while the mayor is away.
 */
import type { Catalog } from "../../../i18n/index.ts"

/** The game's own home: where it is played, and where it is made. */
export const sastraSite = "https://sastra.tech"
/** The ECS runtime the simulation runs on: its GitHub repository. */
export const ritmoSite = "https://github.com/typeonce-dev/ritmo"

/** The filled runs of one row of pixel art, as path commands at (`x`, `y`). */
const rowPath = (row: string, x: number, y: number): string => {
  let path = ""
  for (let from = 0; from < row.length; from++) {
    if (row[from] !== "#") continue
    let to = from
    while (row[to + 1] === "#") to++
    path += `M${x + from} ${y}h${to - from + 1}v1h${-(to - from + 1)}z`
    from = to
  }
  return path
}
const art = (rows: ReadonlyArray<string>, x: number, y: number): string => rows.map((row, i) => rowPath(row, x, y + i)).join("")

/** An arrow pointing up and out, in pixels. */
const ARROW = ["..#####", "..#####", "....###", "...####", "..##.##", ".##....", "##....."]
const arrowPath = art(ARROW, 0, 0)

const svg = (path: string, width: number, height: number, size: number, className: string): SVGSVGElement => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  node.setAttribute("viewBox", `0 0 ${width} ${height}`)
  node.setAttribute("width", String((size * width) / height))
  node.setAttribute("height", String(size))
  node.setAttribute("shape-rendering", "crispEdges")
  node.setAttribute("aria-hidden", "true")
  node.classList.add(className)
  const fill = document.createElementNS("http://www.w3.org/2000/svg", "path")
  fill.setAttribute("d", path)
  fill.setAttribute("fill", "currentColor")
  node.append(fill)
  return node
}

const link = (t: Catalog, href: string, label: string, ...content: Array<Node>): HTMLAnchorElement => {
  const a = document.createElement("a")
  a.href = href
  a.target = "_blank"
  a.rel = "noopener"
  a.setAttribute("aria-label", t.page.credit.newTab(label))
  a.append(...content)
  // The keys belong to the town again as soon as the link has been used.
  a.addEventListener("click", () => a.blur())
  return a
}

const text = (className: string, value: string): HTMLSpanElement => {
  const span = document.createElement("span")
  span.className = className
  span.textContent = value
  return span
}

/** The two links. The names (Sastra Town, ritmo) are names: only what is said around them is the language's. */
const links = (t: Catalog): Array<Node> => [
  link(t, sastraSite, t.page.credit.sastra, text("name", "Sastra Town")),
  text("dot", "·"),
  link(t, ritmoSite, t.page.credit.ritmo, text("what", t.page.credit.madeWith), text("name", "ritmo"), svg(arrowPath, ARROW.length, ARROW.length, 7, "arrow"))
]

/** The note in the bottom-right corner. */
export const createCreditCorner = (t: Catalog): HTMLElement => {
  const note = document.createElement("nav")
  note.className = "credit corner"
  note.setAttribute("aria-label", t.page.credit.madeBy)
  note.append(...links(t))
  return note
}

/** The footer of a dialog: the credit at its end, and (`lead`) something of the page's own at its start, across from it. */
export const createCreditLine = (t: Catalog, lead?: HTMLElement): HTMLElement => {
  const line = document.createElement("footer")
  line.className = "credit line"
  if (lead) {
    lead.classList.add("lead")
    line.append(lead)
  }
  line.append(...links(t))
  return line
}
