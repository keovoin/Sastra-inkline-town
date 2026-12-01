/**
 * The Cloudflare Worker in front of the game. Only shared towns reach it
 * (`/t/*` and `/api/*`, see `deploy/alchemy.run.ts`); every other request is
 * a static file Cloudflare serves without running it.
 *
 * Sharing needs an R2 bucket, and R2 needs a payment method on the account.
 * Until the site has one, the bucket is absent and the share routes say so
 * in the page's own words rather than failing obscurely; the game itself,
 * which saves in the browser, plays the same.
 */
import { handle, type Bucket, type Limiter } from "./handler.ts"

interface WorkerEnv {
  /** Shared towns' files. Absent while the site has no R2 bucket. */
  readonly SHARES?: Bucket
  readonly SHARE_BURST?: Limiter
  readonly ASSETS: { fetch(request: Request): Promise<Response> }
}

/** What a share route answers while the site has no bucket: the page shows `error`. */
const noShares = () =>
  new Response(JSON.stringify({ error: "Town sharing is not set up on this site yet" }), {
    status: 503,
    headers: { "content-type": "application/json" }
  })

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const shares = env.SHARES
    if (shares === undefined) {
      const path = new URL(request.url).pathname
      // A shared link has nowhere to lead without the bucket; the share API says why.
      return path.startsWith("/api/") ? noShares() : env.ASSETS.fetch(request)
    }
    const response = await handle(request, {
      bucket: shares,
      assets: env.ASSETS,
      ...(env.SHARE_BURST === undefined ? {} : { burst: env.SHARE_BURST })
    })
    return response ?? env.ASSETS.fetch(request)
  }
}
