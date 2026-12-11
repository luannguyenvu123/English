/**
 * Tách câu quanh chỗ trống và lấy từ đứng ngay trước / ngay sau.
 * Dùng cho bước 1 của phần giải thích: "nhìn hai bên chỗ trống thấy gì".
 */

function lastWord(text) {
  const trimmed = String(text).replace(/[^A-Za-z'\u2019-]+$/, '')
  const m = trimmed.match(/([A-Za-z][A-Za-z'\u2019-]*)$/)
  return m ? m[1] : ''
}

function firstWord(text) {
  const trimmed = String(text).replace(/^[^A-Za-z]+/, '')
  const m = trimmed.match(/^([A-Za-z][A-Za-z'\u2019-]*)/)
  return m ? m[1] : ''
}

export function neighbors(sentence) {
  const s = String(sentence)
  const at = s.indexOf('___')
  if (at === -1) return { before: '—', after: '—' }
  const left = s.slice(0, at)
  const right = s.slice(at + 3)
  return {
    before: lastWord(left) || 'đầu câu',
    after: firstWord(right) || 'hết câu',
  }
}

export function fillBlank(sentence, word) {
  return String(sentence).replace('___', word)
}
