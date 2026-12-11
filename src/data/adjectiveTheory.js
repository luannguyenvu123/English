export const adjectiveGroups = [
  {
    id: 'position',
    n: 1,
    title: 'Vị trí',
    en: 'Where adjectives sit',
    gist: 'Bảy công thức này phủ gần hết câu hỏi tính từ trong Part 5.',
    sections: [
      {
        label: 'Vị trí',
        tone: 'pos',
        blocks: [
          { t: 'lead', v: 'Đọc công thức từ trái sang phải. Ô [ ___ ] là chỗ trống cần điền.' },
          {
            t: 'table',
            cls: 'pos-tbl',
            head: ['Công thức', 'Chọn', 'Ví dụ nhanh & dịch nghĩa'],
            rows: [
              [
                '(a / an / the / my / this) + [ ___ ] + danh từ',
                'Tính từ',
                'an **important** meeting — cuộc họp quan trọng',
              ],
              [
                '(a / an / the) + trạng từ + [ ___ ] + danh từ',
                'Tính từ',
                'a **very successful** event — sự kiện rất thành công',
              ],
              ['be + [ ___ ]', 'Tính từ', 'The room is **available**. — Phòng đang trống.'],
              [
                'become / seem / appear / remain / look / sound / feel / stay + [ ___ ]',
                'Tính từ',
                'Sales remained **stable**. — Doanh số vẫn ổn định.',
              ],
              [
                'make / keep / find / consider + tân ngữ + [ ___ ]',
                'Tính từ',
                'made the system **faster** — làm hệ thống nhanh hơn',
              ],
              [
                'something / anything / someone + [ ___ ]',
                'Tính từ',
                'something **new** — điều gì đó mới',
              ],
              ['be + [ ___ ] + giới từ', 'Tính từ', 'be **responsible** for — chịu trách nhiệm về'],
            ],
          },
          {
            t: 'note',
            v: 'Bốn công thức đầu là bốn dạng ra nhiều nhất. Nếu thấy "a / an / the + ___ + danh từ" thì gần như chắc chắn là tính từ.',
          },
        ],
      },
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'formula',
            v: '4 đáp án cùng một gốc từ (success / succeed / successful / successfully)\n→ đây là câu hỏi từ loại. Chỉ cần xác định vị trí, không cần dịch câu.',
          },
          {
            t: 'struct',
            name: 'success / succeed / successful / successfully',
            vi: 'sự thành công (n) · thành công (v) · thành công (adj) · một cách thành công (adv)',
            ex: 'The campaign was **successful**. / The team completed the task **successfully**.',
            note: 'Cùng gốc, khác đuôi thì khác từ loại. Vị trí trong câu quyết định đáp án.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'adj-adv',
            title: 'Sau động từ thường phải dùng trạng từ',
            wrong: 'The team worked efficient to finish the project.',
            right: 'The team worked efficiently to finish the project.',
            why: 'worked là động từ thường, bổ nghĩa cho nó phải là trạng từ. Tính từ chỉ bổ nghĩa cho danh từ hoặc đi sau be / become / remain.',
          },
          {
            t: 'trap',
            type: 'vi-tri',
            title: 'Chỗ trống sau "be" nhưng lại chọn danh từ',
            wrong: 'The price is reason.',
            right: 'The price is reasonable.',
            why: 'Sau be cần tính từ làm bổ ngữ, không phải danh từ.',
          },
        ],
      },
    ],
  },

  {
    id: 'suffix',
    n: 2,
    title: 'Đuôi từ',
    en: 'Adjective suffixes',
    gist: 'Nhìn đuôi từ là đoán được tính từ, không cần dịch nghĩa.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          { t: 'lead', v: 'Cột ví dụ cho thấy đuôi nào tạo ra tính từ từ gốc nào.' },
          {
            t: 'table',
            head: ['Đuôi', 'Ví dụ', 'Nghĩa'],
            rows: [
              ['-able / -ible (có thể, đáng)', 'available, reliable, flexible', 'có sẵn, đáng tin cậy, linh hoạt'],
              ['-al (thuộc về)', 'additional, financial, annual', 'thêm, thuộc tài chính, hằng năm'],
              ['-ful (đầy)', 'successful, helpful, careful', 'thành công, hữu ích, cẩn thận'],
              ['-less (không có)', 'careless, useless, wireless', 'bất cẩn, vô dụng, không dây'],
              ['-ive (có tính)', 'effective, competitive, expensive', 'hiệu quả, cạnh tranh, đắt'],
              ['-ous (có tính)', 'various, dangerous, previous', 'đa dạng, nguy hiểm, trước đó'],
              ['-ic (thuộc về)', 'economic, specific, realistic', 'thuộc kinh tế, cụ thể, thực tế'],
              ['-ent / -ant (có tính)', 'efficient, convenient, important', 'hiệu quả, tiện lợi, quan trọng'],
              ['-y (có)', 'busy, easy, healthy', 'bận, dễ, khỏe mạnh'],
              ['-ary / -ory (thuộc về)', 'necessary, temporary, mandatory', 'cần thiết, tạm thời, bắt buộc'],
              ['-ed / -ing (phân từ)', 'experienced, qualified, interesting', 'giàu kinh nghiệm, đủ năng lực, thú vị'],
            ],
          },
          {
            t: 'table',
            head: ['Loại từ', 'Đuôi thường gặp', 'Ví dụ cùng gốc'],
            rows: [
              ['Danh từ', '-tion, -ment, -ness, -ity, -ance', 'success, efficiency, satisfaction'],
              ['Động từ', '-ize, -ify, -en, -ate', 'succeed, satisfy'],
              ['Tính từ', '-ful, -able, -ive, -al, -ent', 'successful, efficient, satisfied'],
              ['Trạng từ', 'thường là tính từ + -ly', 'successfully, efficiently'],
            ],
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'adj-adv',
            title: 'Đuôi -ly nhưng là tính từ',
            wrong: 'The staff are very friend.',
            right: 'The staff are very friendly.',
            why: 'friendly, costly, timely, likely, lovely, daily, weekly, monthly là tính từ, không phải trạng từ.',
          },
          {
            t: 'trap',
            type: 'vi-tri',
            title: 'Tính từ không có dạng số nhiều',
            wrong: 'They bought two expensives computers.',
            right: 'They bought two expensive computers.',
            why: 'Tính từ tiếng Anh không thêm -s. Chỉ danh từ mới có số nhiều.',
          },
        ],
      },
    ],
  },

  {
    id: 'compare',
    n: 3,
    title: 'So sánh',
    en: 'Comparison',
    gist: 'Thấy "than" là so sánh hơn. Thấy "the … of / in" là so sánh nhất.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'table',
            head: ['Loại', 'Tính từ ngắn (1 âm tiết)', 'Tính từ dài (2 âm tiết trở lên)'],
            rows: [
              ['So sánh hơn', 'adj-er + than — cheaper than', 'more + adj + than — more expensive than'],
              ['So sánh nhất', 'the + adj-est — the cheapest', 'the most + adj — the most expensive'],
              ['So sánh bằng', 'as + adj + as — as fast as', 'as + adj + as — as reliable as'],
            ],
          },
          {
            t: 'table',
            head: ['Bất quy tắc', 'So sánh hơn', 'So sánh nhất'],
            rows: [
              ['good', 'better', 'the best'],
              ['bad', 'worse', 'the worst'],
              ['far', 'farther / further', 'the farthest / the furthest'],
              ['many / much', 'more', 'the most'],
              ['little', 'less', 'the least'],
            ],
          },
          {
            t: 'formula',
            v: 'Thấy "than" → so sánh hơn\nThấy "the … of / in / ever" → so sánh nhất\nThấy "as … as" → giữ nguyên tính từ, không thêm -er',
          },
          {
            t: 'struct',
            name: 'This model is lighter than the previous one.',
            vi: 'Mẫu này nhẹ hơn mẫu trước.',
            ex: 'It was **the most successful** campaign in the company\u2019s history.',
            note: 'Câu thứ hai có "the … in … history" nên dùng so sánh nhất.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'so-sanh',
            title: 'Cấu trúc "as … as" giữ nguyên tính từ',
            wrong: 'The price is as cheaper as the old one.',
            right: 'The price is as cheap as the old one.',
            why: '"as … as" là so sánh bằng nên không thêm -er, cũng không dùng more.',
          },
          {
            t: 'trap',
            type: 'so-sanh',
            title: 'So sánh nhất phải có "the"',
            wrong: 'It was most successful month in the company\u2019s history.',
            right: 'It was the most successful month in the company\u2019s history.',
            why: 'So sánh nhất luôn có "the" phía trước.',
          },
        ],
      },
    ],
  },

  {
    id: 'fixed',
    n: 4,
    title: 'Cụm cố định',
    en: 'Fixed phrases & order',
    gist: 'Tính từ đi với giới từ nào là cố định, phải học thuộc cụm.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          { t: 'lead', v: 'Mười cụm dưới đây phủ phần lớn câu hỏi "tính từ + giới từ" trong Part 5.' },
          {
            t: 'table',
            head: ['Cụm', 'Nghĩa'],
            rows: [
              ['responsible **for**', 'chịu trách nhiệm về'],
              ['eligible **for**', 'đủ điều kiện cho'],
              ['familiar **with**', 'quen thuộc với'],
              ['satisfied **with**', 'hài lòng với'],
              ['aware **of**', 'nhận thức được'],
              ['capable **of**', 'có khả năng'],
              ['interested **in**', 'quan tâm đến'],
              ['similar **to**', 'tương tự với'],
              ['available **to / for**', 'có sẵn cho'],
              ['subject **to**', 'tùy thuộc vào, có thể bị'],
            ],
          },
          {
            t: 'formula',
            v: 'Trật tự nhiều tính từ trước danh từ:\nÝ kiến → Kích thước → Tuổi → Hình dạng → Màu sắc → Nguồn gốc → Chất liệu → Mục đích + danh từ',
          },
          {
            t: 'struct',
            name: 'a beautiful large old building',
            vi: 'một tòa nhà cổ lớn và đẹp',
            ex: 'a small black leather bag',
            note: 'Ý kiến (beautiful) đứng trước kích thước (large), rồi tuổi (old). Sai trật tự vẫn hiểu được nhưng không tự nhiên.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'vi-tri',
            title: 'Danh từ ghép đứng trước danh từ, không phải tính từ',
            wrong: 'The company follows safe regulations.',
            right: 'The company follows safety regulations.',
            why: 'safety regulations, customer satisfaction, sales report là cụm danh từ ghép cố định. Khi 4 đáp án có cả danh từ lẫn tính từ, phải dịch thử xem cụm nào tự nhiên hơn.',
          },
        ],
      },
    ],
  },

  {
    id: 'traps',
    n: 5,
    title: 'Bẫy tổng hợp',
    en: 'Common traps',
    gist: 'Bốn nhóm bẫy hay mất điểm nhất khi làm câu tính từ.',
    sections: [
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'table',
            head: ['Câu hỏi', 'Chọn', 'Ví dụ'],
            rows: [
              ['Chỗ trống bổ nghĩa cho danh từ?', 'Tính từ', 'a **careful** review — một lần xem xét cẩn thận'],
              ['Sau be / become / seem / remain?', 'Tính từ', 'The task is **easy**. — Nhiệm vụ dễ.'],
              ['Bổ nghĩa cho động từ thường?', 'Trạng từ', 'Please review it **carefully**. — xem xét cẩn thận'],
              ['Đứng trước một tính từ khác?', 'Trạng từ', '**extremely** busy — cực kỳ bận'],
            ],
          },
          {
            t: 'table',
            head: ['Dạng', 'Nghĩa', 'Đi với', 'Ví dụ'],
            rows: [
              ['-ed', 'cảm thấy như thế nào', 'người', 'The staff were **satisfied**. — Nhân viên hài lòng.'],
              ['-ing', 'gây ra cảm xúc', 'vật, sự việc', 'The results were **satisfying**. — Kết quả đáng hài lòng.'],
            ],
          },
          {
            t: 'note',
            v: 'Cặp hay gặp: interested / interesting · excited / exciting · confused / confusing · disappointed / disappointing · surprised / surprising.',
          },
          {
            t: 'note',
            v: 'Nhiều tính từ -ed trong TOEIC mang nghĩa bị động: qualified candidates (ứng viên đủ năng lực), attached file (tệp đính kèm), limited time (thời gian có hạn), revised schedule (lịch đã sửa).',
          },
          {
            t: 'table',
            head: ['Cặp dễ nhầm', 'Nghĩa 1', 'Nghĩa 2'],
            rows: [
              ['economic / economical', 'thuộc về kinh tế', 'tiết kiệm'],
              ['considerable / considerate', 'đáng kể', 'chu đáo, biết quan tâm'],
              ['successful / successive', 'thành công', 'liên tiếp'],
              ['comprehensive / comprehensible', 'toàn diện', 'có thể hiểu được'],
              ['sensitive / sensible', 'nhạy cảm', 'hợp lý, khôn ngoan'],
              ['reliable / reliant', 'đáng tin cậy', 'phụ thuộc vào'],
            ],
          },
        ],
      },
    ],
  },
]

