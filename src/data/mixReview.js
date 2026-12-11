/* Nội dung tab "Tổng ôn & Chống nhầm lẫn" — phần đối chiếu.
   Chỉ chứa chữ và bảng; phần render nằm ở components/ReviewPage.jsx. */

export const compareCols = [
  { id: 'noun', label: 'Danh từ', en: 'Noun' },
  { id: 'pronoun', label: 'Đại từ', en: 'Pronoun' },
  { id: 'adj', label: 'Tính từ', en: 'Adjective' },
]

export const compareRows = [
  {
    label: 'Bản chất & vai trò',
    cells: [
      'Tên gọi sự vật: người, vật, sự việc, khái niệm. Là **thứ có thật** mà câu nói tới.',
      'Từ **thay** cho danh từ đã nhắc trước, để câu khỏi lặp.',
      'Từ **miêu tả** tính chất của danh từ.',
    ],
  },
  {
    label: 'Vị trí điển hình',
    cells: [
      'a / the / my + [ ___ ]\nhoặc giới từ + [ ___ ]',
      '[ ___ ] + động từ\nhoặc giới từ + [ ___ ]',
      'a / the + [ ___ ] + danh từ\nhoặc be + [ ___ ]',
    ],
  },
  {
    label: 'Số ít / số nhiều',
    cells: [
      '**Có** số nhiều: report → reports. Đây là loại **duy nhất** thêm -s.',
      'Không thêm -s. Đổi dạng theo ngôi: they / them / their.',
      '**Không bao giờ** thêm -s: two expensive computers.',
    ],
  },
  {
    label: 'Đuôi dễ nhận ra',
    cells: [
      '-tion, -ment, -ness, -ity, -ance, -ship, -al',
      'Không có đuôi. Nhận diện bằng **bảng 7 ngôi**.',
      '-able, -ful, -less, -ive, -ous, -ic, -ent',
    ],
  },
]

export const sharedExample = {
  en: 'The **manager** gave **us** **clear** instructions.',
  vi: 'Người quản lý đã giao cho chúng tôi những chỉ dẫn rõ ràng.',
  parts: [
    {
      word: 'manager',
      type: 'Danh từ',
      why: 'đứng sau "the", làm chủ ngữ của "gave". Đây là người thực hiện hành động.',
    },
    {
      word: 'us',
      type: 'Đại từ',
      why: 'thay cho "we", làm tân ngữ của "gave". Không lặp lại tên người nghe.',
    },
    {
      word: 'clear',
      type: 'Tính từ',
      why: 'đứng trước danh từ "instructions", miêu tả những chỉ dẫn đó.',
    },
  ],
  test:
    'Bỏ "clear" đi câu vẫn đúng: The manager gave us instructions. Nhưng bỏ "manager" hoặc "us" thì câu mất nghĩa. Danh từ và đại từ là xương sống, tính từ chỉ là lớp sơn.',
}

