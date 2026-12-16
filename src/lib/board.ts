import type { Board } from '@/hooks/useBoard'

export const won = (n?: number) => (n || 0).toLocaleString('ko-KR')
export const goTo = (k: string) => document.getElementById('b-' + k)?.scrollIntoView({ behavior: 'smooth' })

// 룰렛 후보를 표 많은 순으로. 1위는 표가 하나라도 있어야 장소로 친다
export const ranked = (B: Board) => [...B.places].sort((x, y) => (B.votes[y] || 0) - (B.votes[x] || 0))
export const leader = (B: Board) => { const r = ranked(B); return (B.votes[r[0]] || 0) > 0 ? r[0] : '' }
