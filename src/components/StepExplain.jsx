import { neighbors } from '../lib/explain.js'

/**
 * Khung giải thích 3 bước dùng chung cho cả lúc làm bài và trang kết quả:
 *   1. Nhìn từ trước / sau chỗ trống
 *   2. Chốt loại từ + công thức
 *   3. Dịch nghĩa câu
 */
export default function StepExplain({ q }) {
  const { before, after } = neighbors(q.en)
  const full = q.en.replace('___', q.options[q.answer])

  return (
    <div className="steps">
      <div className="step">
        <span className="step-n">1</span>
        <div className="step-body">
          <div className="step-label">Nhìn hai bên chỗ trống</div>
          <div className="step-line">
            <span className="step-word">{before}</span>
            <span className="slot">___</span>
            <span className="step-word">{after}</span>
          </div>
        </div>
      </div>

      <div className="step">
        <span className="step-n">2</span>
        <div className="step-body">
          <div className="step-label">Chốt loại từ</div>
          <div className="step-chips">
            <b className="step-topic">{q.topicLabel}</b>
            <span className="case-tag">{q.caseTag}</span>
          </div>
          <p className="step-text">{q.explanation}</p>
        </div>
      </div>

      <div className="step">
        <span className="step-n">3</span>
        <div className="step-body">
          <div className="step-label">Dịch nghĩa câu</div>
          <div className="explain-en">{full}</div>
          <div className="explain-vi">→ {q.vi}</div>
        </div>
      </div>
    </div>
  )
}
