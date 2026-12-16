import { useEffect, useState } from 'react'
import { EVENT } from '@/event'
import { won } from '@/lib/board'
import type { Ctx } from './types'

const MENU = [['info', '정보'], ['roulette', '룰렛'], ['money', '머니'], ['bet', '베팅'], [EVENT.slot, EVENT.slot === 'role' ? '슬롯' : '뽑기'], ['chat', '채팅'], ['reviews', '후기']] as const

// 상단 고정 네온 메뉴 + 실시간 띠. 지금 보고 있는 칸 메뉴가 켜진다
export function Nav({ B, sound, onSound }: Pick<Ctx, 'B'> & { sound: boolean; onSound: () => void }) {
  const [cur, setCur] = useState('info')
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setCur(e.target.id.slice(2))), { rootMargin: '-45% 0px -50% 0px' })
    MENU.forEach(([k]) => { const el = document.getElementById('b-' + k); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  const M = B.money || {}
  const items = [
    ...EVENT.people.filter(n => M[n]).map(n => `${n}님 ${won(M[n])} 머니`),
    ...B.places.filter(p => B.votes[p]).map(p => `${p} ${B.votes[p]}표`),
    ...(B.board || []).flatMap(q => Object.entries(q.bets).map(([n, b]) => `${n}님 ${b.pick} 베팅 ${won(b.amount)}`)),
  ]
  const line = items.length ? items.join('   ★   ') : EVENT.title
  return (
    <nav className="nav">
      <div className="navtop">
        <b className="neonlogo">{EVENT.navLogo}</b>
        <button className="neonbtn" aria-pressed={sound} onClick={onSound}>{sound ? '소리 ON' : '소리 OFF'}</button>
      </div>
      <div className="navmenu">
        {MENU.map(([k, label]) => (
          <a key={k} href={'#b-' + k} className={'neonpill' + (cur === k ? ' on' : '')}
            onClick={e => { e.preventDefault(); document.getElementById('b-' + k)?.scrollIntoView({ behavior: 'smooth' }) }}>{label}</a>
        ))}
      </div>
      <div className="ticker"><span className="tag">LIVE</span><div className="tk"><span>{line}   ★   {line}   ★   </span></div></div>
    </nav>
  )
}
