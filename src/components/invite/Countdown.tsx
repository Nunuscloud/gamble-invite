import { useEffect, useRef, useState } from 'react'

// 숫자마다 0~9를 세 번 이은 릴을 굴린다. 값이 바뀌면 한 바퀴 돌고 멈춘 뒤 가운데 줄로 되돌려 놓는다
const CD = [['d', '일'], ['h', '시간'], ['m', '분'], ['s', '초']] as const

function Reel({ n, delay }: { n: string; delay: number }) {
  const el = useRef<HTMLSpanElement>(null), prev = useRef<string | null>(null)
  useEffect(() => {
    const st = el.current!
    if (prev.current === n) return
    const from = prev.current === null ? 0 : 10 + +prev.current
    prev.current = n
    st.style.transition = 'none'; st.style.transform = `translateY(-${from}em)`; void st.offsetHeight
    st.style.transition = `transform ${delay ? 1.1 + delay : 0.6}s cubic-bezier(.15,.85,.3,1.12)`
    st.style.transform = `translateY(-${20 + +n}em)`; st.classList.add('spin')
    const done = () => { st.classList.remove('spin'); st.style.transition = 'none'; st.style.transform = `translateY(-${10 + +n}em)` }
    st.addEventListener('transitionend', done, { once: true })
  }, [n, delay])
  return <span className="dg"><span ref={el} className="strip">{'0123456789'.repeat(3)}</span></span>
}

export function Countdown({ start }: { start: Date }) {
  const [now, setNow] = useState(Date.now())
  const first = useRef(true)
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { first.current = false })
  const left = Math.max(0, +start - now) / 1000
  if (!left) return <div className="cd"><b className="open">Let's go Party~🎉</b></div>
  const v = { d: Math.floor(left / 86400), h: Math.floor(left / 3600) % 24, m: Math.floor(left / 60) % 60, s: Math.floor(left) % 60 }
  let j = 0
  return (
    <div className="cd" aria-live="off">
      {CD.map(([k, unit]) => (
        <span className="cg" key={k}>
          <span className="reels">
            {String(Math.min(v[k], 99)).padStart(2, '0').split('').map((c, i) => <Reel key={i} n={c} delay={first.current ? 0.18 * j++ : 0} />)}
          </span>
          <small>{unit}</small>
        </span>
      ))}
    </div>
  )
}
