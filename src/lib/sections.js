/**
 * Chuẩn hoá dữ liệu nhóm lý thuyết về một dạng duy nhất: mảng các section,
 * mỗi section có nhãn + tông màu + danh sách block.
 *
 * Nhóm kiểu cũ (Đại từ) khai báo position / structures / traps / examples.
 * Nhóm kiểu mới (Danh từ) khai báo thẳng `sections`.
 * Cả hai đều ra cùng một cấu trúc để component chỉ cần một bộ render.
 */
export function sectionsOf(group) {
  if (group.sections) return group.sections

  const out = []

  if (group.position) {
    const blocks = [{ t: 'lead', v: group.position.lead }]
    blocks.push({
      t: 'table',
      cls: 'pos-tbl',
      head: group.position.head,
      rows: group.position.rows,
    })
    if (group.position.note) blocks.push({ t: 'note', v: group.position.note })
    out.push({ label: 'Vị trí', tone: 'pos', blocks })
  }

  if (group.structures && group.structures.length) {
    out.push({
      label: 'Cấu trúc cố định',
      tone: 'str',
      blocks: group.structures.map((s) => ({ t: 'struct', ...s })),
    })
  }

  if (group.traps && group.traps.length) {
    out.push({
      label: 'Bẫy thường gặp',
      tone: 'trap',
      blocks: group.traps.map((x) => ({ t: 'trap', ...x })),
    })
  }

  if (group.examples && group.examples.length) {
    out.push({
      label: 'Ví dụ có dịch',
      tone: 'ex',
      blocks: group.examples.map((e) => ({ t: 'example', ...e })),
    })
  }

  return out
}
