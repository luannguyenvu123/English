import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { DeckPage } from './pages/DeckPage';
import { ProgressPage } from './pages/ProgressPage';
import { SyncPage } from './pages/SyncPage';
import { initCloudSync } from './services/cloudSync';
import { StudyFlashcardsPage } from './pages/StudyFlashcardsPage';
import { StudyLearnPage } from './pages/StudyLearnPage';
import { StudyTestPage } from './pages/StudyTestPage';
import { StudyMatchPage } from './pages/StudyMatchPage';

const STUDY_ROUTE = /^\/sets\/[^/]+\/(flashcards|learn|test|match)\/?$/;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function AppRoutes() {
  const location = useLocation();
  const isStudy = STUDY_ROUTE.test(location.pathname);

  if (isStudy) {
    return (
      <Routes>
        <Route path="/sets/:deckId/flashcards" element={<StudyFlashcardsPage />} />
        <Route path="/sets/:deckId/learn" element={<StudyLearnPage />} />
        <Route path="/sets/:deckId/test" element={<StudyTestPage />} />
        <Route path="/sets/:deckId/match" element={<StudyMatchPage />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-main">
        <div className="app-container">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/library" element={<LibraryPage />} />
            <Route path="/sets/:deckId" element={<DeckPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/sync" element={<SyncPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  useEffect(() => {
    initCloudSync();
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
