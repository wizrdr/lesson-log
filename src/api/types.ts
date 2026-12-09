export type LessonStatus = 'uploaded' | 'transcribing' | 'extracting' | 'ready' | 'failed'
export type EntryType = 'correction' | 'vocab' | 'rule'
export type TutorLanguage = 'pl' | 'en'

export interface Tutor {
  id: string
  user_id: string
  name: string
  language: TutorLanguage
  consent_at: string | null
  created_at: string
}

export interface Lesson {
  id: string
  user_id: string
  tutor_id: string
  date: string
  audio_path: string | null
  transcript: string | null
  status: LessonStatus
  error: string | null
  transcription_request_id: string | null
  created_at: string
}

export interface Entry {
  id: string
  lesson_id: string | null
  user_id: string
  type: EntryType
  original: string
  corrected: string | null
  explanation: string | null
  quote: string | null
  lang: TutorLanguage | null
  created_at: string
  deleted_at: string | null
}

export interface CardRow {
  entry_id: string
  user_id: string
  due: string
  stability: number
  difficulty: number
  elapsed_days: number
  scheduled_days: number
  learning_steps: number
  reps: number
  lapses: number
  state: 0 | 1 | 2 | 3
  last_review: string | null
  first_review_at: string | null
}

export interface ApiKey {
  id: string
  user_id: string
  label: string
  key_hash: string
  key_prefix: string
  created_at: string
  last_used_at: string | null
  revoked_at: string | null
}

export type CourseItemKind = 'lesson' | 'reference' | 'week' | 'drill'

export interface CourseItemRow {
  id: string
  course_id: string
  slug: string
  kind: CourseItemKind
  position: number
  title: string
  subtitle: string | null
  week_start: string | null
  body: unknown
  cards: unknown
  created_at: string
  updated_at: string
}

export interface CourseProgressRow {
  user_id: string
  item_id: string
  block_id: string
  state: Record<string, unknown>
  updated_at: string
}

export interface LevelProfileRow {
  user_id: string
  doc: unknown
  updated_at: string
}
