import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { QuizPage } from './pages/QuizPage';
import { MistakesPage } from './pages/MistakesPage';
import { VocabPage } from './pages/VocabPage';
import { StudyHubPage } from './pages/StudyHubPage';
import { StudyFlashcardsPage } from './pages/StudyFlashcardsPage';
import { StudyLearnPage } from './pages/StudyLearnPage';
import { StudyQuizPage } from './pages/StudyQuizPage';
import { StudyMatchPage } from './pages/StudyMatchPage';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-dvh flex flex-col bg-[var(--bg-page)] text-[var(--text-primary)]">
        <Navbar />
        <div className="flex-1 safe-horizontal">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lesson/:id" element={<LessonPage />} />
            <Route path="/quiz/:lessonId" element={<QuizPage />} />
            <Route path="/mistakes" element={<MistakesPage />} />
            <Route path="/vocab" element={<VocabPage />} />
            <Route path="/study" element={<StudyHubPage />} />
            <Route path="/study/flashcards" element={<StudyFlashcardsPage />} />
            <Route path="/study/learn" element={<StudyLearnPage />} />
            <Route path="/study/quiz" element={<StudyQuizPage />} />
            <Route path="/study/match" element={<StudyMatchPage />} />
          </Routes>
        </div>
        <footer className="border-t border-[var(--border-default)] bg-[var(--bg-surface)] py-5 px-4 safe-horizontal safe-bottom text-center text-xs text-[var(--text-muted)]">
          Sổ tay TOEIC Part 5 cho người mất gốc • Tiến độ lưu cục bộ trên trình duyệt • Đáp án trắc nghiệm được gắn nhãn{' '}
          <code className="font-mono-num">ai-generated</code> để đối chiếu.
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
