import { useEffect } from 'react'
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { EVENT } from '@/event'
import { won } from '@/lib/board'
import type { Ctx } from './types'

const M$ = EVENT.money
const NOTE = [['출석', M$.hello], ['투표', M$.vote], [EVENT.slot === 'role' ? '슬롯' : '뽑기', M$.slot], ['후기', M$.review], ['후보', M$.place]]
  .map(([k, v]) => `${k} +${won(+v)}`).concat(`채팅 +${won(M$.chat)}(하루 ${M$.chatPerDay}번)`).join(' · ')

// 보유 머니가 바뀌면 숫자가 굴러가며 올라간다
function Rolling({ value }: { value: number }) {
  const mv = useMotionValue(value), text = useTransform(mv, v => won(Math.round(v)))
  useEffect(() => { const a = animate(mv, value, { duration: 0.8, ease: 'easeOut' }); return () => a.stop() }, [mv, value])
  return <motion.b>{text}</motion.b>
}

export function Money({ B, nick }: Ctx) {
  const M = B.money || {}
  return (
    <>
      <div className="mine-m">
        {nick ? <><span>{nick}님 보유</span><Rolling value={M[nick] || 0} /><span>머니</span></> : <span>VIP 인증하면 {won(M$.start)} 머니 지급</span>}
      </div>
      <table className="rank money podium"><tbody>
        {EVENT.people.map(n => [n, M[n] || 0] as const).sort((a, b) => b[1] - a[1]).map(([n, v], i) => (
          <tr key={n}><td><span className="medal">{i + 1}</span></td><td>{n}님<span className="r"><em>{won(v)}</em></span></td></tr>
        ))}
      </tbody></table>
      <p className="note">{NOTE}</p>
    </>
  )
}
