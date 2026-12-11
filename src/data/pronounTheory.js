export const masterRows = [
  { who: 'tôi', sub: 'I', obj: 'me', adj: 'my', pos: 'mine', ref: 'myself' },
  { who: 'bạn', sub: 'you', obj: 'you', adj: 'your', pos: 'yours', ref: 'yourself' },
  { who: 'anh ấy', sub: 'he', obj: 'him', adj: 'his', pos: 'his', ref: 'himself' },
  { who: 'cô ấy', sub: 'she', obj: 'her', adj: 'her', pos: 'hers', ref: 'herself' },
  { who: 'nó', sub: 'it', obj: 'it', adj: 'its', pos: '—', ref: 'itself' },
  { who: 'chúng tôi', sub: 'we', obj: 'us', adj: 'our', pos: 'ours', ref: 'ourselves' },
  { who: 'họ', sub: 'they', obj: 'them', adj: 'their', pos: 'theirs', ref: 'themselves' },
]

export const masterCols = [
  { key: 'sub', label: 'Chủ ngữ', hint: 'trước động từ' },
  { key: 'obj', label: 'Tân ngữ', hint: 'sau động từ / giới từ' },
  { key: 'adj', label: 'Tính từ sở hữu', hint: 'trước danh từ' },
  { key: 'pos', label: 'Đại từ sở hữu', hint: 'đứng một mình' },
  { key: 'ref', label: 'Phản thân', hint: 'chính mình' },
]

