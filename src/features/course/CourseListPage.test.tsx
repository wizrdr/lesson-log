import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Block, CourseListItem } from '@/api/course'

const listCourseItems = vi.fn()
const listWeekBodies = vi.fn()
const loadAllProgress = vi.fn()

vi.mock('@/api/course', () => ({
  listCourseItems: () => listCourseItems(),
  listWeekBodies: () => listWeekBodies(),
  loadAllProgress: () => loadAllProgress(),
}))

import { CourseListPage } from './CourseListPage'
import { DONE_MARKER } from './plan'

const item = (id: string, kind: CourseListItem['kind'], week_start: string | null = null): CourseListItem => ({
  id, slug: id, kind, position: 0, title: `T ${id}`, subtitle: null, week_start,
})

const bodies: Record<string, Block[]> = {
  w0: [{ id: 'c', type: 'checklist', title: null, items: [{ id: 'a', md: 'Аркуш' }] }],
  w1: [
    { id: 'hd', type: 'heading', text: 'Каждый день · письмо от руки', level: 2 },
    { id: 'd', type: 'checklist', title: null, items: [{ id: 'mo', md: '**Пн 28.09** · SMS другу' }] },
    { id: 'h', type: 'heading', text: 'Вт 29.09 · 18:00 · урок', level: 2 },
    { id: 'c', type: 'checklist', title: null, items: [{ id: 'a', md: '[Урок 4](/course/l4)' }, { id: 'b', md: 'Устно' }] },
  ],
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-09-29T09:00:00'))
  listCourseItems.mockResolvedValue([item('w0', 'week', '2026-09-21'), item('w1', 'week', '2026-09-28'), item('l3', 'lesson'), item('l4', 'lesson')])
  listWeekBodies.mockResolvedValue(bodies)
  loadAllProgress.mockResolvedValue({ w0: { c: { done: { a: true } } }, l3: { [DONE_MARKER]: { done: true } } })
})

afterEach(() => vi.useRealTimers())

it('shows today\'s steps of the current week instead of a stale one', async () => {
  render(<MemoryRouter><CourseListPage /></MemoryRouter>)
  const now = await screen.findByTestId('course-now')
  expect(within(now).getByText('T w1')).toBeInTheDocument()
  expect(within(now).getByText('0 из 3')).toBeInTheDocument()
  expect(within(now).getByText('Сегодня')).toBeInTheDocument()
  const today = within(now).getByTestId('course-today')
  expect(within(today).getAllByText('Вт 29.09 · 18:00 · урок')).toHaveLength(2)
  expect(within(today).getByRole('link', { name: 'Урок 4' })).toHaveAttribute('href', '/course/l4')
  expect(within(today).queryByText(/SMS другу/)).toBeNull()
  expect(within(now).getByTestId('course-overdue')).toHaveTextContent('Не отмечено за прошлые дни: 1')
})

it('shows the next step when nothing is due today', async () => {
  vi.setSystemTime(new Date('2026-09-28T09:00:00'))
  loadAllProgress.mockResolvedValue({ w1: { d: { done: { mo: true } } } })
  render(<MemoryRouter><CourseListPage /></MemoryRouter>)
  const now = await screen.findByTestId('course-now')
  expect(within(now).getByText(/Вт 29\.09 · 18:00 · урок/)).toBeInTheDocument()
  expect(within(screen.getByTestId('course-next-step')).getByRole('link', { name: 'Урок 4' })).toHaveAttribute('href', '/course/l4')
  expect(within(now).queryByTestId('course-overdue')).toBeNull()
})

it('marks closed weeks and finished lessons', async () => {
  render(<MemoryRouter><CourseListPage /></MemoryRouter>)
  await screen.findByTestId('course-now')
  const status = (slug: string) => screen.getByRole('link', { name: new RegExp(`T ${slug}`) }).querySelector('[data-status]')?.getAttribute('data-status')
  expect(status('w0')).toBe('done')
  expect(status('w1')).toBe('current')
  expect(status('l3')).toBe('done')
  expect(status('l4')).toBe('upcoming')
})

it('lists only drills on the drills page, with the last run and drill links', async () => {
  listCourseItems.mockResolvedValue([item('w1', 'week', '2026-09-28'), item('l4', 'lesson'), item('d1', 'drill')])
  loadAllProgress.mockResolvedValue({ d1: { _runs: { runs: [{ at: '2026-09-28T18:00:00', clean: 12, total: 20 }] } } })
  render(<MemoryRouter><CourseListPage section="drills" /></MemoryRouter>)
  const link = await screen.findByRole('link', { name: /T d1/ })
  expect(link).toHaveAttribute('href', '/drills/d1')
  expect(link).toHaveTextContent('12 из 20')
  expect(screen.queryByText('T l4')).toBeNull()
  expect(screen.queryByTestId('course-now')).toBeNull()
})

it('keeps drills off the course page', async () => {
  listCourseItems.mockResolvedValue([item('l4', 'lesson'), item('d1', 'drill')])
  render(<MemoryRouter><CourseListPage /></MemoryRouter>)
  await screen.findByText('T l4')
  expect(screen.queryByText('T d1')).toBeNull()
})
