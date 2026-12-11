import { useEffect, useMemo, useState } from 'react'
import { topics } from '../data/topics.js'
import { buildMixedQuiz } from '../lib/mixEngine.js'
import { passMarkOf, shuffleOptions } from '../lib/quizEngine.js'
import StepExplain from './StepExplain.jsx'
import MixedResult from './MixedResult.jsx'

const SIZES = [10, 15, 20]
const KEYS = ['A', 'B', 'C', 'D']

function Blank({ text, filled, state }) {
  const parts = text.split('___')
  return (
    <div className="item-sent">
      {parts[0]}
      <span className={`blank ${state || ''}`}>{filled || '\u00a0'}</span>
      {parts[1]}
    </div>
  )
}

export default function MixedQuiz({ onGoTopic, onGoCompare, onWrong, active = true }) {
  /* Gắn thêm chủ đề vào từng câu và đổi id thành duy nhất:
     ba ngân hàng đều đánh số từ 1 nên nếu giữ id gốc sẽ đè lên nhau. */
  const banks = useMemo(
    () =>
      topics.map((t) => ({
        id: t.id,
        label: t.label,
        questions: t.questions.map((q) => ({
          ...q,
          origId: q.id,
          id: `${t.id}-${q.id}`,
          topicId: t.id,
          topicLabel: t.label,
          kindText: t.kindLabel[q.kind],
          errText: t.errLabel[q.errorType],
        })),
      })),
    []
  )

  const bankSize = banks.reduce((sum, b) => sum + b.questions.length, 0)

  const [size, setSize] = useState(10)
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState(false)

  const q = quiz ? quiz[idx] : null
  const picked = q ? answers[q.id] : undefined
  const answered = picked !== undefined
  const ok = answered && picked === q.answer

  const score = quiz ? quiz.filter((x) => answers[x.id] === x.answer).length : 0
  const wrongCount = quiz ? Object.keys(answers).length - score : 0

  function start(count) {
    setQuiz(buildMixedQuiz(banks, count))
    setAnswers({})
    setIdx(0)
    setDone(false)
  }

  function startWith(list) {
    setQuiz(list.map(shuffleOptions))
    setAnswers({})
    setIdx(0)
    setDone(false)
  }

  function pick(i) {
    if (answers[q.id] !== undefined) return
    setAnswers((a) => ({ ...a, [q.id]: i }))
    if (i !== q.answer) onWrong(q.topicId, { ...q, id: q.origId, chosen: i })
  }

  function next() {
    if (idx < quiz.length - 1) setIdx(idx + 1)
    else setDone(true)
  }

  useEffect(() => {
    function onKey(e) {
      if (!active || !quiz || done) return
      const el = e.target
      const isControl = el && el.closest && el.closest('button, a, input, textarea, select')
      if (isControl) return
      const n = Number(e.key)
      if (n >= 1 && n <= 4 && !answered) pick(n - 1)
      if (e.key === 'Enter' && answered) {
        e.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  /* ---------- chọn số câu ---------- */

  if (!quiz) {
    return (
      <div className="setup">
        <div className="setup-label">Số câu mỗi đề</div>
        <div className="size-opts">
          {SIZES.map((n) => (
            <button
              key={n}
              className={`size-opt ${size === n ? 'on' : ''}`}
              onClick={() => setSize(n)}
            >
              <b>{n}</b>
              <span>câu</span>
            </button>
          ))}
        </div>

        <button className="btn btn-primary setup-go" onClick={() => start(size)}>
          Tạo đề trộn 3 chủ đề →
        </button>

        <p className="setup-note">
          Lấy từ {bankSize} câu của cả ba bài. Mỗi đề chia đều cho Đại từ · Danh từ · Tính từ, trong
          từng bài vẫn rải đều các dạng bẫy, và thứ tự A/B/C/D đổi mỗi lần tạo.
        </p>
      </div>
    )
  }

  /* ---------- kết quả ---------- */

  if (done) {
    return (
      <MixedResult
        banks={banks}
        quiz={quiz}
        answers={answers}
        onRetryWrong={startWith}
        onNewSet={() => start(quiz.length)}
        onGoCompare={onGoCompare}
        onGoTopic={onGoTopic}
      />
    )
  }

  /* ---------- làm bài ---------- */

  const progress = Math.round(((idx + (answered ? 1 : 0)) / quiz.length) * 100)
  const passMark = passMarkOf(quiz.length)

  return (
    <div>
      <div className="mix-bar">
        <span className="mix-count">
          Câu <b>{idx + 1}</b> / {quiz.length}
        </span>
        <span className="mix-live">
          Đúng {score} · Sai {wrongCount} · Mốc đạt {passMark}
        </span>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="strip" style={{ gridTemplateColumns: `repeat(${quiz.length}, 1fr)` }}>
        {quiz.map((x, i) => {
          const a = answers[x.id]
          let cls = ''
          if (a !== undefined) cls = a === x.answer ? 'ok' : 'bad'
          else if (i === idx) cls = 'now'
          return <i key={x.id} className={cls} />
        })}
      </div>

      <div className="item">
        <span className="item-n">{idx + 1}.</span>
        <div className="item-body">
          <Blank
            text={q.en}
            filled={answered ? q.options[picked] : ''}
            state={answered ? (ok ? 'ok' : 'bad') : ''}
          />
          <div className="item-vi">
            {answered ? `→ ${q.vi}` : 'Nghĩa tiếng Việt hiện sau khi chọn đáp án'}
          </div>
        </div>
      </div>

      <div className="opts">
        {q.options.map((opt, i) => {
          let cls = 'opt'
          if (answered) {
            if (i === q.answer) cls += ' correct'
            else if (i === picked) cls += ' wrong'
            else cls += ' dim'
          }
          return (
            <button key={i} className={cls} onClick={() => pick(i)} disabled={answered}>
              <span className="bubble">{KEYS[i]}</span>
              {opt}
            </button>
          )
        })}
      </div>

      {answered && (
        <div className="explain">
          <div className="explain-top">
            <span className="topic-tag">{q.topicLabel}</span>
            <span className={`chip kind-${q.kind}`}>{q.kindText}</span>
            <span className={`chip chip-${q.errorType}`}>{q.errText}</span>
            <span className={`verdict ${ok ? 'ok' : 'no'}`}>{ok ? 'Đúng' : 'Sai'}</span>
          </div>
          <StepExplain q={q} />
        </div>
      )}

      <div className="q-foot">
        <span className="kbd-hint">
          {answered ? (
            <>
              Nhấn <b>Enter</b> để tiếp tục
            </>
          ) : (
            <>
              Nhấn <b>1</b>–<b>4</b> để chọn nhanh
            </>
          )}
        </span>
        <button className="btn btn-primary" onClick={next} disabled={!answered}>
          {idx === quiz.length - 1 ? 'Xem kết quả' : 'Câu tiếp'} →
        </button>
      </div>
    </div>
  )
}
