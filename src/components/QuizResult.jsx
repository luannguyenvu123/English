import { useState } from 'react'
import { passMarkOf } from '../lib/quizEngine.js'
import { badgeOf } from '../lib/badge.js'

export default function QuizResult({ topic, quiz, answers, onRetrySame, onNewSet, onGoWrong }) {
  const total = quiz.length
  const score = quiz.filter((q) => answers[q.id] === q.answer).length
  const pct = Math.round((score / total) * 100)
  const passMark = passMarkOf(total)
  const pass = score >= passMark
  const wrong = quiz.filter((q) => answers[q.id] !== q.answer)

  const [onlyWrong, setOnlyWrong] = useState(wrong.length > 0)
  const shown = onlyWrong ? wrong : quiz
  const badge = badgeOf(pct)

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">Kết quả · {topic.label}</div>
        <h1>Xong {total} câu</h1>
        <p className="subtitle">Score report</p>
      </div>

      <div className={`badge badge-${badge.tone}`}>
        <span className="badge-tag">{badge.tag}</span>
        <span className="badge-line">{badge.line}</span>
      </div>

      <div className="score-block">
        <span className="score-num">{score}</span>
        <span className="score-denom">/ {total} câu</span>
        <span className="score-pct">{pct}% đúng</span>
      </div>

      <div className={`pass-line ${pass ? 'ok' : 'no'}`}>
        <span className="pass-mark">{pass ? 'Đạt mốc' : 'Chưa đạt mốc'}</span>
        <span>
          Mốc đạt là {passMark}/{total} câu (80%). Bạn đúng {score} câu.
        </span>
      </div>

      <div className="result-bar">
        <span>
          <b>{wrong.length}</b> câu sai
        </span>
        <button className={`filter ${onlyWrong ? 'on' : ''}`} onClick={() => setOnlyWrong(!onlyWrong)}>
          {onlyWrong ? 'Xem cả bộ' : 'Chỉ xem câu sai'}
        </button>
      </div>

      {shown.length === 0 && (
        <p className="empty-text" style={{ padding: '24px 0' }}>
          Không có câu sai nào trong bộ này.
        </p>
      )}

      {shown.map((q) => {
        const picked = answers[q.id]
        const ok = picked === q.answer
        return (
          <div className="review-row" key={q.id}>
            <span className={`review-n ${ok ? 'ok' : 'bad'}`}>{q.id}</span>
            <div className="review-body">
              <div className="note-chips">
                <span className={`chip kind-${q.kind}`}>{topic.kindLabel[q.kind]}</span>
                <span className={`chip chip-${q.errorType}`}>{topic.errLabel[q.errorType]}</span>
                <span className="case-tag">{q.caseTag}</span>
              </div>
              <div className="review-sent">{q.en.replace('___', q.options[q.answer])}</div>
              <div className="review-meta">
                {ok ? (
                  <span className="yes">Đúng</span>
                ) : (
                  <>
                    <span className="no">{picked === undefined ? 'bỏ trống' : q.options[picked]}</span>
                    {' → '}
                    <span className="yes">{q.options[q.answer]}</span>
                  </>
                )}
                {' · '}
                {q.explanation}
              </div>
              <div className="review-vi">→ {q.vi}</div>
            </div>
          </div>
        )
      })}

      <div className="lesson-foot">
        <button className="btn btn-quiet" onClick={onGoWrong}>
          Mở sổ lỗi
        </button>
        <button className="btn btn-quiet" onClick={onRetrySame}>
          Làm lại bộ này
        </button>
        <button className="btn btn-primary" onClick={onNewSet}>
          Đổi bộ câu khác →
        </button>
      </div>
    </div>
  )
}
