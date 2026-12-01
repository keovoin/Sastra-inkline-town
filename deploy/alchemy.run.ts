import { fileURLToPath } from "node:url"

import * as Cloudflare from "@alchemy.run/cloudflare"
import * as Alchemy from "alchemy"
import { Stage } from "alchemy/Stage"
import * as Effect from "effect/Effect"

// Keep deployment dependencies separate from the browser game.
const rootDir = fileURLToPath(new URL("..", import.meta.url))

// Only production claims the custom domain; previews stay on workers.dev.
// The domain is the owner's own, in the sastra.tech Cloudflare zone, and is set here.
const productionDomain = "ink.sastra.tech"

/** Shared towns are kept this long, so the bucket stays within the free 10 GB. */
const SHARE_DAYS = 180

export default Alchemy.Stack(
  "sastra-town",
  {
    providers: Cloudflare.providers(),
    // Share deployment state across checkouts through the Cloudflare account.
    state: Cloudflare.state()
  },
  Effect.gen(function* () {
    const stage = yield* Stage
    // R2 needs a payment method on the account. Until the site has one, `SHARES_OFF=1`
    // deploys the same game without the bucket, and the share routes say so.
    const sharesOff = process.env.SHARES_OFF === "1"
    // Shared towns: each a gzipped save and its picture (see src/server/handler.ts).
    const shares = sharesOff
      ? undefined
      : yield* Cloudflare.R2.Bucket("Shares", {
          lifecycleRules: [
            {
              id: "forget-old-shares",
              prefix: "towns/",
              deleteObjectsTransition: { condition: { type: "Age", maxAge: 60 * 60 * 24 * SHARE_DAYS } }
            },
            {
              // Each visitor's count of shares today (see DAILY_SHARES in src/server/handler.ts).
              id: "forget-daily-limits",
              prefix: "limits/",
              deleteObjectsTransition: { condition: { type: "Age", maxAge: 60 * 60 * 24 } }
            }
          ]
        })
    // A few shares a minute from one visitor: a Worker binding, with nothing behind it to create or pay for.
    const burst = Cloudflare.RateLimit("SHARE_BURST", { namespaceId: 1001, simple: { limit: 3, period: 60 } })
    const game = yield* Cloudflare.Website.Vite("Game", {
      rootDir,
      // The Worker answers only shared towns; every other path is a static file, served without it.
      main: "src/server/worker.ts",
      env: shares === undefined ? {} : { SHARES: shares, SHARE_BURST: burst },
      assets: { runWorkerFirst: ["/t/*", "/api/*"] },
      ...(stage === "prod" ? { domain: productionDomain } : {})
    })
    return { url: game.url }
  })
)
