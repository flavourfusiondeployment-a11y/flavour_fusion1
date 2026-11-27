import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv, type Plugin } from 'vite'

/**
 * Serves the Vercel-style functions in /api during `npm run dev`, so the whole order flow works
 * locally without the Vercel CLI. Each file exports GET/POST handlers that take a web Request
 * and return a Response, exactly as they run on Vercel. Dev only; never part of the build.
 */
export function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    configureServer(server) {
      // Server-side secrets (no VITE_ prefix) from .env / .env.local.
      for (const [key, value] of Object.entries(loadEnv(server.config.mode, process.cwd(), ''))) {
        process.env[key] ??= value
      }

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
        const match = /^\/api\/([a-z0-9-]+)\/?$/.exec(url.pathname)
        if (!match) return next()

        const file = resolve(process.cwd(), 'api', `${match[1]}.ts`)
        const send = (status: number, body: string) => {
          res.statusCode = status
          res.setHeader('content-type', 'application/json')
          res.end(body)
        }
        if (!existsSync(file)) return send(404, '{"error":"not_found"}')

        try {
          const mod = await server.ssrLoadModule(`/api/${match[1]}.ts`)
          const handler = mod[req.method ?? 'GET']
          if (typeof handler !== 'function') return send(405, '{"error":"method_not_allowed"}')

          const chunks: Buffer[] = []
          for await (const chunk of req) chunks.push(chunk as Buffer)
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const headers = new Headers()
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v)

          const response: Response = await handler(
            new Request(url, { method: req.method, headers, body: hasBody ? Buffer.concat(chunks) : undefined }),
          )
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (error) {
          console.error('[dev-api]', error)
          send(500, '{"error":"server_error"}')
        }
      })
    },
  }
}
