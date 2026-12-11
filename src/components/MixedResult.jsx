import { useState } from 'react'
import { passMarkOf } from '../lib/quizEngine.js'
import { statsByTopic } from '../lib/mixEngine.js'
import { badgeOf } from '../lib/badge.js'
import StepExplain from './StepExplain.jsx'

const KEYS = ['A', 'B', 'C', 'D']

const TIP = {
  noun: 'đọc lại mục Vị trí và Đếm được / không đếm được.',
  pronoun: 'đọc lại bảng 7 ngôi và mục Bẫy.',
  adjective: 'đọc lại 7 công thức vị trí và bảng so sánh.',
}

export default function MixedResult({
  banks,
  quiz,
  answers,
  onRetryWrong,
  onNewSet,
  onGoCompare,
  onGoTopic,
}) {
  const total = quiz.length
  const score = quiz.filter((q) => answers[q.id] === q.answer).length
  const pct = Math.round((score / total) * 100)
  const passMark = passMarkOf(total)
  const wrong = quiz.filter((q) => answers[q.id] !== q.answer)
  const stats = statsByTopic(banks, quiz, answers)
  const badge = badgeOf(pct)

  const [onlyWrong, setOnlyWrong] = useState(wrong.length > 0)
  const shown = onlyWrong ? wrong : quiz

  const weakest = stats
    .filter((s) => s.right < s.total)
    .sort((a, b) => a.pct - b.pct)[0]

  return (
    <div className="mix-result">
      <div className="mix-result-top">
        <span className="mix-big">{score}</span>
        <span className="mix-denom">/ {total} câu</span>
        <span className="mix-pct">{pct}% đúng</span>
      </div>

      <div className={`badge badge-${badge.tone}`}>
        <span className="badge-tag">{badge.tag}</span>
        <span className="badge-line">{badge.line}</span>
      </div>

      <div className="mix-label">Theo từng chủ đề</div>
      <div className="breakdown">
        {stats.map((s) => (
          <div className="bd-row" key={s.id}>
            <span className="bd-label">{s.label}</span>
            <span className="bd-val">
              {s.right}/{s.total}
            </span>
            <span className="bd-bar">
              <span style={{ width: `${s.pct}%` }} />
            </span>
          </div>
        ))}
      </div>

      {weakest && (
        <div className="weak">
          <span className="weak-label">Yếu nhất</span>
          <span className="weak-text">
            {weakest.label} — {TIP[weakest.id]}
          </span>
          <button className="btn" onClick={() => onGoTopic(weakest.id)}>
            Mở bài {weakest.label} →
          </button>
        </div>
      )}

      <div className="result-bar">
        <span>
          <b>{wrong.length}</b> câu sai · mốc đạt {passMark}/{total}
        </span>
        <button
          className={`filter ${onlyWrong ? 'on' : ''}`}
          onClick={() => setOnlyWrong(!onlyWrong)}
        >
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
        const n = quiz.indexOf(q) + 1
        return (
          <article className="mix-item" key={q.id}>
            <div className="mix-item-head">
              <span className={`mix-n ${ok ? 'ok' : 'bad'}`}>{n}</span>
              <span className="topic-tag">{q.topicLabel}</span>
              <span className="case-tag">{q.caseTag}</span>
              <span className={`verdict ${ok ? 'ok' : 'no'}`}>{ok ? 'Đúng' : 'Sai'}</span>
            </div>

            <div className="mix-pick">
              {ok ? (
                <>
                  Bạn chọn <b className="yes">({KEYS[picked]}) {q.options[picked]}</b> — đúng
                </>
              ) : (
                <>
                  Bạn chọn <b className="no">({KEYS[picked]}) {q.options[picked]}</b> · Đáp án{' '}
                  <b className="yes">({KEYS[q.answer]}) {q.options[q.answer]}</b>
                </>
              )}
            </div>

            <StepExplain q={q} />
          </article>
        )
      })}

      <div className="lesson-foot">
        <button className="btn btn-quiet" onClick={onGoCompare}>
          Xem lại đối chiếu
        </button>
        {wrong.length > 0 ? (
          <>
            <button className="btn btn-quiet" onClick={onNewSet}>
              Bộ đề khác
            </button>
            <button className="btn btn-primary" onClick={() => onRetryWrong(wrong)}>
              Làm lại {wrong.length} câu sai →
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onNewSet}>
            Bộ đề khác →
          </button>
        )}
      </div>
    </div>
  )
}
