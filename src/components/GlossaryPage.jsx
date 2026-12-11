import { glossaryList } from '../data/glossary.js'

export default function GlossaryPage({ onGoLesson }) {
  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">Nền tảng · Thuật ngữ</div>
        <h1>Thuật ngữ ngữ pháp</h1>
        <p className="subtitle">Grammar terms</p>
      </div>

      <div className="prose" style={{ marginTop: 22 }}>
        <p>
          Đề và lời giải dùng nhiều từ mà sách không giải thích. Ví dụ: “sau giới từ dùng tân ngữ” —
          nhưng giới từ là gì thì không ai nói.
        </p>
        <p>
          Mười bốn từ dưới đây là đủ để đọc hiểu phần lý thuyết và lời giải trong app. Chỗ nào chưa
          rõ thì mở lại trang này.
        </p>
      </div>

      <div style={{ marginTop: 8 }}>
        {glossaryList.map((g) => (
          <div className="gterm" key={g.id}>
            <div className="gterm-head">
              <span className="gterm-name">{g.term}</span>
              <span className="gterm-en">{g.en}</span>
            </div>
            <p className="gterm-def">{g.short}</p>

            {g.chips && (
              <div className="gterm-group">
                <div className="gterm-group-label">{g.chipsLabel}</div>
                <div className="gterm-chips">
                  {g.chips.map((c) => (
                    <span key={c}>{c}</span>
                  ))}
                </div>
              </div>
            )}

            {g.detail &&
              g.detail.map((d) => (
                <div className="gterm-group" key={d.label}>
                  <div className="gterm-group-label">{d.label}</div>
                  <div className="gterm-group-items">{d.items}</div>
                </div>
              ))}

            {g.note && <div className="gterm-note">{g.note}</div>}
          </div>
        ))}
      </div>

      <div className="lesson-foot">
        <span />
        <button className="btn btn-primary" onClick={onGoLesson}>
          Vào bài 01 →
        </button>
      </div>
    </div>
  )
}
