import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import EVENT from './event.config.js'
import { startFakeRedis } from './scripts/fake-redis.js'

// index.html의 %TITLE% 등을 설정 값으로 채운다. og 주소가 비어 있으면 Vercel 프로덕션 주소를 쓴다
function siteMeta(): Plugin {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = EVENT.og.url || (host ? `https://${host}/` : '/')
  return {
    name: 'site-meta',
    transformIndexHtml: html => html.replaceAll('%TITLE%', EVENT.title).replaceAll('%OG_DESC%', EVENT.og.desc).replaceAll('%OG_URL%', url),
  }
}

// 개발 서버에서 /api/board 를 Vercel Function과 같은 코드로 처리한다. Redis 주소가 없으면 메모리 Redis를 띄운다
function devApi(): Plugin {
  return {
    name: 'dev-api',
    apply: 'serve',
    async configureServer(server) {
      if (!process.env.KV_REST_API_URL && !process.env.UPSTASH_REDIS_REST_URL) {
        process.env.KV_REST_API_URL = await startFakeRedis()
        process.env.KV_REST_API_TOKEN = 'dev'
        server.config.logger.info('  dev-api: 메모리 Redis 사용 중 (재시작하면 비워짐)')
      }
      server.middlewares.use('/api/board', async (req, res) => {
        const api = await server.ssrLoadModule('/api/board.js')
        const handler = api[req.method ?? '']
        if (!handler) { res.statusCode = 405; return res.end() }
        let body = ''
        for await (const c of req) body += c
        const r: Response = await handler(new Request('http://localhost/api/board', {
          method: req.method, headers: { 'x-real-ip': req.socket.remoteAddress ?? '' }, body: req.method === 'POST' ? body : undefined,
        }))
        res.statusCode = r.status
        res.setHeader('content-type', 'application/json')
        res.end(await r.text())
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))   // vercel env pull 로 받은 .env.local 의 Redis 주소도 API가 읽게
  return {
    plugins: [react(), tailwindcss(), siteMeta(), devApi()],
    resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  }
})
