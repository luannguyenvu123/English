import { Fragment, useState } from 'react'
import { compareCols, compareRows, sharedExample, pairs, takeaways } from '../data/mixReview.js'
import MixedQuiz from './MixedQuiz.jsx'

const RE = /(\*\*[^*]+\*\*|\[\s*___\s*\])/g

function inline(text) {
  return String(text)
    .split(RE)
    .map((p, i) => {
      if (p.startsWith('**') && p.endsWith('**'))
        return (
          <mark className="hl" key={i}>
            {p.slice(2, -2)}
          </mark>
        )
      if (/^\[\s*___\s*\]$/.test(p))
        return (
          <span className="slot" key={i}>
            ___
          </span>
        )
      return p
    })
}

/* Giữ xuống dòng trong ô bảng, vẫn tô được **đậm** và ô [ ___ ]. */
function Cell({ text }) {
  const lines = String(text).split('\n')
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(line)}
        </Fragment>
      ))}
    </>
  )
}

function Table({ head, rows }) {
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{inline(cell)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function WrongRight({ wrong, right }) {
  return (
    <div className="trap-lines">
      <div className="trap-line bad">
        <span className="trap-tag">Sai</span>
        <span>{wrong}</span>
      </div>
      <div className="trap-line good">
        <span className="trap-tag">Đúng</span>
        <span>{right}</span>
      </div>
    </div>
  )
}

function Tree({ steps }) {
  return (
    <ol className="tree">
      {steps.map((s) => (
        <li className="tree-step" key={s.n}>
          <span className="tree-n">{s.n}</span>
          <div className="tree-body">
            <div className="tree-q">{s.q}</div>
            <div className="tree-a">{s.a}</div>
            <div className="tree-ex">{inline(s.ex)}</div>
          </div>
        </li>
      ))}
    </ol>
  )
}

function PairCard({ p }) {
  return (
    <article className="pair">
      <div className="pair-head">
        <span className="pair-n">{p.n}</span>
        <h3 className="pair-title">{p.title}</h3>
      </div>
      <p className="pair-core">{p.core}</p>

      {p.steps && <Tree steps={p.steps} />}

      {p.table && <Table head={p.table.head} rows={p.table.rows} />}

      {p.rule && <div className="pair-rule">{p.rule}</div>}

      {p.items && (
        <div className="suf-list">
          {p.items.map((it) => (
            <div className="suf" key={it.suffix}>
              <span className="suf-tag">{it.suffix}</span>
              <div className="suf-rows">
                <div className="suf-row">
                  <span className="suf-k">Danh từ</span>
                  <span>{it.noun}</span>
                </div>
                <div className="suf-row">
                  <span className="suf-k">Tính từ</span>
                  <span>{it.adj}</span>
                </div>
              </div>
              <div className="suf-how">{it.how}</div>
            </div>
          ))}
        </div>
      )}

      {p.checklist && (
        <>
          <div className="pair-label">Nhìn vị trí, đừng nhìn đuôi</div>
          <Table head={p.checklist.head} rows={p.checklist.rows} />
        </>
      )}

      {p.singular && <div className="pair-callout">{p.singular}</div>}

      {(p.traps || p.wrong) && (
        <div className="pair-traps">
          {p.traps
            ? p.traps.map((t, i) => <WrongRight key={i} wrong={t.wrong} right={t.right} />)
            : <WrongRight wrong={p.wrong} right={p.right} />}
        </div>
      )}

      {p.why && <div className="pair-why">{p.why}</div>}
    </article>
  )
}

function CompareSection({ onStart }) {
  return (
    <div>
      <div className="cmp">
        <div className="cmp-row cmp-head">
          <div className="cmp-key">Tiêu chí</div>
          {compareCols.map((c) => (
            <div className="cmp-col" key={c.id}>
              <b>{c.label}</b>
              <span>{c.en}</span>
            </div>
          ))}
        </div>

        {compareRows.map((row) => (
          <div className="cmp-row" key={row.label}>
            <div className="cmp-key">{row.label}</div>
            {row.cells.map((cell, i) => (
              <div className="cmp-cell" key={i}>
                <span className="cmp-tag">{compareCols[i].label}</span>
                <Cell text={cell} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="ex3">
        <div className="mix-label">Một câu có cả ba</div>
        <div className="ex3-sent">
          <Cell text={sharedExample.en} />
        </div>
        <div className="ex3-vi">→ {sharedExample.vi}</div>

        <div className="ex3-parts">
          {sharedExample.parts.map((part) => (
            <div className="ex3-part" key={part.word}>
              <div className="ex3-part-top">
                <span className="ex3-word">{part.word}</span>
                <span className="topic-tag">{part.type}</span>
              </div>
              <div className="ex3-why">{part.why}</div>
            </div>
          ))}
        </div>

        <p className="ex3-test">{sharedExample.test}</p>
      </div>

      <section className="puzzle">
        <div className="puzzle-head">
          <div className="mix-label">Góc gỡ rối</div>
          <div className="puzzle-title">Bốn chỗ hay lộn chéo nhất</div>
        </div>
        {pairs.map((p) => (
          <PairCard key={p.id} p={p} />
        ))}
      </section>

      <div className="takeaway">
        <div className="takeaway-label">Ba câu chốt</div>
        <ol>
          {takeaways.map((t, i) => (
            <li key={i}>
              <Cell text={t} />
            </li>
          ))}
        </ol>
      </div>

      <div className="lesson-foot">
        <span className="kbd-hint">Đọc xong thì làm thử một đề trộn</span>
        <button className="btn btn-primary" onClick={onStart}>
          Luyện 10 câu trộn →
        </button>
      </div>
    </div>
  )
}

export default function ReviewPage({ onGoTopic, onWrong }) {
  const [tab, setTab] = useState('compare')

  return (
    <div className="page page-enter">
      <div className="page-head">
        <div className="eyebrow">Tổng ôn · 3 chủ đề</div>
        <h1>Chống nhầm lẫn</h1>
        <p className="subtitle">Danh từ · Đại từ · Tính từ — nhìn vị trí, đừng đoán theo đuôi</p>
      </div>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'compare'}
          className={`tab ${tab === 'compare' ? 'on' : ''}`}
          onClick={() => setTab('compare')}
        >
          <span className="tab-n">1</span>
          <span className="tab-t">Đối chiếu</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === 'quiz'}
          className={`tab ${tab === 'quiz' ? 'on' : ''}`}
          onClick={() => setTab('quiz')}
        >
          <span className="tab-n">2</span>
          <span className="tab-t">Luyện trộn</span>
        </button>
      </div>

      {/* Giữ cả hai cùng mount để đang làm dở mà đổi tab không mất bài */}
      <div style={{ display: tab === 'compare' ? '' : 'none' }}>
        <CompareSection onStart={() => setTab('quiz')} />
      </div>
      <div style={{ display: tab === 'quiz' ? '' : 'none' }}>
        <MixedQuiz
          active={tab === 'quiz'}
          onGoCompare={() => setTab('compare')}
          onGoTopic={onGoTopic}
          onWrong={onWrong}
        />
      </div>
    </div>
  )
}
