const KEYS = ['A', 'B', 'C', 'D']

function Question({ d }) {
  const parts = d.sentence.split('___')
  return (
    <div className="item-sent">
      {parts[0]}
      <span className="blank">{d.options[d.answer]}</span>
      {parts[1]}
    </div>
  )
}

export default function DemoPage({ topic, onGoQuiz }) {
  const demos = topic.demos || []

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">
          {topic.label} · Làm mẫu
        </div>
        <h1>{demos.length} câu làm mẫu</h1>
        <p className="subtitle">Đọc cách nghĩ, rồi hãy làm bài</p>
      </div>

      <div className="directions">
        <div className="directions-label">Directions</div>
        <p>{topic.directions}</p>
        <p className="directions-vi">{topic.directionsVi}</p>
      </div>

      <div className="prose">
        <p>
          {demos.length} câu dưới đây phủ {demos.length} trường hợp hay ra thi. Mỗi câu đi qua các
          bước giống nhau. Đọc hết rồi mới vào phần luyện tập.
        </p>
      </div>

      {demos.map((d) => (
        <div className="demo" key={d.n}>
          <div className="demo-head">
            <span className="demo-n">Ví dụ {String(d.n).padStart(2, '0')}</span>
            <span className="demo-case">{d.case}</span>
          </div>

          <Question d={d} />
          <div className="item-vi">→ {d.vi}</div>

          <div className="demo-opts">
            {d.options.map((o, i) => (
              <span key={i} className={`demo-opt ${i === d.answer ? 'on' : ''}`}>
                <span className="demo-key">({KEYS[i]})</span>
                {o}
              </span>
            ))}
          </div>

          <div className="demo-steps">
            {d.steps.map((s, i) => (
              <div className="demo-step" key={i}>
                <span className="demo-step-n">Bước {i + 1}</span>
                <span>{s}</span>
              </div>
            ))}
          </div>

          <div className="demo-answer">
            <span className="demo-rule">{d.rule}</span>
            <span className="demo-final">
              Đáp án ({KEYS[d.answer]}) {d.options[d.answer]}
            </span>
          </div>
        </div>
      ))}

      <div className="lesson-foot">
        <span />
        <button className="btn btn-primary" onClick={onGoQuiz}>
          Hiểu rồi, làm {topic.questions.length} câu →
        </button>
      </div>
    </div>
  )
}