export const theoryGroups = [
  {
    id: 'personal',
    n: 1,
    title: 'Đại từ nhân xưng',
    en: 'Personal pronoun',
    gist: 'Ai làm việc → chủ ngữ. Ai bị làm → tân ngữ.',
    table: {
      head: ['Ngôi', 'Nghĩa', 'Chủ ngữ', 'Tân ngữ'],
      rows: [
        ['1 số ít', 'tôi', 'I', 'me'],
        ['2', 'bạn, các bạn', 'you', 'you'],
        ['3 số ít (nam)', 'anh ấy, ông ấy', 'he', 'him'],
        ['3 số ít (nữ)', 'cô ấy, bà ấy', 'she', 'her'],
        ['3 số ít (vật)', 'nó', 'it', 'it'],
        ['1 số nhiều', 'chúng tôi, chúng ta', 'we', 'us'],
        ['3 số nhiều', 'họ, chúng nó', 'they', 'them'],
      ],
    },
    position: {
      lead: 'Đọc công thức từ trái sang phải. Ô [ ___ ] là chỗ trống cần điền.',
      head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
      rows: [
        ['[ ___ ] + động từ', 'Chủ ngữ — I, he, she, we, they', '**She** works here.'],
        ['động từ + [ ___ ]', 'Tân ngữ — me, him, her, us, them', 'called **him**'],
        ['giới từ + [ ___ ]', 'Tân ngữ — me, him, her, us, them', 'to **us**'],
        ['and + [ ___ ] + động từ', 'Chủ ngữ — I', 'Mr. Tanaka and **I**'],
      ],
      note: 'Sau giới từ không bao giờ dùng dạng chủ ngữ. "and" cũng không phải giới từ.',
    },
    structures: [
      {
        name: 'between you and me',
        vi: 'giữa bạn và tôi',
        ex: 'Between you and me, the deadline is too tight.',
        note: 'Cụm cố định. Không dùng "between you and I".',
      },
      {
        name: 'Let + tân ngữ',
        vi: 'để ai đó làm gì',
        ex: 'Let me check the schedule first.',
        note: 'Sau "let" luôn là tân ngữ, không phải chủ ngữ.',
      },
      {
        name: 'Danh từ + and + I',
        vi: '… và tôi (cùng làm chủ ngữ)',
        ex: 'Mr. Tanaka and I will present the new plan.',
        note: '"and" nối hai chủ ngữ, không phải giới từ. Bỏ "Mr. Tanaka and" đi thì thấy rõ.',
      },
    ],
    traps: [
      {
        type: 'vi-tri',
        title: 'Dùng chủ ngữ sau giới từ',
        wrong: 'Please send the report to she.',
        right: 'Please send the report to her.',
        why: '"to" là giới từ nên phải dùng tân ngữ.',
      },
      {
        type: 'vi-tri',
        title: 'Tưởng "and" là giới từ',
        wrong: 'Mr. Tanaka and me will present the plan.',
        right: 'Mr. Tanaka and I will present the plan.',
        why: 'Cả cụm là chủ ngữ của "will present" nên dùng I.',
      },
      {
        type: 'so-it',
        title: 'Công ty là một tổ chức, tính là số ít',
        wrong: 'The company called their clients.',
        right: 'The company called its clients.',
        why: 'the company, the firm, the department → it / its. Số nhiều như the employees → they / them / their.',
      },
    ],
    examples: [
      {
        en: '**She** works in the marketing department.',
        vi: 'Cô ấy làm việc ở phòng tiếp thị.',
        tag: 'She đứng trước works',
      },
      {
        en: 'The manager called **him** yesterday.',
        vi: 'Người quản lý đã gọi cho anh ấy hôm qua.',
        tag: 'him đứng sau called',
      },
      {
        en: 'Please send the report to **us** by Friday.',
        vi: 'Vui lòng gửi báo cáo cho chúng tôi trước thứ Sáu.',
        tag: 'us đứng sau giới từ to',
      },
      {
        en: 'Ms. Tran asked **me** to join the meeting.',
        vi: 'Cô Trần đã nhờ tôi tham gia cuộc họp.',
        tag: 'me đứng sau asked',
      },
    ],
  },

  {
    id: 'possess',
    n: 2,
    title: 'Sở hữu',
    en: 'Possessive adjective & pronoun',
    gist: 'Có danh từ phía sau → tính từ sở hữu. Không có → đại từ sở hữu.',
    table: {
      head: ['Chủ ngữ', 'Tính từ sở hữu (+ danh từ)', 'Đại từ sở hữu (đứng một mình)', 'Nghĩa'],
      rows: [
        ['I', 'my', 'mine', 'của tôi'],
        ['you', 'your', 'yours', 'của bạn'],
        ['he', 'his', 'his', 'của anh ấy'],
        ['she', 'her', 'hers', 'của cô ấy'],
        ['it', 'its', '(ít dùng)', 'của nó'],
        ['we', 'our', 'ours', 'của chúng tôi'],
        ['they', 'their', 'theirs', 'của họ'],
      ],
    },
    position: {
      lead: 'Cùng là "của ai". Khác nhau ở chỗ từ đi ngay sau chỗ trống là danh từ hay động từ.',
      head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
      rows: [
        [
          '[ ___ ] + danh từ',
          'Tính từ sở hữu — my, your, his, her, our, their',
          '**my** email',
        ],
        [
          '[ ___ ] + động từ',
          'Đại từ sở hữu — mine, yours, his, hers, ours, theirs',
          '**Hers** is large.',
        ],
        ['[ ___ ] + hết câu', 'Đại từ sở hữu', 'is **mine**'],
        ['of + [ ___ ]', 'Đại từ sở hữu', 'a friend of **ours**'],
      ],
      note: 'Có danh từ phía sau thì dùng tính từ sở hữu. Không có danh từ thì dùng đại từ sở hữu.',
    },
    structures: [
      {
        name: 'a friend of mine / of ours',
        vi: 'một người bạn của tôi',
        ex: 'Mr. Lee is a friend of ours.',
        note: 'Sau "of" dùng đại từ sở hữu, không dùng tính từ sở hữu.',
      },
      {
        name: 'its own + danh từ',
        vi: 'cái riêng của nó',
        ex: 'The firm has its own parking lot.',
        note: 'Chủ sở hữu là tổ chức → its, không dùng their.',
      },
      {
        name: "danh từ + 's",
        vi: 'của ai đó (chủ sở hữu là danh từ)',
        ex: "The manager's office is on the second floor.",
        note: "Chủ sở hữu là danh từ thì dùng 's, không dùng my / its.",
      },
    ],
    traps: [
      {
        type: 'de-lan',
        title: 'its (của nó) khác it\u2019s (= it is)',
        wrong: "The company changed it's logo.",
        right: 'The company changed its logo.',
        why: "it's = it is. Không bao giờ dùng để chỉ sở hữu.",
      },
      {
        type: 'de-lan',
        title: 'their khác there và they\u2019re',
        wrong: 'There office is on the third floor.',
        right: 'Their office is on the third floor.',
        why: 'their = của họ. there = ở đó. they\u2019re = they are.',
      },
      {
        type: 'vi-tri',
        title: 'Tính từ sở hữu đứng một mình',
        wrong: 'This desk is my.',
        right: 'This desk is mine.',
        why: 'my phải có danh từ theo sau. Không có danh từ thì dùng mine.',
      },
    ],
    examples: [
      {
        en: 'Please check **your** email before the meeting.',
        vi: 'Vui lòng kiểm tra email của bạn trước cuộc họp.',
        tag: 'your + email',
      },
      {
        en: 'The company announced **its** new policy last week.',
        vi: 'Công ty đã công bố chính sách mới của mình tuần trước.',
        tag: 'its + new policy',
      },
      {
        en: 'This laptop is **mine**.',
        vi: 'Chiếc máy tính này là của tôi.',
        tag: 'mine đứng một mình',
      },
      {
        en: 'My office is small, but **hers** is very large.',
        vi: 'Văn phòng của tôi nhỏ, nhưng văn phòng của cô ấy rất rộng.',
        tag: 'hers = her office',
      },
    ],
  },

  {
    id: 'reflex',
    n: 3,
    title: 'Đại từ phản thân',
    en: 'Reflexive pronoun',
    gist: 'Chủ ngữ và tân ngữ là cùng một người → dùng phản thân.',
    table: {
      head: ['Chủ ngữ', 'Phản thân', 'Nghĩa'],
      rows: [
        ['I', 'myself', 'chính tôi'],
        ['you (số ít)', 'yourself', 'chính bạn'],
        ['he', 'himself', 'chính anh ấy'],
        ['she', 'herself', 'chính cô ấy'],
        ['it', 'itself', 'chính nó'],
        ['we', 'ourselves', 'chính chúng tôi'],
        ['you (số nhiều)', 'yourselves', 'chính các bạn'],
        ['they', 'themselves', 'chính họ'],
      ],
    },
    position: {
      lead: 'Phản thân đứng ở chỗ của tân ngữ, hoặc ngay sau danh từ khi dùng để nhấn mạnh.',
      head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
      rows: [
        ['by + [ ___ ]', 'Phản thân — himself, herself, themselves', 'by **himself**'],
        [
          'động từ + [ ___ ]',
          'Phản thân (chủ ngữ cùng một người)',
          'introduced **herself**',
        ],
        [
          'danh từ + [ ___ ] + động từ',
          'Phản thân (nhấn mạnh "chính người đó")',
          'the director **himself**',
        ],
      ],
      note: 'Phản thân không bao giờ đứng một mình làm chủ ngữ.',
    },
    structures: [
      {
        name: 'by + phản thân',
        vi: 'tự mình, một mình',
        ex: 'Mr. Kim finished the project by himself.',
        note: 'Dạng ra nhiều nhất trong đề. Thấy "by" là chọn phản thân.',
      },
      {
        name: 'help / enjoy + yourself',
        vi: 'tự lấy, tự nhiên',
        ex: 'Please help yourself to the buffet.',
        note: 'Động từ chỉ việc tự làm cho mình thì dùng phản thân.',
      },
      {
        name: 'danh từ + phản thân',
        vi: 'chính người đó',
        ex: "The director himself answered the customer's call.",
        note: 'Bỏ phản thân đi câu vẫn đúng. Đó là dấu hiệu của cách dùng nhấn mạnh.',
      },
    ],
    traps: [
      {
        type: 'so-it',
        title: 'Phản thân phải khớp số ít / số nhiều với chủ ngữ',
        wrong: 'The staff organized the party by yourself.',
        right: 'The staff organized the party by themselves.',
        why: 'Chủ ngữ số nhiều → themselves. Số ít → himself / herself.',
      },
      {
        type: 'cau-truc',
        title: 'Phản thân làm chủ ngữ',
        wrong: 'Myself will attend the meeting.',
        right: 'I will attend the meeting.',
        why: 'Phản thân không bao giờ làm chủ ngữ.',
      },
      {
        type: 'de-lan',
        title: '"hisself" không tồn tại',
        wrong: 'He repaired the printer by hisself.',
        right: 'He repaired the printer by himself.',
        why: 'Dạng đúng là himself. Không có hisself, không có theirselves.',
      },
    ],
    examples: [
      {
        en: 'She introduced **herself** to the new team.',
        vi: 'Cô ấy tự giới thiệu bản thân với nhóm mới.',
        tag: 'chủ ngữ và tân ngữ cùng một người',
      },
      {
        en: 'The director **himself** answered the customer\u2019s call.',
        vi: 'Chính giám đốc đã trả lời cuộc gọi của khách hàng.',
        tag: 'nhấn mạnh — bỏ đi câu vẫn đúng',
      },
      {
        en: 'New employees should not repair the machines **by themselves**.',
        vi: 'Nhân viên mới không nên tự mình sửa máy móc.',
        tag: 'by + phản thân',
      },
    ],
  },

  {
    id: 'demonst',
    n: 4,
    title: 'Đại từ chỉ định',
    en: 'Demonstrative pronoun',
    gist: 'Gần hay xa, số ít hay số nhiều. Và cấu trúc so sánh that of / those of.',
    table: {
      head: ['', 'Gần', 'Xa'],
      rows: [
        ['Số ít', 'this (cái này)', 'that (cái đó)'],
        ['Số nhiều', 'these (những cái này)', 'those (những cái đó)'],
      ],
    },
    position: {
      lead: 'Danh từ đi ngay sau chỗ trống phải hợp số với từ chỉ định.',
      head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
      rows: [
        ['[ ___ ] + danh từ số ít', 'this / that', '**this** report'],
        ['[ ___ ] + danh từ số nhiều', 'these / those', '**these** documents'],
        ['than + [ ___ ] + of', 'that (số ít) / those (số nhiều)', 'than **that** of ours'],
        ['[ ___ ] + who + động từ', 'Those', '**Those** who want to join'],
      ],
      note: 'Trong câu so sánh, xem danh từ đang được so sánh ở vế đầu là số ít hay số nhiều.',
    },
    structures: [
      {
        name: 'that of / those of',
        vi: 'cái của… (thay cho danh từ đã nhắc)',
        ex: 'The price of our product is lower than that of our competitor.',
        note: 'that = the price. Danh từ số nhiều thì dùng those.',
      },
      {
        name: 'those who',
        vi: 'những người mà',
        ex: 'Those who want to attend the workshop should register by Friday.',
        note: 'Động từ theo sau chia số nhiều. Không dùng "them who" hay "they who".',
      },
      {
        name: 'this / these + danh từ',
        vi: 'cái này / những cái này',
        ex: 'These documents must be signed by the manager.',
        note: 'these đi với danh từ số nhiều, this đi với số ít.',
      },
    ],
    traps: [
      {
        type: 'so-it',
        title: 'this / these phải hợp số với danh từ',
        wrong: 'This documents must be signed.',
        right: 'These documents must be signed.',
        why: 'documents là số nhiều nên dùng these.',
      },
      {
        type: 'so-it',
        title: 'that / those phải khớp danh từ gốc',
        wrong: 'Our prices are lower than that of other suppliers.',
        right: 'Our prices are lower than those of other suppliers.',
        why: 'Danh từ được so sánh là prices, số nhiều → those.',
      },
      {
        type: 'cau-truc',
        title: 'Cụm cố định là "those who"',
        wrong: 'Them who want to join should register.',
        right: 'Those who want to join should register.',
        why: 'Không dùng them who hay they who.',
      },
    ],
    examples: [
      {
        en: '**This** report is due tomorrow.',
        vi: 'Bản báo cáo này phải nộp vào ngày mai.',
        tag: 'this + report (số ít)',
      },
      {
        en: 'Our **sales figures** are better than **those** of last year.',
        vi: 'Doanh số của chúng tôi tốt hơn doanh số của năm ngoái.',
        tag: 'those = the sales figures',
      },
      {
        en: 'The **price** of our product is lower than **that** of our competitor.',
        vi: 'Giá sản phẩm của chúng tôi thấp hơn giá của đối thủ.',
        tag: 'that = the price',
      },
    ],
  },

  {
    id: 'indef',
    n: 5,
    title: 'Đại từ bất định',
    en: 'Indefinite pronoun',
    gist: 'Chỉ người hoặc vật không xác định. Luôn đi với động từ số ít.',
    table: {
      head: ['Nhóm', 'Chỉ người', 'Chỉ vật', 'Dùng trong câu'],
      rows: [
        ['some-', 'someone / somebody', 'something', 'khẳng định, lời mời'],
        ['any-', 'anyone / anybody', 'anything', 'phủ định, câu hỏi'],
        ['no-', 'no one / nobody', 'nothing', 'câu mang nghĩa phủ định'],
        ['every-', 'everyone / everybody', 'everything', 'mọi loại câu'],
      ],
    },
    position: {
      lead: 'Các từ này tự đứng làm chủ ngữ hoặc tân ngữ, không cần danh từ đi kèm.',
      head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
      rows: [
        [
          '[ ___ ] + động từ (chia số ít)',
          'Chủ ngữ — everyone, someone, nobody',
          '**Everyone** has a desk.',
        ],
        ['động từ / giới từ + [ ___ ]', 'Tân ngữ — anything, someone', 'called **someone**'],
        ['[ ___ ] + danh từ số ít', 'another', '**another** copy'],
        ['[ ___ ] + danh từ số nhiều', 'other', '**other** options'],
        ['[ ___ ] + hết câu', 'others / the others', 'but **others** don\u2019t'],
      ],
      note: 'Động từ sau đại từ bất định luôn chia số ít, dù nghĩa của nó là nhiều người.',
    },
    structures: [
      {
        name: 'another + danh từ số ít',
        vi: 'một cái khác (bất kỳ)',
        ex: 'Could you give me another copy of the contract?',
        note: 'another = an + other. Không đi với danh từ số nhiều.',
      },
      {
        name: 'other + danh từ số nhiều',
        vi: 'những cái khác',
        ex: 'We should consider other options.',
        note: 'other phải có danh từ theo sau.',
      },
      {
        name: 'the other (trong đúng 2 cái)',
        vi: 'cái còn lại',
        ex: 'We have two offices. One is in Hanoi, and the other is in Ho Chi Minh City.',
        note: 'Chỉ dùng khi có đúng hai. Nhiều hơn hai thì dùng another.',
      },
      {
        name: 'others / the others',
        vi: 'những cái khác / những cái còn lại',
        ex: 'Some employees agree, but others do not.',
        note: 'Đứng một mình, không có danh từ theo sau. Có "the" là đã xác định.',
      },
      {
        name: 'each other / one another',
        vi: 'lẫn nhau',
        ex: 'The two departments work closely with each other.',
        note: 'Dùng thay nhau được. Khác với themselves (tự mình).',
      },
    ],
    traps: [
      {
        type: 'so-it',
        title: 'Đại từ bất định + động từ số ít',
        wrong: 'Everyone have a parking space.',
        right: 'Everyone has a parking space.',
        why: 'everyone, someone, nobody, everything đều tính là số ít.',
      },
      {
        type: 'cau-truc',
        title: 'Phủ định hai lần',
        wrong: 'Nobody didn\u2019t come to the meeting.',
        right: 'Nobody came to the meeting.',
        why: '"no-" đã mang nghĩa phủ định nên động từ để dạng khẳng định.',
      },
      {
        type: 'so-it',
        title: 'another không đi với số nhiều',
        wrong: 'We need another options.',
        right: 'We need other options.',
        why: 'another + một danh từ số ít. Số nhiều thì dùng other.',
      },
    ],
    examples: [
      {
        en: '**Everyone** in the office **has** a parking space.',
        vi: 'Mọi người trong văn phòng đều có một chỗ đậu xe.',
        tag: 'everyone + has (số ít)',
      },
      {
        en: '**Nothing** **was** damaged during the delivery.',
        vi: 'Không có gì bị hư hỏng trong quá trình giao hàng.',
        tag: 'nothing + was (khẳng định)',
      },
      {
        en: 'Team members should help **one another**.',
        vi: 'Các thành viên trong nhóm nên giúp đỡ lẫn nhau.',
        tag: 'one another = lẫn nhau',
      },
    ],
  },
]

export const kindLabel = {
  position: 'Vị trí',
  structure: 'Cấu trúc cố định',
  trap: 'Bẫy thường gặp',
}

export const errLabel = {
  'vi-tri': 'Nhầm vị trí',
  ngoi: 'Nhầm ngôi',
  'so-it': 'Nhầm số ít / số nhiều',
  'cau-truc': 'Nhầm cấu trúc',
  'de-lan': 'Nhầm từ dễ lẫn',
}
