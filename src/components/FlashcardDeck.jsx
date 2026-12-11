import { useEffect, useMemo, useState } from 'react'

const FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'review', label: 'Cần ôn lại' },
  { id: 'known', label: 'Đã thuộc' },
]

const SPEECH_OK =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  typeof window.SpeechSynthesisUtterance === 'function'

/* Tô **từ khoá** và làm nổi ô trống ___ . */
function Rich({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|___)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**'))
      return (
        <mark className="hl" key={i}>
          {p.slice(2, -2)}
        </mark>
      )
    if (p === '___')
      return (
        <span className="fc-blank" key={i}>
          ___
        </span>
      )
    return p
  })
}

function loadMarks(key) {
  try {
    const raw = localStorage.getItem(key)
    const value = raw ? JSON.parse(raw) : {}
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function FlashcardDeck({ topic }) {
  const cards = topic.flashcards
  const storeKey = `toeic.flash.${topic.id}`

  const [marks, setMarks] = useState(() => loadMarks(storeKey))
  const [order, setOrder] = useState(() => cards.map((c) => c.id))
  const [pos, setPos] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [filter, setFilter] = useState('all')
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(storeKey, JSON.stringify(marks))
    } catch {
      /* trình duyệt chặn localStorage thì bỏ qua */
    }
  }, [storeKey, marks])

  useEffect(() => {
    return () => {
      if (SPEECH_OK) window.speechSynthesis.cancel()
    }
  }, [])

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])

  const knownCount = cards.filter((c) => marks[c.id] === 'known').length
  const reviewCount = cards.filter((c) => marks[c.id] === 'review').length

  const deck = useMemo(
    () => order.filter((id) => (filter === 'all' ? true : marks[id] === filter)),
    [order, marks, filter]
  )

  const i = deck.length ? Math.min(pos, deck.length - 1) : 0
  const card = deck.length ? byId.get(deck[i]) : null
  const mark = card ? marks[card.id] : undefined

  function stopSpeech() {
    if (SPEECH_OK) window.speechSynthesis.cancel()
    setSpeaking(false)
  }

  function go(delta) {
    if (!deck.length) return
    const next = Math.min(Math.max(i + delta, 0), deck.length - 1)
    if (next === i) return
    setPos(next)
    setFlipped(false)
    stopSpeech()
  }

  function jumpTo(id) {
    const at = deck.indexOf(id)
    if (at < 0) return
    setPos(at)
    setFlipped(false)
    stopSpeech()
  }

  function pickFilter(id) {
    setFilter(id)
    setPos(0)
    setFlipped(false)
    stopSpeech()
  }

  function markCard(kind) {
    if (!card) return
    const nextMarks = { ...marks }
    if (nextMarks[card.id] === kind) delete nextMarks[card.id]
    else nextMarks[card.id] = kind
    setMarks(nextMarks)

    const nextDeck = order.filter((id) => (filter === 'all' ? true : nextMarks[id] === filter))
    const stays = filter === 'all' || nextMarks[card.id] === filter
    const nextPos =
      stays && i < nextDeck.length - 1 ? i + 1 : Math.min(i, Math.max(nextDeck.length - 1, 0))
    setPos(nextPos)
    setFlipped(false)
    stopSpeech()
  }

  function shuffleDeck() {
    setOrder(shuffle(cards.map((c) => c.id)))
    setPos(0)
    setFlipped(false)
    stopSpeech()
  }

  function resetDeck() {
    setOrder(cards.map((c) => c.id))
    setPos(0)
    setFlipped(false)
    setFilter('all')
    stopSpeech()
  }

  function clearMarks() {
    setMarks({})
    setPos(0)
    setFlipped(false)
    setFilter('all')
    stopSpeech()
  }

  function speak() {
    if (!SPEECH_OK || !card) return
    window.speechSynthesis.cancel()
    const utter = new window.SpeechSynthesisUtterance(card.en.replace(/\*\*/g, ''))
    utter.lang = 'en-US'
    utter.rate = 0.9
    utter.onstart = () => setSpeaking(true)
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => setSpeaking(false)
    window.speechSynthesis.speak(utter)
  }

  useEffect(() => {
    function onKey(e) {
      const el = e.target
      const isControl = el && el.closest && el.closest('button, a, input, textarea, select')
      if ((e.key === ' ' || e.key === 'Enter') && isControl) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const pct = deck.length ? Math.round(((i + 1) / deck.length) * 100) : 0

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">
          Thẻ ghi nhớ · {topic.label}
        </div>
        <h1>Flashcard</h1>
        <p className="subtitle">
          {cards.length} thẻ · lật để nhớ, đánh dấu để lần sau ôn đúng chỗ
        </p>
      </div>

      <div className="fc-bar">
        <span className="fc-count">
          {deck.length ? (
            <>
              Thẻ <b>{i + 1}</b> / {deck.length}
            </>
          ) : (
            'Không có thẻ'
          )}
        </span>
        <span className="fc-legend">
          Đã thuộc <b className="ok">{knownCount}</b> · Cần ôn lại{' '}
          <b className="no">{reviewCount}</b>
        </span>
        <button
          className="btn btn-quiet fc-clear"
          onClick={clearMarks}
          disabled={!knownCount && !reviewCount}
        >
          Xóa đánh dấu
        </button>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>

      <div className="filters">
        {FILTERS.map((f) => {
          const n = f.id === 'all' ? cards.length : f.id === 'known' ? knownCount : reviewCount
          return (
            <button
              key={f.id}
              className={`filter ${filter === f.id ? 'on' : ''}`}
              onClick={() => pickFilter(f.id)}
            >
              {f.label}
              <b>{n}</b>
            </button>
          )
        })}
      </div>

      {!card ? (
        <div className="empty fc-empty">
          <p className="empty-title">Chưa có thẻ nào ở đây.</p>
          <p className="empty-text">
            {filter === 'review'
              ? 'Bạn chưa đánh dấu thẻ nào là “Cần ôn lại”. Lật vài thẻ rồi đánh dấu nhé.'
              : 'Bạn chưa đánh dấu thẻ nào là “Đã thuộc”. Cứ làm hết một lượt rồi quay lại.'}
          </p>
          <button className="btn" onClick={() => pickFilter('all')}>
            Xem tất cả thẻ
          </button>
        </div>
      ) : (
        <>
          <div
            className={`fc-card ${flipped ? 'flipped' : ''}`}
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Lật về mặt trước' : 'Lật xem đáp án'}
            onClick={() => setFlipped((f) => !f)}
          >
            <div className="fc-flip">
              <div className="fc-face fc-front" aria-hidden={flipped}>
                <div className="fc-tagrow">
                  <span className={`chip kind-${card.kind}`}>{topic.kindLabel[card.kind]}</span>
                  <span className="fc-side">Mặt trước</span>
                </div>
                <div className="fc-main">
                  <Rich text={card.front} />
                </div>
                <div className="fc-hint">Bấm vào thẻ để xem đáp án</div>
              </div>

              <div className="fc-face fc-back" aria-hidden={!flipped}>
                <div className="fc-tagrow">
                  <span className={`chip kind-${card.kind}`}>{topic.kindLabel[card.kind]}</span>
                  <span className="fc-side">Mặt sau</span>
                </div>

                <p className="fc-answer">
                  <Rich text={card.back} />
                </p>

                <div className="fc-ex">
                  <div className="fc-ex-top">
                    <span className="fc-ex-label">Ví dụ</span>
                    <button
                      className={`fc-say ${speaking ? 'on' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (speaking) stopSpeech()
                        else speak()
                      }}
                      disabled={!SPEECH_OK}
                      tabIndex={flipped ? 0 : -1}
                      title={
                        SPEECH_OK ? 'Nghe phát âm câu ví dụ' : 'Trình duyệt không hỗ trợ đọc tiếng Anh'
                      }
                    >
                      <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 4.6h2L7 2.4v7.2L4 7.4H2z" fill="currentColor" />
                        <path
                          d="M8.7 4.1c.6.5.9 1.2.9 1.9s-.3 1.4-.9 1.9"
                          stroke="currentColor"
                          strokeWidth="1"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                      {!SPEECH_OK ? 'Không hỗ trợ' : speaking ? 'Dừng' : 'Nghe'}
                    </button>
                  </div>
                  <div className="fc-ex-en">
                    <Rich text={card.en} />
                  </div>
                  <div className="fc-ex-vi">→ {card.vi}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="fc-ctrl">
            <button className="btn" onClick={() => go(-1)} disabled={i === 0}>
              ← Trước
            </button>
            <button
              className="btn btn-primary"
              onClick={() => go(1)}
              disabled={i >= deck.length - 1}
            >
              Sau →
            </button>
            <button className="btn" onClick={shuffleDeck}>
              Trộn ngẫu nhiên
            </button>
            <button className="btn" onClick={resetDeck}>
              Đặt lại
            </button>
          </div>

          <div className="fc-marks">
            <button
              className={`fc-mark review ${mark === 'review' ? 'on' : ''}`}
              onClick={() => markCard('review')}
            >
              Cần ôn lại
            </button>
            <button
              className={`fc-mark known ${mark === 'known' ? 'on' : ''}`}
              onClick={() => markCard('known')}
            >
              Đã thuộc
            </button>
          </div>

          <div className="fc-keys">
            <b>Space</b> lật thẻ · <b>←</b> <b>→</b> chuyển thẻ · đánh dấu xong tự sang thẻ sau
          </div>

          <div className="fc-jump">
            <span className="fc-jump-label">Chuyển nhanh</span>
            <div className="fc-dots">
              {deck.map((id, k) => (
                <button
                  key={id}
                  className={`fc-dot ${k === i ? 'now' : ''} ${marks[id] || ''}`}
                  onClick={() => jumpTo(id)}
                  title={`Thẻ ${k + 1}`}
                  aria-label={`Tới thẻ ${k + 1}`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
