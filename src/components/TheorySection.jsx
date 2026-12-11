import { Fragment, useState } from 'react'
import { sectionsOf } from '../lib/sections.js'

function hl(text) {
  return String(text)
    .split(/(\*\*[^*]+\*\*)/g)
    .map((p, i) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <mark className="hl" key={i}>
          {p.slice(2, -2)}
        </mark>
      ) : (
        p
      )
    )
}

function Formula({ text }) {
  const parts = String(text).split('[ ___ ]')
  return (
    <span className="formula-cell">
      {parts.map((p, i) => (
        <Fragment key={i}>
          {p}
          {i < parts.length - 1 && <span className="slot">___</span>}
        </Fragment>
      ))}
    </span>
  )
}

function Cell({ text }) {
  return String(text).includes('[ ___ ]') ? <Formula text={text} /> : hl(text)
}

function Table({ head, rows, cls, hints }) {
  return (
    <div className="tbl-wrap">
      <table className={`tbl ${cls || ''}`}>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>
                {h}
                {hints && hints[i] ? <span className="th-hint">{hints[i]}</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>
                  <Cell text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function RenderBlock({ b, errLabel }) {
  switch (b.t) {
    case 'lead':
      return <p className="block-lead">{b.v}</p>

    case 'note':
      return <div className="block-note">{b.v}</div>

    case 'formula':
      return <div className="formula">{b.v}</div>

    case 'table':
      return <Table head={b.head} rows={b.rows} cls={b.cls} hints={b.hints} />

    case 'struct':
      return (
        <div className="struct">
          <div className="struct-name">{b.name}</div>
          <div className="struct-vi">{b.vi}</div>
          <div className="struct-ex">{hl(b.ex)}</div>
          {b.note && <div className="struct-note">{b.note}</div>}
        </div>
      )

    case 'trap':
      return (
        <div className="trap">
          <div className="trap-head">
            <span className={`chip chip-${b.type}`}>{errLabel[b.type]}</span>
            <span className="trap-title">{b.title}</span>
          </div>
          <div className="trap-lines">
            <div className="trap-line bad">
              <span className="trap-tag">Sai</span>
              <span>{b.wrong}</span>
            </div>
            <div className="trap-line good">
              <span className="trap-tag">Đúng</span>
              <span>{b.right}</span>
            </div>
          </div>
          <div className="trap-why">{b.why}</div>
        </div>
      )

    case 'example':
      return (
        <div className="ex">
          <div className="ex-en">{hl(b.en)}</div>
          <div className="ex-vi">{b.vi}</div>
          {b.tag && <div className="ex-tag">{b.tag}</div>}
        </div>
      )

    default:
      return null
  }
}

export default function TheorySection({ topic, onGoQuiz }) {
  const [activeId, setActiveId] = useState(topic.groups[0].id)
  const g = topic.groups.find((x) => x.id === activeId) || topic.groups[0]
  const sections = sectionsOf(g)

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">
          Lý thuyết · {topic.label} · {topic.groups.length} mảng
        </div>
        <h1>{topic.label}</h1>
        <p className="subtitle">{topic.subtitle}</p>
      </div>

      {topic.master && (
        <section className="master">
          <div className="master-label">{topic.master.label}</div>
          <Table
            head={topic.master.head}
            rows={topic.master.rows}
            hints={topic.master.hints}
            cls="master-tbl"
          />
        </section>
      )}

      <div className="tabs" role="tablist">
        {topic.groups.map((x) => (
          <button
            key={x.id}
            role="tab"
            aria-selected={activeId === x.id}
            className={`tab ${activeId === x.id ? 'on' : ''}`}
            onClick={() => setActiveId(x.id)}
          >
            <span className="tab-n">{x.n}</span>
            <span className="tab-t">{x.title}</span>
          </button>
        ))}
      </div>

      <div className="group" key={g.id}>
        <div className="group-head">
          <div className="group-n">Mảng {g.n}</div>
          <div className="group-title">{g.title}</div>
          <div className="group-en">{g.en}</div>
          <p className="group-gist">{g.gist}</p>
        </div>

        {g.table && <Table head={g.table.head} rows={g.table.rows} />}

        {sections.map((s, i) => (
          <section className={`block block-${s.tone}`} key={i}>
            <div className="block-label">
              <span className="block-mark" />
              {s.label}
            </div>
            {s.blocks.map((b, j) => (
              <RenderBlock key={j} b={b} errLabel={topic.errLabel} />
            ))}
          </section>
        ))}
      </div>

      <div className="lesson-foot">
        <span className="kbd-hint">Đọc xong các mảng rồi làm bài</span>
        <button className="btn btn-primary" onClick={onGoQuiz}>
          Làm {topic.questions.length} câu →
        </button>
      </div>
    </div>
  )
}
