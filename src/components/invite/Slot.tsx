import { useState } from 'react'
import { motion } from 'motion/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { EVENT } from '@/event'
import { sfx } from '@/lib/sfx'
import giftClosed from '@/assets/gift-closed.webp'
import giftOpen from '@/assets/gift-open.webp'
import { goTo } from '@/lib/board'
import { CoinRain } from './Panel'
import type { Ctx } from './types'

const pop = { initial: { scale: 0.4, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { type: 'spring' as const, stiffness: 500, damping: 15 } }

// slot: 'role' — 오늘의 컨셉 슬롯
export function RoleSlot({ B, api, nick, pausedRef, flash }: Ctx) {
  const [anim, setAnim] = useState(false), [reel, setReel] = useState(''), [won, setWon] = useState('')
  const R = B.picks || {}, mine = R[nick]
  const pull = async () => {
    if (anim) return
    if (!nick) return goTo('who')
    if (mine) return toast('한 번만 돼')
    setAnim(true); pausedRef.current = true; setWon(''); sfx.lever()
    const list = EVENT.roles, t = setInterval(() => { setReel(list[Math.floor(Math.random() * list.length)]); sfx.tick() }, 70)
    await new Promise(r => setTimeout(r, 1600))
    const ok = await api({ type: 'pick' }); clearInterval(t); setAnim(false); pausedRef.current = false
    if (ok) { setWon('ok'); flash(); sfx.jackpot(); navigator.vibrate?.([60, 30, 60, 30, 200]) }
  }
  return (
    <>
      <p className="note text-[15px]! text-white!">레버 당기면 그날 <b className="y">컨셉</b>이 정해짐 · 안 겹침 · 거부 불가</p>
      <div className="slot fxhalo"><div className="reel">{anim ? reel : mine || '? ? ?'}</div></div>
      <Button variant="gold" size="xl" className="w-full" disabled={!!mine || anim} onClick={pull}>레버 당기기 ▶︎</Button>
      <div className="res mt-2">{anim ? '돌리는 중...' : won && mine && <><motion.span {...pop} className="inline-block">당첨! <span className="y">{mine}</span></motion.span><CoinRain /></>}</div>
      <table className="rank"><tbody>
        {EVENT.people.map((n, i) => <tr key={n}><td>{i + 1}</td><td>{n}님<span className="r"><em>{R[n] || '아직 안 뽑음'}</em></span></td></tr>)}
      </tbody></table>
    </>
  )
}

// slot: 'gacha' — 선물 뽑기
export function Gacha({ B, api, nick, pausedRef, flash }: Ctx) {
  const [shaking, setShaking] = useState(-1), [won, setWon] = useState(false)
  const D = B.picks || {}, mine = D[nick], done = Object.keys(D).length
  const open = async (i: number, state: string) => {
    if (shaking >= 0 || state !== '') return
    if (!nick) return goTo('who')
    if (mine) return toast('1인 1회')
    setShaking(i); pausedRef.current = true; setWon(false); sfx.lever()
    const t = setInterval(() => sfx.tick(), 90)
    await new Promise(r => setTimeout(r, 1400)); clearInterval(t)
    setShaking(-1); pausedRef.current = false
    if (await api({ type: 'pick' })) { setWon(true); flash(); sfx.jackpot(); navigator.vibrate?.([60, 30, 60, 30, 200]) }
  }
  return (
    <>
      <p className="note text-[15px]! text-white!">상자 하나 까면 <b className="y">누구 선물</b>을 가져갈지 정해짐 · 내 선물은 안 나옴 · 1인 1회</p>
      <div className="boxes fxhalo">
        {EVENT.people.map((_, i) => {
          const state = mine && i === done - 1 ? 'mine' : i < done ? 'done' : ''
          return (
            <motion.div key={i} className={'box ' + state} onClick={() => open(i, state)} role="button" aria-label="선물 상자"
              animate={shaking === i ? { rotate: [0, -8, 8, -8, 8, 0], scale: [1, 1.08, 1] } : { rotate: 0, scale: 1 }}
              transition={shaking === i ? { duration: 0.24, repeat: Infinity } : { duration: 0.2 }} whileTap={{ scale: 0.92 }}>
              <img src={state ? giftOpen : giftClosed} alt="" />{state === 'mine' ? <b>{mine}님 선물</b> : state === 'done' ? <b>OPEN</b> : <b className="q">?</b>}
            </motion.div>
          )
        })}
      </div>
      <div className="res">{shaking >= 0 ? '두근두근...' : won && mine && <><motion.span {...pop} className="inline-block">SSR <span className="y">{mine}님 선물</span> 당첨</motion.span><CoinRain /></>}</div>
      <p className="note">{!nick ? 'VIP 인증(이름 선택) 먼저' : mine ? `${nick}님 → ${mine}님 선물 당첨 · ${done}/${EVENT.people.length}명 완료` : `${done}/${EVENT.people.length}명 뽑기 완료`}</p>
    </>
  )
}
