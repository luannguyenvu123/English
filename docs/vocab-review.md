# Báo cáo kiểm tra Parse Từ vựng (`scripts/parse-vocab.ts`)

## 1. Thống kê đối chiếu số liệu

| File | Bài | Dòng có `(pos)` | Dòng cụm từ (`phrase`) | Dòng bảng/đặc biệt | Số thẻ sinh ra trước gộp |
| --- | --- | ---: | ---: | ---: | ---: |
| `vocab-noun.txt` | noun | 146 | 21 | 5 | 167 |
| `vocab-pronoun.txt` | pronoun | 112 | 4 | 21 | 177 |
| `vocab-adjective.txt` | adjective | 203 | 4 | 0 | 222 |
| `vocab-adverb.txt` | adverb | 164 | 12 | 0 | 183 |

- **Tổng dòng có `(pos)`**: **625** (đối chiếu tham khảo: ~625; noun 146, pronoun 112, adjective 203, adverb 164).
- **Tổng thẻ sau khi gộp trùng theo `term + pos`**: **600** thẻ.
- **Số `term` khác nhau (không phân biệt pos)**: **592** (đối chiếu tham khảo: ~483).
- **Số thẻ xuất hiện ở từ 2 bài trở lên**: **110** (đối chiếu tham khảo: ~106).
- **Số hàng bảng Từ hạn định & lượng từ (bài Danh từ)**: **5** hàng.
- **Số hàng bảng Đại từ 5 cột (bài Đại từ)**: **7** hàng.

## 2. Dòng parse lỗi
- Không có dòng lỗi.

## 3. Dòng nghi vấn / cần kiểm tra thủ công
- Không có dòng nghi vấn.

## 4. Term bị gộp do trùng bài mà có nghĩa khác nhau
- **competitor** (n) [noun, pronoun]: "đối thủ" + "đối thủ cạnh tranh"
- **training** (n) [noun, pronoun]: "sự đào tạo" + "khóa đào tạo"
- **announce** (v) [noun, pronoun]: "thông báo" + "công bố, thông báo"
- **join** (v) [noun, pronoun]: "tham gia, gia nhập" + "tham gia"
- **wear** (v) [noun, pronoun]: "mặc, đội, đeo" + "đeo, mặc"
- **available** (adj) [pronoun, adjective]: "còn trống, có sẵn" + "có sẵn, rảnh"
- **complaint** (n) [noun, adjective]: "lời phàn nàn" + "lời phàn nàn, khiếu nại"
- **survey** (n) [noun, adjective]: "khảo sát" + "cuộc khảo sát"
- **work** (v) [pronoun, adjective]: "làm việc; hoạt động (máy móc)" + "làm việc; hoạt động"
- **yet** (adv) [pronoun, adverb]: "(chưa) … cả, đến giờ" + "chưa (câu phủ định, câu hỏi)"
- **busy** (adj) [adjective, adverb]: "bận" + "đông đúc, bận"
- **complaint** (n) [noun, adjective, adverb]: "lời phàn nàn | lời phàn nàn, khiếu nại" + "khiếu nại"
- **delivery** (n) [noun, pronoun, adverb]: "sự giao hàng" + "việc giao hàng"
- **guest** (n) [noun, adverb]: "khách (khách sạn, sự kiện)" + "khách"
- **location** (n) [noun, adjective, adverb]: "vị trí, địa điểm" + "vị trí"
- **announce** (v) [noun, pronoun, adverb]: "thông báo | công bố, thông báo" + "công bố"
- **delay** (v) [pronoun, adverb]: "làm trễ, hoãn" + "làm trễ"
- **hire** (v) [adjective, adverb]: "thuê, tuyển dụng" + "tuyển dụng"
- **meet** (v) [adjective, adverb]: "đạt (chỉ tiêu)" + "kịp (hạn chót)"

