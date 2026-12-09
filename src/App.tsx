import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthGate } from '@/features/auth/AuthGate'
import { Shell } from '@/app/Shell'
import { LessonsLayout } from '@/features/lessons/LessonsLayout'
import { JournalPage } from '@/features/journal/JournalPage'
import { ReviewPage } from '@/features/review/ReviewPage'
import { BeforeLessonPage } from '@/features/before-lesson/BeforeLessonPage'
import { CourseLayout } from '@/features/course/CourseLayout'
import { LevelPage } from '@/features/level/LevelPage'

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route
          element={
            <AuthGate>
              <Shell />
            </AuthGate>
          }
        >
          <Route path="/" element={<LessonsLayout />} />
          <Route path="/lessons/:id" element={<LessonsLayout />} />
          <Route path="/journal" element={<JournalPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/before-lesson" element={<BeforeLessonPage />} />
          <Route path="/course" element={<CourseLayout />} />
          <Route path="/course/:slug" element={<CourseLayout />} />
          <Route path="/drills" element={<CourseLayout section="drills" />} />
          <Route path="/drills/:slug" element={<CourseLayout section="drills" />} />
          <Route path="/level" element={<LevelPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
