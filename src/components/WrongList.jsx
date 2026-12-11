import { useState } from 'react'

export default function WrongList({ topic, items, onRemove, onClear, onGoQuiz }) {
  const [filter, setFilter] = useState('all')
  const errKeys = Object.keys(topic.errLabel)

  const counts = errKeys.reduce((acc, k) => {
    acc[k] = items.filter((i) => i.errorType === k).length
    return acc
  }, {})

  const shown = filter === 'all' ? items : items.filter((i) => i.errorType === filter)

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">
          Ôn tập · {topic.label} · Câu đã sai
        </div>
        <h1>Ôn lỗi</h1>
        <p className="subtitle">Lọc theo loại lỗi để sửa đúng chỗ</p>
      </div>

      {items.length === 0 ? (
        <div className="empty">
          <p className="empty-title">Chưa có câu nào.</p>
          <p className="empty-text">Câu nào làm sai trong phần luyện tập sẽ tự động vào đây.</p>
          <button className="btn btn-primary" onClick={onGoQuiz}>
            Vào luyện tập →
          </button>
        </div>
      ) : (
        <>
          <div className="notebook-bar">
            <span>
              <b>{items.length}</b> câu cần ôn
            </span>
            <button className="btn btn-quiet" onClick={onClear}>
              Xóa tất cả
            </button>
          </div>

          <div className="filters">
            <button
              className={`filter ${filter === 'all' ? 'on' : ''}`}
              onClick={() => setFilter('all')}
            >
              Tất cả <b>{items.length}</b>
            </button>
            {errKeys
              .filter((k) => counts[k] > 0)
              .map((k) => (
                <button
                  key={k}
                  className={`filter ${filter === k ? 'on' : ''}`}
                  onClick={() => setFilter(k)}
                >
                  {topic.errLabel[k]} <b>{counts[k]}</b>
                </button>
              ))}
          </div>

          {shown.length === 0 && (
            <p className="empty-text" style={{ padding: '24px 0' }}>
              Không có câu nào thuộc loại lỗi này.
            </p>
          )}

          {shown.map((it) => (
            <div className="note-item" key={it.id}>
              <span className="note-idx">{it.id}</span>
              <div className="note-body">
                <div className="note-chips">
                  <span className={`chip kind-${it.kind}`}>{topic.kindLabel[it.kind]}</span>
                  <span className={`chip chip-${it.errorType}`}>{topic.errLabel[it.errorType]}</span>
                  <span className="case-tag">{it.caseTag}</span>
                </div>
                <div className="note-sent">{it.en.replace('___', it.options[it.answer])}</div>
                <div className="note-vi">→ {it.vi}</div>
                <div className="note-why">
                  Bạn chọn <b className="no">{it.options[it.chosen]}</b>. Đáp án đúng là{' '}
                  <b className="yes">{it.options[it.answer]}</b>. {it.explanation}
                </div>
              </div>
              <button className="note-act" onClick={() => onRemove(it.id)}>
                Đã hiểu
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
