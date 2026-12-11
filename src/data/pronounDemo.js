export const demos = [
  {
    n: 1,
    case: 'Chỗ trống đứng trước động từ',
    sentence: 'Ms. Kim is on business in Singapore, so ___ will not join the dinner.',
    vi: 'Cô Kim đang công tác ở Singapore, nên ______ sẽ không dự bữa tối.',
    options: ['she', 'her', 'hers', 'herself'],
    answer: 0,
    steps: [
      'Tìm động từ chính: "will not join".',
      'Chỗ trống nằm ngay trước động từ đó.',
      'Trước động từ thì dùng chủ ngữ.',
    ],
    rule: 'Trước động từ → chủ ngữ.',
  },
  {
    n: 2,
    case: 'Chỗ trống đứng sau giới từ',
    sentence: 'Please return the signed form to ___ by Friday.',
    vi: 'Vui lòng trả mẫu đơn đã ký cho ______ trước thứ Sáu.',
    options: ['we', 'us', 'our', 'ours'],
    answer: 1,
    steps: [
      'Từ đứng ngay trước chỗ trống là "to".',
      '"to" là giới từ.',
      'Sau giới từ thì dùng tân ngữ.',
    ],
    rule: 'Sau giới từ → tân ngữ.',
  },
  {
    n: 3,
    case: 'Chỗ trống đứng sau động từ',
    sentence: 'The supervisor praised ___ for finishing the project early.',
    vi: 'Người giám sát khen ______ vì hoàn thành dự án sớm.',
    options: ['they', 'them', 'their', 'theirs'],
    answer: 1,
    steps: [
      'Từ đứng ngay trước chỗ trống là "praised".',
      '"praised" là động từ, không phải giới từ.',
      'Sau động từ thì dùng tân ngữ.',
    ],
    rule: 'Sau động từ → tân ngữ.',
  },
  {
    n: 4,
    case: 'Chỗ trống đứng ngay trước danh từ',
    sentence: 'The new employees must submit ___ timesheets every Monday.',
    vi: 'Nhân viên mới phải nộp bảng chấm công ______ mỗi thứ Hai.',
    options: ['they', 'them', 'their', 'theirs'],
    answer: 2,
    steps: [
      'Từ đứng ngay sau chỗ trống là "timesheets".',
      '"timesheets" là danh từ.',
      'Có danh từ phía sau thì dùng tính từ sở hữu.',
    ],
    rule: 'Có danh từ sau → tính từ sở hữu.',
  },
  {
    n: 5,
    case: 'Chỗ trống đứng cuối câu, không có danh từ',
    sentence: 'This printer is broken. Can I use ___?',
    vi: 'Máy in này hỏng rồi. Tôi dùng ______ được không?',
    options: ['your', 'yours', 'you', 'yourself'],
    answer: 1,
    steps: [
      'Sau chỗ trống là dấu chấm hỏi, hết câu.',
      'Không có danh từ nào theo sau.',
      'Không có danh từ thì dùng đại từ sở hữu.',
    ],
    rule: 'Không có danh từ sau → đại từ sở hữu.',
  },
  {
    n: 6,
    case: 'Có chữ "by" ngay trước chỗ trống',
    sentence: 'Ms. Lopez prepared the entire presentation by ___.',
    vi: 'Cô Lopez tự mình chuẩn bị toàn bộ bài thuyết trình.',
    options: ['she', 'her', 'hers', 'herself'],
    answer: 3,
    steps: [
      'Từ đứng ngay trước chỗ trống là "by".',
      '"by" + phản thân nghĩa là tự mình.',
      'Chủ ngữ là "Ms. Lopez", số ít, giống nữ.',
    ],
    rule: '"by" → phản thân.',
  },
]

export const directions =
  'A word or phrase is missing in each of the sentences below. Four answer choices are given below each sentence. Select the best answer to complete the sentence. Then mark the letter (A), (B), (C), or (D) on your answer sheet.'

export const directionsVi = 'Mỗi câu thiếu một từ. Chọn đáp án đúng nhất trong bốn lựa chọn.'
