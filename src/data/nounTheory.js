export const nounGroups = [
  {
    id: 'position',
    n: 1,
    title: 'Vị trí',
    en: 'Where nouns sit',
    gist: 'Nhìn từ đứng trước và sau chỗ trống là biết cần danh từ.',
    sections: [
      {
        label: 'Vị trí',
        tone: 'pos',
        blocks: [
          { t: 'lead', v: 'Đọc công thức từ trái sang phải. Ô [ ___ ] là chỗ trống cần điền.' },
          {
            t: 'table',
            cls: 'pos-tbl',
            head: ['Công thức', 'Chọn', 'Ví dụ nhanh'],
            rows: [
              ['a / an / the + [ ___ ]', 'Danh từ', '**the** meeting'],
              ['tính từ sở hữu + [ ___ ]', 'Danh từ', '**my** resume'],
              ['tính từ + [ ___ ]', 'Danh từ', 'a reliable **supplier**'],
              ['this / some / each / every + [ ___ ]', 'Danh từ', '**each** employee'],
              ['giới từ + [ ___ ]', 'Danh từ', 'for **training**'],
              ['[ ___ ] + động từ', 'Danh từ (chủ ngữ)', '**Production** has increased.'],
              ['ngoại động từ + [ ___ ]', 'Danh từ (tân ngữ)', 'approved **the request**'],
              ['the + [ ___ ] + of', 'Danh từ', 'the **development** of the app'],
            ],
          },
          {
            t: 'note',
            v: 'Tám vị trí này là tám chỗ duy nhất một danh từ đứng được trong câu Part 5.',
          },
        ],
      },
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'formula',
            v: '4 đáp án cùng một gốc từ (decide / decision / decisive / decisively)\n→ đây là câu hỏi từ loại. Chỉ cần xác định vị trí, không cần dịch câu.',
          },
          {
            t: 'struct',
            name: 'decide / decision / decisive / decisively',
            vi: 'quyết định (v) · sự quyết định (n) · quyết đoán (adj) · dứt khoát (adv)',
            ex: 'The board will **decide** tomorrow. / The board announced its **decision**.',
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
            type: 'vi-tri',
            title: 'Chọn động từ hoặc V-ing thay vì danh từ',
            wrong: 'She was praised for her lead.',
            right: 'She was praised for her leadership.',
            why: 'Sau tính từ sở hữu phải là danh từ. lead là động từ, leading là tính từ.',
          },
          {
            t: 'trap',
            type: 'so-it',
            title: 'Quên kiểm tra số ít / số nhiều',
            wrong: 'Many candidate applied for the job.',
            right: 'Many candidates applied for the job.',
            why: 'many + danh từ số nhiều. each + danh từ số ít.',
          },
        ],
      },
    ],
  },

  {
    id: 'suffix',
    n: 2,
    title: 'Đuôi từ',
    en: 'Noun suffixes',
    gist: 'Nhìn đuôi từ là đoán được danh từ, không cần dịch nghĩa.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'lead',
            v: 'Cột gốc từ cho thấy danh từ được tạo ra từ động từ hay tính từ nào.',
          },
          {
            t: 'table',
            head: ['Đuôi', 'Nghĩa', 'Ví dụ', 'Gốc từ'],
            rows: [
              ['-tion / -sion', 'hành động, quá trình', 'information, decision, promotion', 'inform, decide, promote'],
              ['-ment', 'hành động, kết quả', 'payment, agreement, management', 'pay, agree, manage'],
              ['-ness', 'tính chất, trạng thái', 'effectiveness, awareness, readiness', 'effective, aware, ready'],
              ['-ity', 'tính chất', 'quality, availability, security', 'available, secure'],
              ['-ance / -ence', 'trạng thái, hành động', 'performance, attendance, reference', 'perform, attend, refer'],
              ['-ship', 'mối quan hệ, vị trí', 'leadership, partnership, membership', 'leader, partner, member'],
              ['-al', 'hành động', 'approval, arrival, proposal, renewal', 'approve, arrive, propose, renew'],
              ['-ure', 'hành động, quy trình', 'closure, procedure, failure', 'close, proceed, fail'],
              ['-age', 'sự việc, số lượng', 'shortage, package, storage', 'short, pack, store'],
            ],
          },
          {
            t: 'table',
            head: ['Đuôi chỉ người', 'Ví dụ', 'Gốc từ'],
            rows: [
              ['-er / -or', 'manager, supervisor', 'manage, supervise'],
              ['-ist', 'specialist', 'special'],
              ['-ant', 'applicant, consultant', 'apply, consult'],
              ['-ee', 'employee, attendee', 'employ, attend'],
            ],
          },
          {
            t: 'note',
            v: '-ant thường là người làm (applicant). -ee thường là người nhận (employee).',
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
            title: 'Đuôi -al: khi nào là danh từ, khi nào là tính từ?',
            wrong: 'We are waiting for the manager\u2019s approve.',
            right: 'We are waiting for the manager\u2019s approval.',
            why: 'approval, arrival, proposal, renewal là danh từ. financial, additional, annual lại là tính từ. Phải xem vị trí.',
          },
          {
            t: 'trap',
            type: 'vi-tri',
            title: 'Đuôi -ive nhưng là danh từ',
            wrong: 'Please contact our sales represent.',
            right: 'Please contact our sales representative.',
            why: 'representative là danh từ chỉ người. Ngoài ra: executive, objective, alternative.',
          },
        ],
      },
    ],
  },

  {
    id: 'count',
    n: 3,
    title: 'Đếm được & không đếm được',
    en: 'Countable & uncountable',
    gist: 'Không đếm được thì không thêm -s và không đi với a / an.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'formula',
            v: 'Đếm được: a report → two reports\nKhông đếm được: information — không có "an information", không có "informations"',
          },
          {
            t: 'table',
            head: ['Cách tạo số nhiều', 'Ví dụ'],
            rows: [
              ['Thêm -s (đa số)', 'client → clients, order → orders'],
              ['Thêm -es sau -s, -sh, -ch, -x', 'branch → branches, tax → taxes'],
              ['phụ âm + y → bỏ y, thêm -ies', 'company → companies, delivery → deliveries'],
              ['nguyên âm + y → giữ y, thêm -s', 'survey → surveys, holiday → holidays'],
              ['bất quy tắc', 'person → people, child → children, man → men'],
              ['gốc Latin / Hy Lạp', 'analysis → analyses, criterion → criteria'],
            ],
          },
          {
            t: 'table',
            head: ['Danh từ không đếm được', 'Nghĩa'],
            rows: [
              ['information', 'thông tin'],
              ['equipment', 'thiết bị'],
              ['furniture', 'đồ nội thất'],
              ['advice', 'lời khuyên'],
              ['luggage / baggage', 'hành lý'],
              ['merchandise', 'hàng hóa'],
              ['machinery', 'máy móc'],
              ['feedback', 'phản hồi'],
              ['research', 'nghiên cứu'],
              ['access', 'quyền truy cập'],
              ['stationery', 'văn phòng phẩm'],
              ['knowledge', 'kiến thức'],
            ],
          },
          {
            t: 'note',
            v: 'Danh từ đuôi -ing chỉ lĩnh vực cũng không đếm được: marketing, accounting, advertising, training, seating, housing.',
          },
          {
            t: 'note',
            v: 'Muốn đếm thì dùng đơn vị: a piece of advice, two pieces of equipment.',
          },
          {
            t: 'table',
            head: ['Đi với', 'Lượng từ', 'Ví dụ'],
            rows: [
              ['đếm được, số ít', 'a / an, each, every, one, another', 'Each applicant must fill in the form.'],
              ['đếm được, số nhiều', 'many, a few, several, a number of, both, these, those', 'Several candidates were interviewed.'],
              ['không đếm được', 'much, a little, little, an amount of, a great deal of', 'We don\u2019t have much time.'],
              ['cả hai loại', 'some, any, a lot of, most, all, no', 'a lot of feedback / a lot of comments'],
            ],
          },
          {
            t: 'formula',
            v: 'A number of + danh từ số nhiều + động từ SỐ NHIỀU\nA number of employees have joined.\n\nThe number of + danh từ số nhiều + động từ SỐ ÍT\nThe number of employees has increased.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'so-it',
            title: 'Thêm -s cho danh từ không đếm được',
            wrong: 'We need more equipments and informations.',
            right: 'We need more equipment and information.',
            why: 'equipment, information, advice, furniture, feedback không bao giờ thêm -s.',
          },
          {
            t: 'trap',
            type: 'so-it',
            title: 'Dùng a / an với danh từ không đếm được',
            wrong: 'She gave me an advice.',
            right: 'She gave me a piece of advice.',
            why: 'Không đếm được thì không đi với a / an. Phải dùng đơn vị đếm.',
          },
          {
            t: 'trap',
            type: 'so-it',
            title: 'much và many',
            wrong: 'We received much complaints.',
            right: 'We received many complaints.',
            why: 'many + danh từ số nhiều. much + danh từ không đếm được.',
          },
        ],
      },
    ],
  },

  {
    id: 'person',
    n: 4,
    title: 'Người & vật',
    en: 'Person vs thing',
    gist: 'Cùng một gốc, một dạng chỉ người, một dạng chỉ vật hoặc sự việc.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'lead',
            v: 'Đề hay cho cả hai dạng cùng gốc. Phải xét nghĩa và ngữ pháp trước khi chọn.',
          },
          {
            t: 'table',
            head: ['Chỉ người', 'Chỉ vật / sự việc'],
            rows: [
              ['applicant — người nộp đơn', 'application — đơn, sự nộp đơn'],
              ['employee / employer', 'employment — việc làm'],
              ['attendee — người tham dự', 'attendance — sự tham dự, số người tham dự'],
              ['consultant — chuyên gia tư vấn', 'consultation — buổi tư vấn'],
              ['supervisor — người giám sát', 'supervision — sự giám sát'],
              ['competitor — đối thủ', 'competition — sự cạnh tranh'],
              ['participant — người tham gia', 'participation — sự tham gia'],
            ],
          },
          {
            t: 'formula',
            v: 'Kiểm tra hai điều:\n1. Nghĩa — động từ trong câu cần một người hay một sự việc?\n2. Ngữ pháp — danh từ chỉ người là đếm được. Ở số ít phải có a / an / the đứng trước.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'nguoi-vat',
            title: 'Chọn danh từ chỉ người khi câu cần sự việc',
            wrong: 'Please submit your applicant by Friday.',
            right: 'Please submit your application by Friday.',
            why: 'Nộp đơn là nộp vật, không nộp người. application = đơn.',
          },
          {
            t: 'trap',
            type: 'nguoi-vat',
            title: 'Số nhiều chỉ người không có mạo từ',
            wrong: 'All applicant must bring an ID card.',
            right: 'All applicants must bring an ID card.',
            why: 'Không có a / an / the phía trước nên phải dùng dạng số nhiều.',
          },
        ],
      },
    ],
  },

  {
    id: 'compound',
    n: 5,
    title: 'Danh từ ghép',
    en: 'Compound noun',
    gist: 'Danh từ đứng trước bổ nghĩa thường ở dạng số ít.',
    sections: [
      {
        label: 'Dấu hiệu & cấu trúc',
        tone: 'str',
        blocks: [
          {
            t: 'lead',
            v: 'Hai danh từ đứng liền nhau. Danh từ đầu bổ nghĩa cho danh từ sau.',
          },
          {
            t: 'table',
            head: ['Danh từ ghép', 'Nghĩa'],
            rows: [
              ['customer satisfaction', 'sự hài lòng của khách hàng'],
              ['safety regulations', 'quy định an toàn'],
              ['application form', 'mẫu đơn đăng ký'],
              ['expiration date', 'ngày hết hạn'],
              ['job opening', 'vị trí tuyển dụng'],
              ['sales representative', 'nhân viên kinh doanh'],
            ],
          },
          {
            t: 'note',
            v: 'Ngoại lệ: sales, savings, customs luôn ở dạng -s khi đứng trước. sales department, savings account, customs office.',
          },
        ],
      },
      {
        label: 'Bẫy thường gặp',
        tone: 'trap',
        blocks: [
          {
            t: 'trap',
            type: 'so-it',
            title: 'Thêm -s cho danh từ đứng trước',
            wrong: 'customers satisfaction',
            right: 'customer satisfaction',
            why: 'Danh từ bổ nghĩa giữ dạng số ít. Chỉ sales, savings, customs là ngoại lệ.',
          },
        ],
      },
    ],
  },
]

export const nounMaster = {
  label: 'Bảng đối chiếu — 5 chức năng của danh từ',
  head: ['Chức năng', 'Vị trí', 'Ví dụ'],
  hints: ['', '', ''],
  rows: [
    ['Chủ ngữ', 'đầu câu, trước động từ', '**The manager** approved the plan.'],
    ['Tân ngữ của động từ', 'sau ngoại động từ', 'We signed **the contract**.'],
    ['Tân ngữ của giới từ', 'sau giới từ', 'responsible for **training**'],
    ['Bổ ngữ', 'sau to be / become / remain', 'Mr. Kim is our new **director**.'],
    ['Bổ nghĩa cho danh từ', 'trước một danh từ khác', '**safety** regulations'],
  ],
}

export const nounKindLabel = {
  position: 'Vị trí',
  structure: 'Dấu hiệu / Cấu trúc',
  trap: 'Bẫy thường gặp',
}

export const nounErrLabel = {
  'vi-tri': 'Nhầm vị trí / từ loại',
  'so-it': 'Nhầm số ít / số nhiều / không đếm được',
  'nguoi-vat': 'Nhầm danh từ chỉ người / vật',
}
