import { useEffect, useState } from 'react'
import { buildQuiz, passMarkOf } from '../lib/quizEngine.js'
import QuizResult from './QuizResult.jsx'

const KEYS = ['A', 'B', 'C', 'D']
const PRESETS = [10, 15, 20]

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

export default function RandomQuizGenerator({ topic, onWrong, onGoWrong }) {
  const bank = topic.questions
  const caseCount = new Set(bank.map((q) => q.caseTag)).size

  const [size, setSize] = useState(Math.min(10, bank.length))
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
    setQuiz(buildQuiz(bank, count))
    setAnswers({})
    setIdx(0)
    setDone(false)
  }

  function pick(i) {
    if (answers[q.id] !== undefined) return
    setAnswers((a) => ({ ...a, [q.id]: i }))
    if (i !== q.answer) onWrong({ ...q, chosen: i })
  }

  function next() {
    if (idx < quiz.length - 1) {
      setIdx(idx + 1)
    } else {
      setDone(true)
    }
  }

  useEffect(() => {
    function onKey(e) {
      if (!quiz || done) return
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
      <div className="page page-enter">
        <div className="page-head">
          <div className="eyebrow">
            Luyện tập · {topic.label}
          </div>
          <h1>Tạo đề ngẫu nhiên</h1>
          <p className="subtitle">
            {bank.length} câu trong ngân hàng · {caseCount} trường hợp
          </p>
        </div>

        <div className="setup">
          <div className="setup-label">Số câu mỗi đề</div>
          <div className="size-opts">
            {PRESETS.filter((n) => n <= bank.length).map((n) => (
              <button
                key={n}
                className={`size-opt ${size === n ? 'on' : ''}`}
                onClick={() => setSize(n)}
              >
                <b>{n}</b>
                <span>câu</span>
              </button>
            ))}
            <button
              className={`size-opt ${size === bank.length ? 'on' : ''}`}
              onClick={() => setSize(bank.length)}
            >
              <b>Tất cả</b>
              <span>{bank.length} câu</span>
            </button>
          </div>

          <button className="btn btn-primary setup-go" onClick={() => start(size)}>
            Tạo đề ngẫu nhiên →
          </button>

          <p className="setup-note">
            Mỗi lần tạo, thứ tự câu và thứ tự A/B/C/D đều đổi. Đề được chọn rải đều các trường hợp
            trong bài, không dồn vào một dạng. Mốc đạt là 80% số câu.
          </p>
        </div>
      </div>
    )
  }

  /* ---------- kết quả ---------- */

  if (done) {
    return (
      <QuizResult
        topic={topic}
        quiz={quiz}
        answers={answers}
        onRetrySame={() => start(quiz.length)}
        onNewSet={() => start(quiz.length)}
        onGoWrong={onGoWrong}
      />
    )
  }

  /* ---------- làm bài ---------- */

  const progress = Math.round(((idx + (answered ? 1 : 0)) / quiz.length) * 100)
  const passMark = passMarkOf(quiz.length)

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">
          Luyện tập · {topic.label} · {quiz.length} câu
        </div>
        <h1>
          Câu {idx + 1}/{quiz.length}
        </h1>
        <p className="subtitle">
          Đúng {score} · Sai {wrongCount} · Mốc đạt {passMark}
        </p>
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
            <span className={`chip kind-${q.kind}`}>{topic.kindLabel[q.kind]}</span>
            <span className={`chip chip-${q.errorType}`}>{topic.errLabel[q.errorType]}</span>
            <span className="case-tag">{q.caseTag}</span>
            <span className={`verdict ${ok ? 'ok' : 'no'}`}>{ok ? 'Đúng' : 'Sai'}</span>
          </div>
          <p className="explain-why">{q.explanation}</p>
          <div className="explain-full">
            <div className="explain-en">{q.en.replace('___', q.options[q.answer])}</div>
            <div className="explain-vi">→ {q.vi}</div>
          </div>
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
