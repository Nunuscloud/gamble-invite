import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EVENT } from '@/event'
import { goTo } from '@/lib/board'
import type { Ctx } from './types'

export function Chat({ B, api, nick }: Ctx) {
  const box = useRef<HTMLDivElement>(null), [text, setText] = useState('')
  const stick = useRef(true)
  useEffect(() => { if (stick.current && box.current) box.current.scrollTop = box.current.scrollHeight }, [B.chat])
  const send = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!nick) return goTo('who')
    if (await api({ type: 'chat', text })) setText('')
  }
  return (
    <>
      <div ref={box} className="chat" onScroll={e => { const b = e.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 30 }}>
        {B.chat.length ? B.chat.map((m, i) => <p key={i} className={m.nick === nick ? 'me' : ''}><b>{m.nick}</b>{m.text}</p>) : <p className="sys">{EVENT.t.chatEmpty}</p>}
      </div>
      <form className="mt-2.5 flex gap-1" onSubmit={send}>
        <Input className="field flex-1" aria-label="채팅 메시지" maxLength={120} placeholder={EVENT.t.chatPh} required autoComplete="off" value={text} onChange={e => setText(e.target.value)} />
        <Button type="submit" variant="gold" size="field">전송</Button>
      </form>
    </>
  )
}

const STARS = [5, 4, 3, 2, 1].map(n => ({ value: String(n), label: '★'.repeat(n) }))

export function Reviews({ B, api, nick }: Ctx) {
  const [text, setText] = useState(''), [stars, setStars] = useState('5')
  const send = async (ev: FormEvent) => {
    ev.preventDefault()
    if (!nick) return goTo('who')
    if (await api({ type: 'review', stars: +stars, text })) setText('')
  }
  return (
    <>
      {B.reviews.length ? B.reviews.map((x, i) => (
        <div key={i} className="rv"><span className="ok">당첨 인증</span><span className="st">{'★'.repeat(x.stars) + '☆'.repeat(5 - x.stars)}</span><b>{x.nick}님</b><br />{x.text}</div>
      )) : <p className="empty">{EVENT.t.reviewsEmpty}</p>}
      <form className="mt-2.5 flex gap-1" onSubmit={send}>
        <Select items={STARS} value={stars} onValueChange={v => setStars(String(v))}>
          <SelectTrigger aria-label="별점" className="field w-[128px] shrink-0"><SelectValue /></SelectTrigger>
          <SelectContent>{STARS.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
        </Select>
        <Input className="field flex-1" aria-label="후기 내용" maxLength={200} placeholder="당첨 후기 남기기" required value={text} onChange={e => setText(e.target.value)} />
        <Button type="submit" variant="gold" size="field">등록</Button>
      </form>
    </>
  )
}
