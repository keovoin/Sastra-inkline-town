/**
 * The project lint rules (`tools/lint/plugin.mjs`) on a fixture of known
 * violations: each is reported, and ordinary casts are let through.
 */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import path from "node:path"
import { test } from "node:test"

/**
 * Runs the repo's own oxlint through the running Node, instead of `npx`:
 * `npx` is `npx.cmd` on Windows, which cannot be spawned without a shell, so
 * `execFileSync("npx", …)` there fails with ENOENT and the fixtures read as
 * clean. Paths are matched with either separator for the same reason.
 */
const lintFixtures = (): Array<string> => {
  let output = ""
  try {
    output = execFileSync(
      process.execPath,
      [path.join("node_modules", "oxlint", "dist", "cli.js"), "--format", "unix", "tools/lint/fixtures"],
      { encoding: "utf8" },
    )
  } catch (error) {
    output = error instanceof Error && "stdout" in error && typeof error.stdout === "string" ? error.stdout : ""
  }
  return output.split("\n").flatMap((line) => {
    const match = /(?:^|[\\/])fixtures[\\/]([^:\\/]+):(\d+):\d+: .*town\(([a-z-]+)\)/.exec(line)
    return match === null ? [] : [`${match[1]}:${match[2]} ${match[3]}`]
  })
}

test("no-cast-escape reports as never and as unknown as, and nothing else", () => {
  assert.deepEqual(lintFixtures(), ["casts.ts:3 no-cast-escape", "casts.ts:4 no-cast-escape"])
})
