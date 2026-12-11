import { pickDiverse, shuffle, shuffleOptions } from './quizEngine.js'

/**
 * Chia đều số câu cho từng chủ đề rồi mới bốc câu trong mỗi chủ đề.
 * Nhờ vậy đề 10 câu luôn có mặt cả 3 loại từ, thống kê theo chủ đề mới có nghĩa.
 * Trong từng chủ đề vẫn dùng pickDiverse để không dồn vào một dạng bẫy.
 */
export function buildMixedQuiz(banks, total) {
  const cap = banks.reduce((sum, b) => sum + b.questions.length, 0)
  const n = Math.max(1, Math.min(total, cap))

  const base = Math.floor(n / banks.length)
  const quotas = banks.map(() => base)
  let extra = n - base * banks.length

  for (const i of shuffle(banks.map((_, k) => k))) {
    if (extra <= 0) break
    quotas[i] += 1
    extra -= 1
  }

  const picked = []
  banks.forEach((bank, i) => {
    picked.push(...pickDiverse(bank.questions, Math.min(quotas[i], bank.questions.length)))
  })

  // Nếu có chủ đề ít câu hơn quota thì bù từ phần còn lại.
  if (picked.length < n) {
    const used = new Set(picked.map((q) => q.id))
    const pool = shuffle(
      banks.flatMap((b) => b.questions).filter((q) => !used.has(q.id))
    )
    picked.push(...pool.slice(0, n - picked.length))
  }

  return shuffle(picked).map(shuffleOptions)
}

/** Thống kê đúng / sai theo từng chủ đề, giữ thứ tự cố định của banks. */
export function statsByTopic(banks, quiz, answers) {
  return banks
    .map((bank) => {
      const list = quiz.filter((q) => q.topicId === bank.id)
      const right = list.filter((q) => answers[q.id] === q.answer).length
      return {
        id: bank.id,
        label: bank.label,
        total: list.length,
        right,
        pct: list.length ? Math.round((right / list.length) * 100) : 0,
      }
    })
    .filter((row) => row.total > 0)
}
