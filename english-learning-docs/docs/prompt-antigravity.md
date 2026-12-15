# MỤC TIÊU
Xây dựng web học tiếng Anh bằng ReactJS (hướng TOEIC Part 5) cho người MẤT GỐC tiếng Anh. Giai đoạn đầu gồm: học ngữ pháp 4 bài (Danh từ, Đại từ, Tính từ, Trạng từ), luyện tập trắc nghiệm và xem từ vựng theo từng bài. Về sau sẽ thêm flashcard từ vựng kiểu Quizlet, nên kiến trúc và dữ liệu phải sẵn sàng mở rộng.

# NGUỒN NỘI DUNG (đọc toàn bộ trước khi làm)
1. `docs/Grammar-source.md`: lý thuyết 4 bài (bảng, ví dụ có dịch tiếng Việt) và bài tập trắc nghiệm A/B/C/D:
   - Danh từ 20 câu, Đại từ 30 câu, Tính từ 30 câu.
   - Trạng từ: Phần A 10 câu, Phần B 20 câu tổng hợp cả 4 loại từ.
2. `docs/vocab/vocab-noun.txt`, `vocab-pronoun.txt`, `vocab-adjective.txt`, `vocab-adverb.txt`: từ vựng của từng bài.
Giữ nguyên nội dung gốc, không tóm tắt hay viết lại lý thuyết.

# CÔNG NGHỆ
- React + Vite + TypeScript, React Router, Tailwind CSS.
- KHÔNG backend, KHÔNG đăng nhập ở giai đoạn đầu. Lưu tiến độ bằng localStorage nhưng bọc qua một lớp `storage service` để sau này thay bằng API được.
- Toàn bộ nội dung nằm trong JSON ở `src/data/`, tách khỏi component.
- Code đơn giản, dễ đọc, có comment ở chỗ quan trọng. Người viết yêu cầu này là fresher nên không over-engineer.

# NGUYÊN TẮC HỌC: LÝ THUYẾT VÀ THỰC HÀNH ĐI SONG SONG
- Trang bài học chia 2 cột trên desktop: trái là lý thuyết, phải là panel "Thử ngay" gồm vài câu liên quan đúng mục đang đọc. Trên mobile dùng tab "Lý thuyết | Luyện tập | Từ vựng".
- Sau mỗi mục lý thuyết lớn có khối "Kiểm tra nhanh" 2-3 câu lấy từ ngân hàng câu hỏi của bài (gắn `sectionId` khi xác định được mục phù hợp).
- Cuối bài có "Bài tập đầy đủ" đủ số câu như file gốc.

# DÀNH CHO NGƯỜI MẤT GỐC
- Giao diện toàn bộ tiếng Việt. Thuật ngữ (linking verb, countable, suffix...) có tooltip giải thích tiếng Việt đơn giản.
- Câu ví dụ tiếng Anh có nút phát âm (Web Speech API, en-US) và nút ẩn/hiện bản dịch.
- Từ in đậm (**...**) trong ví dụ của file gốc phải được tô nổi bật bằng `<mark>`.
- Mỗi loại từ có một màu cố định xuyên suốt app (danh từ, đại từ, tính từ, trạng từ).
- Chữ to, dễ đọc, mobile-first, tương phản tốt.

# CHẾ ĐỘ LÀM BÀI
1. Luyện tập: chọn đáp án là hiện đúng/sai ngay, kèm giải thích tiếng Việt và bản dịch câu.
2. Kiểm tra: tính giờ (gợi ý 30 giây/câu), chỉ hiện kết quả ở cuối, có màn tổng kết điểm, danh sách câu sai và mức tự đánh giá theo gợi ý của file gốc.
3. Làm lại câu sai.
4. "Sổ câu sai" gom mọi câu sai từ tất cả các bài để ôn lại.
5. Bài "Tổng hợp" từ Phần B của bài Trạng từ (câu 11-30).

# DỮ LIỆU CÂU HỎI
`questions[]`: id, lessonId, sectionId?, part?, stem (chứa `______`), options {A,B,C,D}, answer, explanationVi, translationVi (có thể null), answerStatus.

QUAN TRỌNG: file gốc KHÔNG có đáp án. 110 câu bài tập chỉ có đề, không có đáp án và giải thích. Hãy:
- Tự xác định đáp án đúng theo lý thuyết trong file và viết giải thích ngắn bằng tiếng Việt (ví dụ: "Sau mạo từ `the` cần danh từ").
- Gắn `answerStatus: "ai-generated"` cho mọi câu. Không ghi là đã kiểm chứng.
- Xuất `docs/answers-to-review.md` liệt kê toàn bộ câu kèm đáp án đã chọn và lý do, đánh dấu riêng các câu không chắc chắn để tôi kiểm tra.
- Một số bài tập có bản dịch, một số không (dạng bảng ở Đại từ phần sau và Phần A/B của Trạng từ). Không có thì để `translationVi: null`, đừng bịa.

Bài tập trong file có 3 định dạng: danh sách đánh số có đáp án cùng dòng, danh sách đánh số có đáp án ở gạch đầu dòng con, và dạng bảng. Viết script một lần `scripts/parse-grammar.ts` để parse, sau đó tự kiểm tra số câu mỗi bài khớp (20 / 30 / 30 / 10 / 20) và đủ 4 đáp án A-D.