## 5. Các dòng có dấu `/` đã tách thẻ hoặc gộp alias
- [GỘP ALIAS] vocab-noun.txt:20 — "Baggage / luggage (n): hành lý" → term="baggage", aliases=[luggage]
- [TÁCH 2 THẺ] vocab-pronoun.txt:14 — "This / that: cái này / cái đó (số ít)" → this | that
- [TÁCH 2 THẺ] vocab-pronoun.txt:15 — "These / those: những cái này / những cái đó (số nhiều)" → these | those
- [TÁCH 2 THẺ] vocab-pronoun.txt:16 — "That of / those of: cái của / những cái của (dùng khi so sánh)" → that of | those of
- [TÁCH 2 THẺ] vocab-pronoun.txt:20 — "Someone, somebody / something: ai đó / điều gì đó" → someone (somebody) | something
- [TÁCH 2 THẺ] vocab-pronoun.txt:21 — "Anyone, anybody / anything: bất kỳ ai / bất kỳ điều gì" → anyone (anybody) | anything
- [TÁCH 2 THẺ] vocab-pronoun.txt:22 — "No one, nobody / nothing: không ai / không có gì" → no one (nobody) | nothing
- [TÁCH 2 THẺ] vocab-pronoun.txt:23 — "Everyone, everybody / everything: mọi người / mọi thứ" → everyone (everybody) | everything
- [GỘP ALIAS] vocab-pronoun.txt:29 — "Each other / one another: lẫn nhau" → term="each other", aliases=[one another]
- [GỘP ALIAS] vocab-pronoun.txt:123 — "Register / sign up (v): đăng ký" → term="register", aliases=[sign up]
- [GỘP ALIAS] vocab-pronoun.txt:128 — "Want / wish (v): muốn" → term="want", aliases=[wish]
- [TÁCH 2 THẺ] vocab-pronoun.txt:135 — "Better / lower (adj): tốt hơn / thấp hơn" → better | lower
- [TÁCH 2 THẺ] vocab-pronoun.txt:144 — "Large / small (adj): rộng, lớn / nhỏ" → large | small
- [TÁCH 2 THẺ] vocab-pronoun.txt:145 — "Last week / last year: tuần trước / năm ngoái" → last week | last year
- [TÁCH 2 THẺ] vocab-pronoun.txt:146 — "New / old (adj): mới / cũ" → new | old
- [TÁCH 2 THẺ] vocab-pronoun.txt:150 — "Short / long (adj): ngắn / dài" → short | long
- [TÁCH 2 THẺ] vocab-adjective.txt:17 — "Careful / careless (adj): cẩn thận / bất cẩn" → careful | careless
- [TÁCH 2 THẺ] vocab-adjective.txt:24 — "Confused / confusing (adj): bối rối / gây khó hiểu" → confused | confusing
- [TÁCH 3 THẺ] vocab-adjective.txt:29 — "Daily / weekly / monthly (adj): hằng ngày / hằng tuần / hằng tháng" → daily | weekly | monthly
- [TÁCH 2 THẺ] vocab-adjective.txt:32 — "Disappointed / disappointing (adj): thất vọng / gây thất vọng" → disappointed | disappointing
- [TÁCH 2 THẺ] vocab-adjective.txt:40 — "Excited / exciting (adj): hào hứng / hấp dẫn" → excited | exciting
- [TÁCH 2 THẺ] vocab-adjective.txt:49 — "Full-time / part-time (adj): toàn thời gian / bán thời gian" → full-time | part-time
- [TÁCH 2 THẺ] vocab-adjective.txt:55 — "Interested / interesting (adj): quan tâm / thú vị" → interested | interesting
- [TÁCH 2 THẺ] vocab-adjective.txt:58 — "Long-term / short-term (adj): dài hạn / ngắn hạn" → long-term | short-term
- [TÁCH 2 THẺ] vocab-adjective.txt:72 — "Satisfied / satisfying (adj): hài lòng / đáng hài lòng" → satisfied | satisfying
- [TÁCH 2 THẺ] vocab-adjective.txt:79 — "Surprised / surprising (adj): ngạc nhiên / đáng ngạc nhiên" → surprised | surprising
- [TÁCH 2 THẺ] vocab-adjective.txt:82 — "Tired / tiring (adj): mệt mỏi / gây mệt mỏi" → tired | tiring
- [TÁCH 2 THẺ] vocab-adjective.txt:83 — "Two-day / three-hour (adj): kéo dài hai ngày / ba giờ" → two-day | three-hour
- [TÁCH 2 THẺ] vocab-adjective.txt:86 — "Useful / useless (adj): hữu ích / vô ích" → useful | useless
- [TÁCH 2 THẺ] vocab-adjective.txt:105 — "So / too (adv): quá, rất / quá (mức)" → so | too
- [GỘP ALIAS] vocab-adjective.txt:168 — "Seminar / workshop (n): buổi hội thảo" → term="seminar", aliases=[workshop]
- [GỘP ALIAS] vocab-adverb.txt:5 — "Almost / nearly (adv): gần như" → term="almost", aliases=[nearly]
- [TÁCH 2 THẺ] vocab-adverb.txt:29 — "Late / lately (adv): muộn / gần đây" → late | lately
- [GỘP ALIAS] vocab-adverb.txt:57 — "However / nevertheless: tuy nhiên" → term="however", aliases=[nevertheless]
- [TÁCH 2 THẺ] vocab-adverb.txt:58 — "Therefore / as a result: vì vậy / kết quả là" → therefore | as a result
- [TÁCH 2 THẺ] vocab-adverb.txt:59 — "Moreover / in addition: hơn nữa / ngoài ra" → moreover | in addition
- [GỘP ALIAS] vocab-adverb.txt:60 — "For example / for instance: ví dụ" → term="for example", aliases=[for instance]
- [TÁCH 2 THẺ] vocab-adverb.txt:61 — "First / then: đầu tiên / sau đó" → first | then
- [TÁCH 2 THẺ] vocab-adverb.txt:95 — "Breakfast / meal (n): bữa sáng / bữa ăn" → breakfast | meal
- [GỘP ALIAS] vocab-adverb.txt:108 — "Employee / staff (n): nhân viên" → term="employee", aliases=[staff]
- [TÁCH 2 THẺ] vocab-adverb.txt:143 — "Team / team leader (n): nhóm / trưởng nhóm" → team | team leader
- [TÁCH 2 THẺ] vocab-adverb.txt:146 — "Training program / training session (n): chương trình đào tạo / buổi đào tạo" → training program | training session
- [GỘP ALIAS] vocab-adverb.txt:162 — "Complete / finish (v): hoàn thành" → term="complete", aliases=[finish]
