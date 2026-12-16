import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { EVENT } from '@/event'
import type { BetDef } from '@/types'

export type Bet = { pick: string; amount: number }
export type BetQ = BetDef & { bets: Record<string, Bet>; result?: string }
export type Board = {
  places: string[]; votes: Record<string, number>; voters?: Record<string, string>
  reviews: { nick: string; stars: number; text: string }[]; chat: { nick: string; text: string }[]
  picks?: Record<string, string>
  money?: Record<string, number>; board?: BetQ[]; settleFrom?: number
}
const EMPTY: Board = { places: [], votes: {}, reviews: [], chat: [], picks: {} }

export const getNick = () => localStorage.getItem('nick') || ''

// 4명 규모라 4초 폴링으로 충분. 탭이 숨었거나 애니메이션 중이면 쉰다
export function useBoard() {
  const [B, setB] = useState<Board>(EMPTY)
  const [nick, setNickState] = useState(getNick)
  const pausedRef = useRef(false)

  const api = useCallback(async (body?: Record<string, unknown>) => {
    const r = await fetch('/api/board', body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nick: getNick(), ...body }) } : {})
    const j = await r.json().catch(() => ({}))
    if (!r.ok) { toast(j.error || EVENT.t.apiFail); return false }
    setB(j); return true
  }, [])

  const setNick = (n: string) => { localStorage.setItem('nick', n); setNickState(n) }

  useEffect(() => {
    api(getNick() ? { type: 'hello' } : undefined)
    const t = setInterval(() => { if (!document.hidden && !pausedRef.current) api() }, 4000)
    return () => clearInterval(t)
  }, [api])

  return { B, api, nick, setNick, pausedRef }
}