# TỪ VỰNG THEO TỪNG BÀI
## Định dạng 4 file vocab
- Dòng tiêu đề nhóm viết HOA (ví dụ "DANH TỪ", "ĐỘNG TỪ", "CỤM TỪ KHÁC") → trường `group`.
- Dòng từ: `Term (pos): nghĩa tiếng Việt – ghi chú – dạng liên quan`. Ghi chú gồm "không đếm được", "chỉ người", "số nhiều: x", "danh từ đuôi -ive"; dạng liên quan như `accessible (adj)` hoặc `gốc: near`.
- Dòng KHÔNG có `(pos)` là cụm từ/collocation → `type: "phrase"`.
- Số liệu đối chiếu: khoảng 625 dòng có pos (noun 146, pronoun 112, adjective 203, adverb 164), khoảng 483 term khác nhau, trong đó 106 term xuất hiện ở hơn một bài.

## Quy tắc parse (không đoán mò, chỗ nào không chắc thì ghi vào review)
- pos gồm: n, v, adj, adv, prep và dạng gộp như `v/n`.
- Ngoặc thứ hai không phải pos là giới từ hoặc cụm đi kèm. Ví dụ `Available (for / to) (adj)`, `Meet (a target) (v)`: term chính là "available", "meet"; phần trong ngoặc lưu vào `collocation`.
- `A / B (adj): nghĩa1 / nghĩa2` (ví dụ careful / careless) → tách 2 thẻ khi số vế khớp nhau. Nếu chỉ có một nghĩa (ví dụ `Baggage / luggage (n): hành lý`) → 1 thẻ, từ còn lại vào `aliases`.
- Trùng term + pos giữa các bài → 1 thẻ, `lessonIds` chứa tất cả bài liên quan. Nghĩa khác nhau (ví dụ "yet", "busy", "wear") thì gộp các nghĩa lại và ghi vào review.
- Nhóm "TỪ HẠN ĐỊNH VÀ LƯỢNG TỪ" cuối file danh từ là kiến thức ngữ pháp, không phải thẻ từ: hiển thị thành bảng tham khảo trong bài Danh từ.
- File đại từ: phần đầu (nhân xưng, sở hữu, phản thân) là BẢNG biến đổi theo hàng, không phải từ đơn. Hiển thị thành bảng 5 cột (chủ ngữ | tân ngữ | tính từ sở hữu | đại từ sở hữu | phản thân), mỗi dạng thành 1 thẻ có nhãn vai trò (`type: "pronounForm"`). Cẩn thận hàng "It" chỉ có 4 dạng (không có đại từ sở hữu), hàng "You" có 2 dạng phản thân, hàng "He" có `his` lặp 2 lần. Không map theo vị trí một cách máy móc.

## Dữ liệu `vocab[]`
id, term, pos, meaningVi, group, type (word | phrase | pronounForm), aliases[], collocation?, note?, uncountable?, isPerson?, pluralForm?, related[{term,pos}], lessonIds[], sourceFile.
Chỉ dùng dữ liệu có trong file. KHÔNG tự thêm câu ví dụ hay nghĩa mới.

## Giao diện từ vựng (giai đoạn đầu)
- Mỗi bài có tab "Từ vựng": danh sách có tìm kiếm, lọc theo loại từ và theo nhóm, nút phát âm, nút đánh dấu "đã thuộc" (lưu qua storage service).
- `/vocab` hiển thị toàn bộ từ vựng, lọc theo bài.
- CHƯA làm flashcard kiểu Quizlet ở lần này. Nhưng schema phải đủ để sau này làm flashcard, ôn tập lặp lại ngắt quãng (spaced repetition) và trắc nghiệm từ vựng mà không phải đổi cấu trúc.

## Kiểm tra từ vựng
Viết `scripts/parse-vocab.ts`, in báo cáo số dòng parse của từng file đối chiếu với số liệu trên. Xuất `docs/vocab-review.md` liệt kê: dòng parse lỗi, dòng nghi vấn, term bị gộp do trùng mà nghĩa khác nhau, các dòng `A / B` đã tách hoặc gộp.

# MÀN HÌNH
- `/` Trang chủ: 4 bài học, tiến độ từng bài, nút "Tiếp tục học".
- `/lesson/:id` Lý thuyết + luyện tập song song + tab Từ vựng.
- `/quiz/:lessonId` Làm bài (luyện tập hoặc kiểm tra).
- `/mistakes` Sổ câu sai.
- `/vocab` Toàn bộ từ vựng, lọc theo bài.

# CÁCH LÀM VIỆC
1. Dùng Planning mode trước: đưa ra implementation plan và danh sách file sẽ tạo, chờ tôi duyệt rồi mới code.
2. Làm theo giai đoạn:
   - GĐ1: dữ liệu + parse (ngữ pháp, câu hỏi, từ vựng) + trang bài học + tab Từ vựng + `/vocab`.
   - GĐ2: làm bài, chấm điểm, Sổ câu sai.
   - GĐ3: phát âm, tooltip, hoàn thiện giao diện.
   - GĐ4 (CHƯA làm lúc này): flashcard kiểu Quizlet.
3. Sau mỗi giai đoạn chạy được `npm run dev` không lỗi và tóm tắt ngắn những gì đã làm.
4. Không thêm tính năng ngoài danh sách trên khi chưa hỏi tôi.
