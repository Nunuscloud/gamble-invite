import { useEffect, useRef, useState } from 'react'
import { sfx } from '@/lib/sfx'

// 재생은 숨겨 둔 Suno 플레이어가 한다. 눌렀는지는 포커스가 플레이어로 넘어갔는지로만 안다(폰은 blur가 안 올 때가 있어 계속 들여다본다)
export function Bgm({ id, title }: { id: string; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [grab, setGrab] = useState(true), [on, setOn] = useState(false)
  useEffect(() => {
    let hit = false
    const t = setInterval(() => {
      const inFrame = document.activeElement === frame.current || !document.hasFocus()
      if (inFrame && !hit) { setGrab(false); setOn(o => !o) }
      hit = inFrame
    }, 200)
    const g = setTimeout(() => setGrab(false), 8000)   // 감지가 안 되는 폰에서도 화면 전체 덮개가 남지 않게
    return () => { clearInterval(t); clearTimeout(g) }
  }, [])
  // BGM이 도는 동안 4~9초마다 파친코 홀 소리를 하나씩 섞는다(소리 OFF면 sfx가 알아서 무음)
  useEffect(() => {
    if (!on) return
    const fx = [sfx.balls, sfx.balls, sfx.payout, sfx.reels]
    let t: ReturnType<typeof setTimeout>
    const next = () => { t = setTimeout(() => { fx[Math.floor(Math.random() * fx.length)](); next() }, 4000 + Math.random() * 5000) }
    next()
    return () => clearTimeout(t)
  }, [on])
  return (
    <div className="bgmbox">
      <iframe ref={frame} className={'bgm' + (grab ? ' grab' : '')} src={`https://suno.com/embed/${id}`} title={title} allow="autoplay; encrypted-media" />
      <div className="bgmface"><span className="bgmbtn">{on ? '❚❚' : '▶︎'}</span><div><b>{title}</b><small>{on ? '재생 중 · 다시 누르면 정지' : '버튼 누르면 재생'}</small></div></div>
    </div>
  )
}