export const adjectiveMaster = {
  label: 'Bảng tra nhanh — thấy cấu trúc nào thì chọn gì',
  head: ['Thấy cấu trúc', 'Chọn'],
  hints: ['', ''],
  rows: [
    ['a / an / the / my / this + [ ___ ] + danh từ', 'Tính từ'],
    ['very / extremely / highly + [ ___ ] + danh từ', 'Tính từ'],
    ['be / become / seem / remain / stay + [ ___ ]', 'Tính từ'],
    ['make / keep / find + tân ngữ + [ ___ ]', 'Tính từ'],
    ['[ ___ ] + than', 'So sánh hơn'],
    ['the + [ ___ ] + danh từ (of / in / ever)', 'So sánh nhất'],
    ['động từ thường + tân ngữ + [ ___ ]', 'Trạng từ'],
  ],
}

export const adjectiveKindLabel = {
  position: 'Vị trí',
  structure: 'Dấu hiệu / Cấu trúc',
  trap: 'Bẫy thường gặp',
}

export const adjectiveErrLabel = {
  'vi-tri': 'Nhầm vị trí / từ loại',
  'adj-adv': 'Nhầm tính từ và trạng từ',
  'ed-ing': 'Nhầm đuôi -ed / -ing',
  'so-sanh': 'Nhầm cấp so sánh',
  'de-nham': 'Nhầm cặp từ dễ nhầm',
}
