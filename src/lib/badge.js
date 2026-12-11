/** Nhận xét theo % đúng — dùng chung cho bài lẻ và bài tổng ôn. */
export function badgeOf(pct) {
  if (pct === 100)
    return { tag: 'Hoàn hảo', tone: 'ok', line: 'Không sai câu nào. Đổi bộ câu khác để thử lại.' }
  if (pct >= 80)
    return {
      tag: 'Đạt mốc',
      tone: 'ok',
      line: 'Trên 80% là mức an toàn cho mục tiêu 450–500. Giữ phong độ.',
    }
  if (pct >= 60)
    return {
      tag: 'Gần đạt',
      tone: 'warn',
      line: 'Còn thiếu vài câu nữa là chạm mốc 80%. Xem lại phần câu sai bên dưới.',
    }
  return {
    tag: 'Cần ôn thêm',
    tone: 'no',
    line: 'Chưa đạt 80%. Đọc lại phần lý thuyết rồi làm bộ câu khác nhẹ hơn.',
  }
}
