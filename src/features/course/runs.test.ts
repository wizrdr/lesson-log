import { describe, expect, it } from 'vitest'
import type { Block } from '@/api/course'
import { interactiveBlockIds, runScore, runsOf, RUNS_MARKER } from './runs'

const body: Block[] = [
  { id: 'h', type: 'heading', text: 'x', level: 2 },
  {
    id: 'd',
    type: 'drill',
    title: null,
    bank: [],
    items: [
      { id: 'a', prompt: 'a', answers: ['a'], note: null, hint: null, card: null },
      { id: 'b', prompt: 'b', answers: ['b'], note: null, hint: null, card: null },
      { id: 'c', prompt: 'c', answers: ['c'], note: null, hint: null, card: null },
    ],
  },
  { id: 'ch', type: 'choice', title: null, items: [{ id: 'q', prompt: 'q', options: ['x', 'y'], answer: 'y', note: null, card: null }] },
]

describe('runScore', () => {
  it('counts only first-try answers without hints or misses', () => {
    const progress = {
      d: {
        items: {
          a: { value: 'a', tries: 0, verdict: 'ok', hint: 0 },
          b: { value: 'b', tries: 1, verdict: 'ok', hint: 0, misses: ['x'] },
          c: { value: 'c', tries: 0, verdict: 'ok', hint: 2 },
        },
      },
      ch: { items: { q: { picked: ['y'] } } },
    }
    expect(runScore(body, progress)).toEqual({ clean: 2, total: 4, touched: true })
  })

  it('reports an untouched drill', () => {
    expect(runScore(body, {})).toEqual({ clean: 0, total: 4, touched: false })
  })

  it('does not count a choice picked right after a wrong pick', () => {
    expect(runScore(body, { ch: { items: { q: { picked: ['x', 'y'] } } } }).clean).toBe(0)
  })
})

describe('runsOf and interactiveBlockIds', () => {
  it('reads stored runs and ignores junk', () => {
    expect(runsOf({ [RUNS_MARKER]: { runs: [{ at: '2026-12-09', clean: 1, total: 2 }] } })).toHaveLength(1)
    expect(runsOf({ [RUNS_MARKER]: { runs: 'x' } })).toEqual([])
    expect(runsOf(undefined)).toEqual([])
  })

  it('lists blocks that keep progress', () => {
    expect(interactiveBlockIds(body)).toEqual(['d', 'ch'])
  })
})
