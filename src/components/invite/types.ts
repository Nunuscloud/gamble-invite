import type { MutableRefObject } from 'react'
import type { Board } from '@/hooks/useBoard'

export type Ctx = {
  B: Board
  api: (body?: Record<string, unknown>) => Promise<boolean>
  nick: string
  pausedRef: MutableRefObject<boolean>
  flash: () => void
}
