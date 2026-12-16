import type { ReactNode } from 'react'

export function Panel({ id, title, chip, children }: { id: string; title: string; chip: string; children: ReactNode }) {
  return (
    <section className="blk" id={'b-' + id}>
      <div className="top"><span className="rb">{title}</span><span className="chipr">{chip}</span></div>
      <div className="in">{children}</div>
    </section>
  )
}

// 당첨 순간 쏟아지는 동전: [가로 위치 %, 지연 s, 회전 deg]
const COINS = Array.from({ length: 22 }, (_, i) => [(i * 37) % 100, (i % 7) * 0.07, (i * 53) % 360])
export const CoinRain = () => <div className="coins">{COINS.map(([x, d, r], i) => <b key={i} style={{ left: `${x}%`, animationDelay: `${d}s`, ['--r' as string]: `${r}deg` }} />)}</div>
