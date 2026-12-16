import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EVENT } from '@/event'
import type { BetQ } from '@/hooks/useBoard'
import { sfx } from '@/lib/sfx'
import { goTo, won } from '@/lib/board'
import type { Ctx } from './types'

const T = EVENT.t

function Pick({ items, value, onChange, placeholder, label }: { items: { label: string; value: string }[]; value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <Select items={items} value={value || null} onValueChange={v => onChange(String(v ?? ''))}>
      <SelectTrigger aria-label={label} className="field flex-1 w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{items.map(i => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}

function Card({ x, B, api, nick }: { x: BetQ } & Ctx) {
  const [pick, setPick] = useState(''), [amount, setAmount] = useState(''), [winner, setWinner] = useState('')
  const opts = x.opts || EVENT.people, all = Object.values(x.bets), pot = all.reduce((a, v) => a + v.amount, 0), my = x.bets[nick]
  const mine = (B.money || {})[nick] || 0, canSettle = Date.now() >= (B.settleFrom || Infinity)
  const amounts = [...new Set([1000, 3000, 5000, 10000, mine])].filter(a => a > 0 && a <= mine).map(a => ({ value: String(a), label: a === mine ? `올인 ${won(a)}` : won(a) }))
  const amt = amount || amounts[0]?.value || '', win = winner || opts[0]
  const bet = () => !nick ? goTo('who') : !pick ? toast(T.betPickFirst) : !amt ? toast(T.betNoMoney)
    : api({ type: 'bet', q: x.id, pick, amount: +amt }).then(ok => ok && (sfx.coin(), toast(T.betDone)))
  const settle = () => confirm(T.settleConfirm(x.q, win)) && api({ type: 'settle', q: x.id, winner: win }).then(ok => ok && toast(T.settleDone))
  return (
    <div className="bq">
      <div className="bqt">{x.q}</div>
      <div className="pot">판돈 {won(pot)}</div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${opts.length},1fr)` }}>
        {opts.map(n => {
          const st = all.filter(v => v.pick === n).reduce((a, v) => a + v.amount, 0)
          return (
            <Button key={n} variant="chip" data-on={pick === n || my?.pick === n} disabled={!!my || !!x.result} onClick={() => setPick(n)}
              className={'h-auto flex-col gap-0 py-2 ' + (x.result === n ? 'ring-3 ring-[#7dff3a]' : '')}>
              <b className="text-xl font-normal">{T.betOpt(n)}</b>
              <span className="sans text-xs text-[#ffd34d] in-data-[on=true]:text-[#8a0010]">{st ? `x${(pot / st).toFixed(1)}` : '배당 -'}</span>
            </Button>
          )
        })}
      </div>
      {x.result ? <p className="bres">{T.betResult(x.result)}</p>
        : my ? <p className="bres">{T.betMine(my.pick, won(my.amount))}</p>
        : <div className="mt-2.5 flex gap-1">
            <Pick label="베팅 금액" items={amounts} value={amt} onChange={setAmount} placeholder={amounts.length ? '금액' : T.betEmptySelect?.(nick) ?? '-'} />
            <Button variant="gold" size="field" onClick={bet}>베팅</Button>
          </div>}
      {!x.result && canSettle && (
        <div className="mt-2.5 flex gap-1">
          <Pick label="결과" items={opts.map(n => ({ value: n, label: `결과: ${n}` }))} value={win} onChange={setWinner} placeholder="결과 고르기" />
          <Button variant="red" size="field" onClick={settle}>결과 확정</Button>
        </div>
      )}
    </div>
  )
}

export function Bets(c: Ctx) {
  const all = c.B.board || [], extra = all.filter(x => x.extra), [open, setOpen] = useState('')
  const cur = extra.find(x => x.id === open)
  return (
    <>
      <p className="note text-white!">{T.betNote}</p>
      {all.filter(x => !x.extra).map(x => <Card key={x.id} x={x} {...c} />)}
      {/* 번외 질문: 베팅판 맨 아래 버튼 → 모달 */}
      {extra.map(x => <Button key={x.id} variant="red" size="xl" className="mt-1 w-full" onClick={() => setOpen(x.id)}>번외 · {x.q} ▶&#xFE0E;</Button>)}
      <Dialog open={!!cur} onOpenChange={o => !o && setOpen('')}>
        <DialogContent className="max-w-[420px] sm:max-w-[420px] rounded-none border-4 border-[#ffd34d] bg-[#1a0035] p-3 text-white">
          <DialogTitle className="text-center text-2xl text-[#ffe066]">번외 베팅</DialogTitle>
          {cur && <Card x={cur} {...c} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
