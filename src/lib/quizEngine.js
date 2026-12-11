export const PASS_RATIO = 0.8

/** Fisher–Yates. Trả về mảng mới, không sửa mảng gốc. */
export function shuffle(list) {
  const a = list.slice()
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const t = a[i]
    a[i] = a[j]
    a[j] = t
  }
  return a
}

/**
 * Xáo 4 đáp án và cập nhật lại chỉ số đáp án đúng.
 * `order` ánh xạ vị trí mới -> vị trí cũ, nên đáp án đúng mới là order.indexOf(answer).
 */
export function shuffleOptions(question) {
  const order = shuffle([0, 1, 2, 3])
  return {
    ...question,
    options: order.map((oldIndex) => question.options[oldIndex]),
    answer: order.indexOf(question.answer),
  }
}

/**
 * Chọn câu theo kiểu xoay vòng giữa các caseTag để một đề không dồn vào
 * một dạng duy nhất. Vòng 1 lấy mỗi nhóm một câu, vòng 2 lấy câu thứ hai…
 */
export function pickDiverse(bank, count) {
  const target = Math.min(count, bank.length)
  const groups = new Map()

  bank.forEach((q) => {
    const key = q.caseTag || 'khác'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(q)
  })

  const buckets = shuffle([...groups.values()]).map((list) => shuffle(list))
  const picked = []
  let round = 0

  while (picked.length < target) {
    let added = false
    for (let b = 0; b < buckets.length && picked.length < target; b += 1) {
      if (buckets[b].length > round) {
        picked.push(buckets[b][round])
        added = true
      }
    }
    if (!added) break
    round += 1
  }

  return shuffle(picked)
}

/** Tạo một đề hoàn chỉnh: chọn đa dạng + xáo đáp án từng câu. */
export function buildQuiz(bank, count) {
  return pickDiverse(bank, count).map(shuffleOptions)
}

export function passMarkOf(total) {
  return Math.ceil(total * PASS_RATIO)
}