export const pairs = [
  {
    id: 'poss',
    n: 1,
    title: 'Tính từ sở hữu vs Đại từ sở hữu',
    core: 'Khác nhau đúng một chỗ: phía sau có danh từ hay không.',
    table: {
      head: ['Người', 'Tính từ sở hữu (+ danh từ)', 'Đại từ sở hữu (đứng một mình)'],
      rows: [
        ['tôi', 'my email', 'mine'],
        ['bạn', 'your email', 'yours'],
        ['anh ấy', 'his email', 'his'],
        ['cô ấy', 'her email', 'hers'],
        ['chúng tôi', 'our email', 'ours'],
        ['họ', 'their email', 'theirs'],
      ],
    },
    rule: 'Có danh từ ngay sau → my / your / his / her / our / their. Không có danh từ → mine / yours / his / hers / ours / theirs.',
    wrong: 'This desk is my.',
    right: 'This desk is mine.',
    why: '"my" bắt buộc phải có danh từ theo sau. Không có danh từ thì dùng "mine".',
  },
  {
    id: 'suffix',
    n: 2,
    title: 'Đuôi từ dễ nhầm: -al, -ive, -ed / -ing',
    core: 'Đuôi từ chỉ là gợi ý. Vị trí chỗ trống mới là bằng chứng.',
    items: [
      {
        suffix: '-al',
        noun: 'approval, arrival, proposal, renewal',
        adj: 'financial, additional, annual',
        how: 'Sau "the / my" và trước "of" → danh từ. Đứng ngay trước một danh từ → tính từ.',
      },
      {
        suffix: '-ive',
        noun: 'representative, executive, objective, alternative',
        adj: 'effective, competitive, expensive',
        how: 'Đứng sau "our / a" và chỉ người → danh từ. Đứng trước danh từ → tính từ.',
      },
      {
        suffix: '-ed / -ing',
        noun: '—',
        adj: 'qualified, satisfied / interesting, satisfying',
        how: 'Cả hai đều là tính từ, không phân biệt bằng đuôi. -ed = cảm xúc của người, -ing = tính chất của vật gây ra cảm xúc đó.',
      },
    ],
    checklist: {
      head: ['Nhìn thấy', 'Chốt'],
      rows: [
        ['sau chỗ trống là một danh từ', 'Tính từ'],
        ['trước là a / an / the / my, sau là "of"', 'Danh từ'],
        ['trước là be / become / remain / seem', 'Tính từ'],
        ['trước là giới từ, sau là hết câu', 'Danh từ'],
        ['trước là "the", sau là động từ', 'Danh từ (chủ ngữ)'],
      ],
    },
  },
  {
    id: 'indef',
    n: 3,
    title: 'Đại từ bất định: some- / any- / no- / every-',
    core: 'Chọn theo loại câu. Động từ theo sau luôn chia số ít.',
    table: {
      head: ['Nhóm', 'Dùng trong câu', 'Ví dụ'],
      rows: [
        ['some-', 'khẳng định, lời mời', '**Someone** left a message for you.'],
        ['any-', 'phủ định (not), câu hỏi (?)', 'Did **anyone** call while I was out?'],
        ['no-', 'câu mang nghĩa phủ định, động từ để khẳng định', '**Nobody** knows the answer.'],
        ['every-', 'mọi loại câu', '**Everyone** has a parking space.'],
      ],
    },
    singular: 'Động từ sau chúng luôn số ít: needs, knows, has, was. Không bao giờ viết "everyone have".',
    traps: [
      { wrong: 'I didn\u2019t receive something.', right: 'I didn\u2019t receive anything.' },
      { wrong: 'I didn\u2019t receive nothing.', right: 'I didn\u2019t receive anything.' },
      { wrong: 'Everyone have a desk.', right: 'Everyone has a desk.' },
    ],
  },
  {
    id: 'other',
    n: 4,
    title: 'another / other / the other / others',
    core: 'Ba bước, làm đúng thứ tự. Không cần dịch cả câu.',
    steps: [
      {
        n: 1,
        q: 'Câu có "two", hoặc nói về cái còn lại trong đúng hai cái?',
        a: 'the other',
        ex: 'We have two printers. One is broken, but **the other** works well.',
      },
      {
        n: 2,
        q: 'Sau chỗ trống KHÔNG có danh từ?',
        a: 'others / the others',
        ex: 'Some employees agree, but **others** don\u2019t.',
      },
      {
        n: 3,
        q: 'Sau chỗ trống CÓ danh từ — danh từ đó số ít hay số nhiều?',
        a: 'số ít → another · số nhiều → other',
        ex: '**another** copy · **other** options',
      },
    ],
    table: {
      head: ['Từ', 'Nghĩa', 'Đi với'],
      rows: [
        ['another', 'một cái khác (bất kỳ)', 'danh từ số ít'],
        ['other', 'những cái khác', 'danh từ số nhiều'],
        ['the other', 'cái còn lại (trong hai cái)', 'danh từ số ít, hoặc đứng một mình'],
        ['others', 'những cái khác', 'đứng một mình'],
        ['the others', 'những cái còn lại', 'đứng một mình'],
      ],
    },
  },
]

export const takeaways = [
  'Danh từ là loại **duy nhất** thêm -s. Đại từ đổi dạng theo ngôi, tính từ giữ nguyên.',
  'Đại từ đổi dạng theo vị trí: I → me → my → mine → myself. Cùng một người, năm dạng.',
  'Tính từ không bao giờ thêm -s. Có danh từ phía sau thì đứng trước nó, không có thì đứng sau be / become / remain.',
]
