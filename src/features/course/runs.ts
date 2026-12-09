import type { Block, ProgressMap } from '@/api/course'

// Progress row with finished runs of a drill item, so the same drill can be repeated.
export const RUNS_MARKER = '_runs'

export interface DrillRun {
  at: string
  clean: number
  total: number
}

const INTERACTIVE = new Set<Block['type']>(['drill', 'choice', 'quiz', 'recall', 'checklist'])

type ItemsState = Record<string, Record<string, unknown> | undefined>

function itemsOf(progress: ProgressMap, blockId: string): ItemsState {
  const items = progress[blockId]?.items
  return typeof items === 'object' && items !== null ? (items as ItemsState) : {}
}

export function runScore(body: Block[], progress: ProgressMap): { clean: number; total: number; touched: boolean } {
  let clean = 0
  let total = 0
  let touched = false
  for (const block of body) {
    if (block.type !== 'drill' && block.type !== 'choice') continue
    const items = itemsOf(progress, block.id)
    for (const item of block.items) {
      total++
      const s = items[item.id]
      if (!s) continue
      touched = true
      if (block.type === 'drill') {
        const misses = Array.isArray(s.misses) ? s.misses.length : 0
        if (s.verdict === 'ok' && !s.tries && !s.hint && misses === 0) clean++
      } else {
        const picked = Array.isArray(s.picked) ? s.picked : []
        if (picked[0] === block.items.find((i) => i.id === item.id)?.answer) clean++
      }
    }
  }
  return { clean, total, touched }
}

export function runsOf(progress: ProgressMap | undefined): DrillRun[] {
  const runs = progress?.[RUNS_MARKER]?.runs
  return Array.isArray(runs) ? (runs as DrillRun[]) : []
}

export function interactiveBlockIds(body: Block[]): string[] {
  return body.filter((b) => INTERACTIVE.has(b.type)).map((b) => b.id)
}
