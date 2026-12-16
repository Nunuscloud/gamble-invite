import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Toaster } from '@/components/ui/sonner'
import { Bets } from '@/components/invite/Bets'
import { Bgm } from '@/components/invite/Bgm'
import { Countdown } from '@/components/invite/Countdown'
import { Money } from '@/components/invite/Money'
import { Nav } from '@/components/invite/Nav'
import { Panel } from '@/components/invite/Panel'
import { Roulette } from '@/components/invite/Roulette'
import { Gacha, RoleSlot } from '@/components/invite/Slot'
import { Chat, Reviews } from '@/components/invite/Talk'
import type { Ctx } from '@/components/invite/types'
import { EVENT } from '@/event'
import { useBoard } from '@/hooks/useBoard'
import { goTo, leader } from '@/lib/board'
import { sfx, sfxOn } from '@/lib/sfx'

const s = new Date(EVENT.start), e = new Date(EVENT.end), until = new Date(EVENT.voteUntil)
const fmt = s.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'full', timeStyle: 'short' })
const g = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, '')
const T = EVENT.t

// 배너 한 장(2x2 칸): 칸마다 빛줄기·번쩍임이 엇갈려 지나가고 테두리 전구가 돈다
const Banner = ({ src }: { src: string }) => (
  <div className="banner">
    <img src={src} width={960} height={320} alt="" loading="lazy" />
    {[0, 1, 2, 3].map(i => <i key={i} className="cell" style={{ animationDelay: `${i * 0.37}s` }} />)}
    {['12%,18%', '58%,10%', '35%,70%', '86%,62%', '70%,40%', '24%,48%', '93%,20%', '47%,88%', '6%,82%'].map((xy, i) => { const [l, t] = xy.split(','); return <b key={i} className="spark" style={{ left: l, top: t, animationDelay: `${i * 0.19}s` }}>{i % 3 ? '✦' : '✧'}</b> })}
  </div>
)

const W = 900, H = 1125, pc = (v: number, t: number) => `${(v / t) * 100}%`
const SYM = ['7', 'bar', 'star', '7', 'bar', 'star', '7', 'bar', 'star', '7', 'bar']   // 끝에서 둘째 7에 멈춘다

// 히어로 그림 위 레이어: 금색 글자를 오려 낸 것(번쩍임) + 777 릴(주기적으로 돌다가 7에 멈춤). 설정에 없는 건 안 그린다
function HeroFx() {
  const { l2, reels = [], reelY: [y0, y1] = [0, 0] } = EVENT.heroFx ?? {}
  return <>
    {l2 && (
      <div className="l2fx" style={{ left: pc(l2.box[0], W), top: pc(l2.box[1], H), width: pc(l2.box[2] - l2.box[0], W), aspectRatio: `${l2.box[2] - l2.box[0]} / ${l2.box[3] - l2.box[1]}`, ['--l2' as string]: `url(${l2.src})` }}>
        <img src={l2.src} alt="" />
      </div>
    )}
    {reels.map(([a, b], i) => (
      <div key={i} className={`hreel r${i}`} style={{ left: pc(a, W), top: pc(y0, H), width: pc(b - a, W), height: pc(y1 - y0, H) }}>
        <div className="hstrip">
          {SYM.map((s, k) => s === '7'
            ? <i key={k} className="t7" style={{ backgroundSize: `${(W / (b - a)) * 100}% auto`, backgroundPosition: `${(a / (W - (b - a))) * 100}% ${(y0 / (H - (y1 - y0))) * 100}%` }} />
            : <i key={k} className={'t' + s}>{s === 'bar' ? <b>BAR</b> : '★'}</i>)}
        </div>
      </div>))}
  </>
}

