import { useRef, useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EVENT } from '@/event'
import { sfx } from '@/lib/sfx'
import rimImg from '@/assets/rim.webp'
import hubImg from '@/assets/hub.webp'
import pinImg from '@/assets/pointer.webp'
import { goTo, leader, ranked } from '@/lib/board'
import { CoinRain } from './Panel'
import type { Ctx } from './types'

// 테두리 그림에 박힌 전구 각도(12시=0°, 그림에서 측정). 이 위치에 깜빡이는 빛을 얹는다
const BULBS = [1, 17.5, 35, 52, 68, 86.5, 103, 119.5, 135, 152, 170.5, 190, 208, 224, 240, 255, 274, 290, 306, 326, 342.5]
const COLORS = ['#e8102e', '#1d3fd0', '#0a8a2a', '#c99a00', '#7a00c8', '#ff7a00']
const T = EVENT.t

export function Roulette({ B, api, nick, pausedRef, flash }: Ctx) {
  const [rot, setRot] = useState(0), [spinning, setSpinning] = useState(false), [res, setRes] = useState<string | null>(null), [again, setAgain] = useState(false)
  const [place, setPlace] = useState('')
  const wheel = useRef<HTMLDivElement>(null)
  const until = new Date(EVENT.voteUntil), closed = Date.now() > +until
  const P = B.places, SEG = 360 / Math.max(P.length, 1)
  const voters = B.voters || {}, voted = voters[nick], yet = EVENT.people.filter(n => !voters[n])
  const [frozen, setFrozen] = useState<string[]>(P)   // 도는 동안엔 칸 구성이 바뀌지 않게
  const shown = spinning ? frozen : P

  const spin = () => {
    const r = rot + 360 * 6 + Math.floor(Math.random() * 360), list = P
    setFrozen(list); setSpinning(true); pausedRef.current = true; setRes(T.spinning); setRot(r)
    let peg = -1   // 15도마다 바늘이 핀을 넘는 소리
    const tickLoop = () => {
      if (!pausedRef.current) return
      const m = getComputedStyle(wheel.current!).transform
      if (m !== 'none') { const [a, b] = m.slice(7, -1).split(',').map(Number), n = Math.floor(((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 / 15); if (n !== peg) { if (peg !== -1) sfx.tick(); peg = n } }
      requestAnimationFrame(tickLoop)
    }
    requestAnimationFrame(tickLoop)
    setTimeout(async () => {
      const pick = list[Math.floor(((360 - (r % 360)) % 360) / (360 / list.length))]   // 12시 바늘 아래 칸
      setRes(pick); flash(); sfx.jackpot(); navigator.vibrate?.([60, 30, 60, 30, 120])
      setSpinning(false); pausedRef.current = false; setAgain(true)
      if (!nick) toast(T.spinNoNick)
      else if (!voters[nick] && (await api({ type: 'vote', name: pick }))) toast(T.spinVoted)
    }, 4300)
  }
  const add = async (ev: FormEvent) => {
    ev.preventDefault()
    if (await api({ type: 'place', name: place })) { sfx.coin(); setPlace('') }
  }
  const remove = (p: string) => !nick ? goTo('who') : confirm(`${p} 뺄까?`) && api({ type: 'unplace', name: p }).then(ok => ok && toast('뺐어'))

  return (
    <>
      <div className={'wrap' + (spinning ? ' spinning' : '')}>
        <div className="halo" />
        <div ref={wheel} className="wheel" style={{ transform: `rotate(${rot}deg)`, background: shown.length ? `conic-gradient(${shown.map((_, i) => `${COLORS[i % COLORS.length]} ${i * SEG}deg ${(i + 1) * SEG - 1.2}deg, #ffd34d ${(i + 1) * SEG - 1.2}deg ${(i + 1) * SEG}deg`).join(',')})` : 'radial-gradient(circle, #3a0060, #12001f)' }}>
          {shown.map((p, i) => <span key={p} style={{ transform: `rotate(${i * SEG + SEG / 2}deg)` }}><i>{p.length > 7 ? p.slice(0, 7) + '…' : p}</i></span>)}
        </div>
        <div className="gloss" />
        <img className="rim" src={rimImg} alt="" />
        <div className="rbulbs">{BULBS.map((a, i) => <i key={a} style={{ transform: `rotate(${a}deg) translateY(var(--br))`, animationDelay: `${(i / BULBS.length) * -1.2}s` }} />)}</div>
        <img className="pin" src={pinImg} alt="" />
        <div className="hub" style={{ backgroundImage: `url(${hubImg})` }}><i className="wm">nunuisbest</i></div>
        {res && res !== T.spinning && <CoinRain key={res + rot} />}
      </div>
      <Button variant="gold" size="xl" className="mt-7 w-full" disabled={spinning || P.length < 2 || closed} onClick={spin}>{again ? '한번 더 ▶︎' : '돌리기 ▶︎'}</Button>
      <div className="res mt-2">
        {res && (res === T.spinning ? res : <motion.span key={res + rot} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }} className="inline-block">당첨 <span className="y">{res}</span></motion.span>)}
      </div>
      <form className="mt-2.5 flex gap-1" onSubmit={add}>
        <Input className="field flex-1" aria-label="장소 후보" maxLength={20} placeholder={T.placePh} required value={place} onChange={e => setPlace(e.target.value)} />
        <Button type="submit" variant="gold" size="field">후보 등록</Button>
      </form>
      <p className="note">
        {closed ? `투표 마감 · 최종 확정: ${leader(B) || '-'}` : P.length < 2 ? T.needTwo
          : `${!nick ? T.noNickVote : voted ? `내 표: ${voted}` : '처음 돌린 결과가 내 1표'} · 투표 ${EVENT.people.length - yet.length}/${EVENT.people.length}${yet.length ? ' · 미투표: ' + yet.join(', ') : ' · 전원 완료'}`}
      </p>
      <table className="rank podium"><tbody>
        {ranked(B).map((p, i) => (
          <tr key={p}><td><span className="medal">{i + 1}</span></td><td>{p}<span className="r"><em>{B.votes[p] || 0}표</em>{EVENT.canRemovePlace && <Button variant="del" size="sm" className="h-9 px-3" onClick={() => remove(p)}>빼기</Button>}</span></td></tr>
        ))}
      </tbody></table>
      {!P.length && <p className="note">{T.rankEmpty}</p>}
    </>
  )
}
