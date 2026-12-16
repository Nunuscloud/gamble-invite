// 로컬 개발용: Upstash REST /pipeline 을 흉내 내는 메모리 Redis. api/board.js가 쓰는 명령만 안다. 재시작하면 비워진다
import http from 'node:http'

export function startFakeRedis() {
  const db = Object.create(null)
  const run = ([cmd, k, ...a]) => {
    if (cmd === 'INCR') return (db[k] = (+db[k] || 0) + 1)
    if (cmd === 'EXPIRE') return 1
    if (cmd === 'SETNX') return k in db ? 0 : ((db[k] = a[0]), 1)
    if (cmd === 'SET') return a.includes('NX') && k in db ? null : ((db[k] = a[0]), 'OK')   // PX(만료)는 무시
    if (cmd === 'GET') return db[k] ?? null
    if (cmd === 'DEL') return k in db ? (delete db[k], 1) : 0
    const L = (db[k] ??= cmd.startsWith('H') ? Object.create(null) : [])
    const idx = i => (i < 0 ? L.length + i : i)
    const range = (s, e) => L.slice(Math.max(0, idx(+s)), idx(+e) + 1)
    switch (cmd) {
      case 'LRANGE': return range(a[0], a[1])
      case 'RPUSH': L.push(...a); return L.length
      case 'LPUSH': L.unshift(...a.reverse()); return L.length
      case 'LTRIM': db[k] = range(a[0], a[1]); return 'OK'
      case 'LREM': { const n = L.filter(x => x === a[1]).length; db[k] = L.filter(x => x !== a[1]); return n }
      case 'HGETALL': return Object.entries(L).flat().map(String)
      case 'HGET': return a[0] in L ? L[a[0]] : null
      case 'HEXISTS': return a[0] in L ? 1 : 0
      case 'HSET': L[a[0]] = a[1]; return 1
      case 'HSETNX': return a[0] in L ? 0 : ((L[a[0]] = a[1]), 1)
      case 'HINCRBY': return (L[a[0]] = (+L[a[0]] || 0) + +a[1])
      case 'HDEL': a.forEach(f => delete L[f]); return a.length
      default: throw new Error(`fake-redis: ${cmd} 미지원`)
    }
  }
  const server = http.createServer(async (req, res) => {
    let body = ''
    for await (const c of req) body += c
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify(JSON.parse(body).map(c => ({ result: run(c) }))))
  })
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`)))
}