export default function App() {
  const { B, api, nick, setNick, pausedRef } = useBoard()
  const [flashKey, setFlashKey] = useState(0), [sound, setSound] = useState(sfxOn())
  const flash = useCallback(() => setFlashKey(k => k + 1), [])
  const c: Ctx = { B, api, nick, pausedRef, flash }
  const venue = EVENT.venue || leader(B), closed = Date.now() > +until

  // 버튼을 누를 때마다 딸깍
  useEffect(() => {
    const h = (ev: MouseEvent) => { const t = ev.target as HTMLElement; if (t.closest('button,[role=button]') && !t.closest('.neonbtn')) sfx.click() }
    document.addEventListener('click', h); return () => document.removeEventListener('click', h)
  }, [])

  const map = () => venue ? window.open(EVENT.mapUrl || 'https://map.naver.com/p/search/' + encodeURIComponent(venue), '_blank') : goTo('roulette')
  const cal = () => window.open('https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: EVENT.title, dates: `${g(s)}/${g(e)}`, location: `${venue} ${EVENT.address}` }), '_blank')
  const taps = useRef(0)

  return (
    <>
      <AnimatePresence>{flashKey > 0 && <motion.div key={flashKey} className="flash" initial={{ opacity: 0.9 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />}</AnimatePresence>
      <Toaster position="top-center" offset="40vh" mobileOffset={{ top: "40vh" }} toastOptions={{ classNames: { toast: '!w-auto !mx-auto !border-[3px] !border-black !bg-[#ffe600] !text-black !text-base !font-[Jalnan] !rounded-none !py-2 !px-3.5 !justify-center' } }} duration={1300} />
      <Nav B={B} sound={sound} onSound={() => { localStorage.setItem('sfx', sound ? 'off' : 'on'); setSound(!sound); sfx.coin() }} />

      <div className="herobox" onClick={() => { if (++taps.current === 7) { taps.current = 0; toast('made by nunuisbest') } }}>
        <img className="hero" src="img/hero.jpg" width={900} height={1125} alt={EVENT.heroAlt} />
        <HeroFx />
      </div>

      <Panel id="info" title="VIP 전용 정보" chip={T.infoChip}>
        <table className="info"><tbody>
          <tr><th>일시</th><td><div className="mb-1.5 whitespace-pre-line">{fmt + (EVENT.timeNote ? `\n${EVENT.timeNote}` : '')}</div><Countdown start={s} /></td></tr>
          <tr><th>장소</th><td>{EVENT.venue || (venue ? `${venue} (투표 ${closed ? '마감' : '1위'})` : `룰렛 투표로 결정 (${until.getMonth() + 1}/${until.getDate()} 마감)`)}</td></tr>
          <tr><th>준비물</th><td>{EVENT.gift}</td></tr>
        </tbody></table>
        <div className="mt-2 flex gap-1">
          <Button variant="gold" size="xl" className="flex-1" onClick={map}>지도</Button>
          <Button variant="gold" size="xl" className="flex-1" onClick={cal}>캘린더 박제</Button>
        </div>
        {EVENT.bgm && <Bgm {...EVENT.bgm} />}
      </Panel>

      <Panel id="who" title="VIP 본인인증" chip={T.whoChip}>
        <p className="note text-white!">{T.whoNote}</p>
        <div className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${EVENT.people.length > 3 ? 2 : 3},1fr)` }}>
          {EVENT.people.map(n => (
            <Button key={n} variant="chip" data-on={n === nick} className="h-14 text-[22px]"
              onClick={() => { setNick(n); toast(T.whoToast(n)); api({ type: 'hello' }) }}>{n}</Button>
          ))}
        </div>
      </Panel>
      <Banner src="img/w1.jpg" />
      <Panel id="roulette" title="약속장소 룰렛" chip="투표 1인 1표"><Roulette {...c} /></Panel>
      <Panel id="money" title={T.moneyTitle} chip="실시간 랭킹"><Money {...c} /></Panel>
      <Banner src="img/w2.jpg" />
      <Panel id="bet" title={T.betTitle} chip="배당 실시간"><Bets {...c} /></Panel>
      {EVENT.slot === 'role'
        ? <Panel id="role" title="오늘의 컨셉 슬롯" chip="1인 1회"><RoleSlot {...c} /></Panel>
        : <Panel id="gacha" title="선물 뽑기" chip="꽝 없음 SSR"><Gacha {...c} /></Panel>}
      <Banner src="img/w3.jpg" />
      <Panel id="chat" title="VIP 채팅방" chip="실시간"><Chat {...c} /></Panel>
      <Panel id="reviews" title="리얼 성공후기" chip="당첨 인증"><Reviews {...c} /></Panel>
      <Banner src="img/w4.jpg" />
      <footer>{EVENT.footer}</footer>
      <p className="wm2">nunuisbest</p>
    </>
  )
}
