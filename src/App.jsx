import { useEffect, useState } from 'react'
import { topics, getTopic } from './data/topics.js'
import TheorySection from './components/TheorySection.jsx'
import FlashcardDeck from './components/FlashcardDeck.jsx'
import DemoPage from './components/DemoPage.jsx'
import RandomQuizGenerator from './components/RandomQuizGenerator.jsx'
import WrongList from './components/WrongList.jsx'
import GlossaryPage from './components/GlossaryPage.jsx'
import ReviewPage from './components/ReviewPage.jsx'

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignore */
    }
  }, [key, value])
  return [value, setValue]
}

export default function App() {
  const [topicId, setTopicId] = useStored('toeic.topic', topics[0].id)
  const [view, setView] = useState('theory')
  const [notesMap, setNotesMap] = useStored('toeic.notes', {})
  const [theme, setTheme] = useStored('toeic.theme', 'light')
  const [navOpen, setNavOpen] = useStored('toeic.nav', true)

  const topic = getTopic(topicId)
  const notes = notesMap[topicId] || []

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [view, topicId])

  function addNoteFor(targetId, item) {
    setNotesMap((map) => {
      const list = map[targetId] || []
      if (list.some((n) => n.id === item.id)) return map
      const next = [...list, item].sort((a, b) => a.id - b.id)
      return { ...map, [targetId]: next }
    })
  }

  function addNote(item) {
    addNoteFor(topicId, item)
  }

  const NAV = [
    {
      label: 'Học',
      items: [
        { id: 'theory', title: 'Lý thuyết', num: String(topic.groups.length) },
        { id: 'flash', title: 'Thẻ ghi nhớ', num: String(topic.flashcards.length) },
        { id: 'demo', title: 'Làm mẫu', num: String(topic.demos.length) },
        { id: 'glossary', title: 'Thuật ngữ', num: '' },
      ],
    },
    {
      label: 'Luyện',
      items: [
        { id: 'quiz', title: 'Luyện tập', num: String(topic.questions.length) },
        { id: 'wrong', title: 'Ôn lỗi', num: notes.length || '—' },
      ],
    },
    {
      label: 'Tổng ôn',
      items: [{ id: 'mix', title: 'Chống nhầm lẫn', num: '3' }],
    },
  ]

  return (
    <div className={`shell ${navOpen ? '' : 'nav-off'}`}>
      {!navOpen && (
        <button className="nav-fab" onClick={() => setNavOpen(true)} title="Hiện menu">
          <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true">
            <path
              d="M1 1h12M1 6h12M1 11h12"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </button>
      )}

      <aside className="sidebar">
        <div className="brand">
          <button className="nav-toggle" onClick={() => setNavOpen(false)} title="Ẩn menu">
            <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden="true">
              <path
                d="M1 1l9 9M10 1l-9 9"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </button>
          <div className="brand-line">TOEIC · Part 5</div>
          <div className="brand-title">Luyện từ loại</div>
          <div className="brand-meta">Mục tiêu 450–500</div>
        </div>

        <div className="topics">
          {topics.map((t) => (
            <button
              key={t.id}
              className={`topic ${t.id === topicId ? 'on' : ''}`}
              onClick={() => {
                setTopicId(t.id)
                setView('theory')
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <nav className="nav">
          {NAV.map((group) => (
            <div key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  className={`nav-item ${view === item.id ? 'on' : ''}`}
                  onClick={() => setView(item.id)}
                >
                  <span className="nav-n">{item.num}</span>
                  <span className="nav-t">{item.title}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="foot-stat">
            Ngân hàng <b>{topic.questions.length}</b> câu
            <br />
            Câu sai <b>{notes.length}</b>
          </div>
          <button
            className="theme-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? 'Sáng' : 'Tối'}
          </button>
        </div>
      </aside>

      <main className="main">
        {view === 'theory' && (
          <TheorySection key={topicId} topic={topic} onGoQuiz={() => setView('quiz')} />
        )}

        {view === 'flash' && <FlashcardDeck key={topicId} topic={topic} />}

        {view === 'demo' && (
          <DemoPage key={topicId} topic={topic} onGoQuiz={() => setView('quiz')} />
        )}

        {view === 'quiz' && (
          <RandomQuizGenerator
            key={topicId}
            topic={topic}
            onWrong={addNote}
            onGoWrong={() => setView('wrong')}
          />
        )}

        {view === 'wrong' && (
          <WrongList
            key={topicId}
            topic={topic}
            items={notes}
            onRemove={(id) =>
              setNotesMap((m) => ({
                ...m,
                [topicId]: (m[topicId] || []).filter((n) => n.id !== id),
              }))
            }
            onClear={() => setNotesMap((m) => ({ ...m, [topicId]: [] }))}
            onGoQuiz={() => setView('quiz')}
          />
        )}

        {view === 'glossary' && <GlossaryPage onGoLesson={() => setView('theory')} />}

        {view === 'mix' && (
          <ReviewPage
            onGoTopic={(id) => {
              setTopicId(id)
              setView('theory')
            }}
            onWrong={addNoteFor}
          />
        )}
      </main>
    </div>
  )
}
