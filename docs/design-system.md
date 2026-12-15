# Design System — TOEIC Part 5 cho người mất gốc

> Tài liệu tổng hợp từ quy trình `ui-ux-pro-max` (`--design-system`, `--domain style`, `--domain typography`, `--domain google-fonts`, `--domain color`, `--domain ux`, `--stack react`, `--stack html-tailwind`) kết hợp yêu cầu đặc thù của ứng dụng học ngữ pháp + flashcard tiếng Việt.

---

## 1. Kết quả rà soát `ui-ux-pro-max` & Điều chỉnh cho sản phẩm

- **Đề xuất mặc định của `--design-system`**: Style *Claymorphism* (tím `#7C3AED`, font *Baloo 2* / *Comic Neue*) — **không phù hợp** vì thiên về ứng dụng trẻ em, lạm dụng tím và bo tròn bồng bềnh gây mỏi mắt khi đọc lý thuyết dài.
- **Kết quả tìm kiếm bổ sung được chọn làm nền tảng**:
  - **Style**: *Minimalism & Swiss Style* + *Dark Mode Accessible* (ưu tiên khoảng trắng, phân cấp chữ, tương phản chữ ≥ 4.5:1, không đổ bóng thừa, không gradient).
  - **UX**: `max-w-prose` (60–75 ký tự/dòng cho phần đọc), `line-height` 1.6–1.75, `overflow-x-auto` gói riêng trong khung bảng trên mobile, tôn trọng `prefers-reduced-motion`, `focus-visible:ring-2`, vùng chạm tối thiểu 44px cho nút tương tác chính.
  - **Fonts (đã kiểm tra subset `vietnamese` trong `google-fonts.csv`)**:
    - *Hướng A*: `Newsreader` (serif biên tập, biến thiên `opsz`) + `Be Vietnam Pro` (sans-serif tối ưu dấu tiếng Việt).
    - *Hướng B*: `Bricolage Grotesque` (display sans cá tính) + `Plus Jakarta Sans` (body sans rõ nét).
  - **Chuỗi kiểm tra dấu tiếng Việt bắt buộc**: `"Ăn ơi, đường ướt: ạ ẳ ẫ ệ ổ ự"`.

---

## 2. Hướng thiết kế đã chọn: Hướng A — Sổ Tay Học Thuật Ấm *(Warm Paper Editorial)*

> Đã chọn **Hướng A** vì ứng dụng phục vụ người mất gốc học nhiều lý thuyết, bảng biểu và ví dụ dài: nền giấy ấm giảm chói khi đọc lâu, font serif `Newsreader` tạo cảm giác giáo trình/từ điển chuẩn mực, kết hợp `Be Vietnam Pro` hiển thị dấu tiếng Việt rõ nét tuyệt đối.

| Tiêu chí | Hướng A (Đã chọn): Sổ Tay Học Thuật Ấm *(Warm Paper Editorial)* | Hướng B (Phương án đối chiếu): Thư Viện Thụy Sĩ Sắc Nét |
| --- | --- | --- |
| **Cảm giác tổng thể** | Như cuốn sổ tay luyện thi in trên giấy ấm, đường kẻ mảnh, phân cấp biên tập tĩnh tâm để đọc lâu | Như bàn học tối giản chuẩn Swiss Grid: phẳng, viền sắc nét, độ tương phản cao, dứt khoát |
| **Nền Sáng / Tối** | `#FAF7F2` (giấy kem) / `#141210` (than ấm) | `#F6F7F9` (xám lạnh) / `#0C0F14` (đêm sâu) |
| **Bề mặt Card Sáng / Tối** | `#FFFFFF` / `#1E1B18` | `#FFFFFF` / `#141922` |
| **Màu nhấn chính Sáng / Tối** | Xanh mực `#1D4ED8` / `#60A5FA` | Xanh đại dương `#0F4C81` / `#38BDF8` |
| **Cặp font** | `Newsreader` (tiêu đề) + `Be Vietnam Pro` (nội dung) | `Bricolage Grotesque` (tiêu đề) + `Plus Jakarta Sans` (nội dung) |
| **Bo góc đặc trưng** | `6px–12px` (mềm vừa, như trang giấy) | `4px–10px` (vuông vắn, kỷ luật) |

---

## 3. Bảng màu chuẩn (Sáng + Tối, đảm bảo chữ ≥ 4.5:1)

### 3.1. Bề mặt & Chữ (CSS Variables tham chiếu)

| Token | Hướng A (Sáng) | Hướng A (Tối) | Hướng B (Sáng) | Hướng B (Tối) |
| --- | --- | --- | --- | --- |
| `--bg-page` | `#FAF7F2` | `#141210` | `#F6F7F9` | `#0C0F14` |
| `--bg-surface` | `#FFFFFF` | `#1E1B18` | `#FFFFFF` | `#141922` |
| `--bg-surface-muted` | `#F3EFE6` | `#292520` | `#ECEFF4` | `#1D2432` |
| `--text-primary` | `#1C1917` | `#F5F2EB` | `#0F172A` | `#F1F5F9` |
| `--text-secondary` | `#44403C` | `#D6D3CD` | `#334155` | `#CBD5E1` |
| `--text-muted` | `#57534E` | `#A8A29E` | `#475569` | `#94A3B8` |
| `--border-default` | `#E7E0D3` | `#332E28` | `#DCE2EA` | `#252E3F` |
| `--border-strong` | `#CFC5B4` | `#4D453C` | `#B8C4D4` | `#3B4861` |
| `--accent-primary` | `#1D4ED8` | `#60A5FA` | `#0F4C81` | `#38BDF8` |

### 3.2. Màu cố định 4 loại từ (giữ nhận diện xuyên suốt, tương phản ≥ 4.5:1)

| Loại từ | Vai trò | Sáng (Nền nhẹ / Chữ / Viền) | Tối (Nền nhẹ / Chữ / Viền) | Nút đặc (Chữ trắng) |
| --- | --- | --- | --- | --- |
| **Danh từ (`noun`)** | Xanh dương | `#EFF6FF` / `#1E40AF` / `#BFDBFE` | `#172554` / `#BFDBFE` / `#1D4ED8` | `#1D4ED8` |
| **Đại từ (`pronoun`)** | Tím trầm | `#F5F3FF` / `#5B21B6` / `#DDD6FE` | `#2E1065` / `#DDD6FE` / `#6D28D9` | `#6D28D9` |
| **Tính từ (`adjective`)** | Hổ phách | `#FFFBEB` / `#92400E` / `#FDE68A` | `#451A03` / `#FDE68A` / `#B45309` | `#B45309` |
| **Trạng từ (`adverb`)** | Xanh lục | `#ECFDF5` / `#065F46` / `#A7F3D0` | `#022C22` / `#A7F3D0` / `#047857` | `#047857` |

### 3.3. Màu trạng thái phản hồi (luôn đi kèm icon + nhãn chữ)

- **Đúng (`success`)**: Sáng `#ECFDF5` / chữ `#065F46` / viền `#059669`; Tối `#052E16` / chữ `#A7F3D0` / viền `#10B981` + icon Check.
- **Sai (`danger`)**: Sáng `#FEF2F2` / chữ `#991B1B` / viền `#DC2626`; Tối `#450A0A` / chữ `#FECACA` / viền `#EF4444` + icon X.
- **Cảnh báo / Đánh dấu từ khóa (`<mark>`)**: Sáng `#FEF3C7` / chữ `#451A03`; Tối `#78350F` / chữ `#FEF3C7`.

---

## 4. Thang cỡ chữ, Spacing, Bo góc, Đổ bóng & Chuyển động

### 4.1. Thang cỡ chữ (Typography Scale)
- **Display / Flashcard Term**: `32px–40px` (`2rem–2.5rem`), `font-weight: 700–800`, `line-height: 1.15`.
- **H1 (Tiêu đề trang / Bài học)**: `28px–34px` (`1.75rem–2.125rem`), `line-height: 1.25`.
- **H2 (Mục lớn lý thuyết)**: `20px–24px` (`1.25rem–1.5rem`), `line-height: 1.35`.
- **H3 (Tiểu mục / Card title)**: `17px–19px` (`1.0625rem–1.1875rem`), `line-height: 1.4`.
- **Body (Nội dung đọc chính)**: **`16px–17px`** (`1rem–1.0625rem`), `line-height: 1.65`, độ rộng dòng giới hạn `max-w-[68ch]` (60–75 ký tự).
- **UI / Table / Button**: `14px–15px` (`0.875rem–0.9375rem`).
- **Caption / Badge / Nhãn**: `12px–13px` (`0.75rem–0.8125rem`).

### 4.2. Spacing & Layout Rhythm (bội số 4px / 8px)
- Container tối đa: `1200px` (`max-w-6xl` hoặc `max-w-7xl` khi có cột "Thử ngay").
- Gutter ngang: `16px` mobile (`375px`), `24px` desktop (`1280px`).
- Khoảng cách giữa các section lớn: `24px–32px`.
- Padding trong Card / Panel: `16px` mobile, `20px–24px` desktop.
- Vùng chạm tối thiểu cho nút tương tác chính: `min-height: 44px`.

### 4.3. Bo góc & Đổ bóng (Elevation tối giản)
- **Bo góc**: Button/Input `8px`, Badge `6px` (hoặc `9999px` cho pill đếm số), Card `12px`, Flashcard chính `16px`.
- **Đổ bóng**: Mặc định dùng viền `1px solid var(--border-default)` thay vì shadow dày; chỉ dùng bóng rất nhẹ cho Flashcard nổi bật và Tooltip/Popover (`0 4px 16px -4px rgb(0 0 0 / 0.12)`).

### 4.4. Chuyển động & `prefers-reduced-motion`
- Hover/focus/button transition: `150ms cubic-bezier(0.2, 0.8, 0.2, 1)` (không gây nhảy layout).
- Lật thẻ Flashcard 3D: `420ms cubic-bezier(0.22, 1, 0.36, 1)` (`perspective: 1200px`).
- Khi bật `@media (prefers-reduced-motion: reduce)`: tắt hiệu ứng xoay 3D/transition dài (`transition-duration: 0.01ms !important`), chuyển mặt thẻ tức thì rõ ràng.

---

## 5. Danh sách Nên làm & Không nên làm

### NÊN làm
- Giữ thứ bậc chữ và đường phân cách rõ ràng giữa khu vực đọc (60–75 ký tự/dòng) và khu vực thao tác ("Thử ngay", Quiz).
- Gói mọi bảng dữ liệu trong khung cuộn ngang cục bộ (`overflow-x-auto`) kèm chỉ báo cuộn mượt trên `375px`.
- Mọi trạng thái đúng/sai phải có biểu tượng (`Check`, `X`) và nhãn chữ đi kèm màu.
- Mọi thành phần tương tác có đủ trạng thái: `hover`, `focus-visible`, `disabled`, `loading`/`speaking`, và `empty` (trạng thái rỗng).
- Dùng duy nhất bộ icon **Lucide** (`lucide-react`) đồng nhất nét `strokeWidth={1.85}`.

### KHÔNG nên làm
- Không dùng gradient tím/indigo, chữ gradient, hay glassmorphism/blur nặng nề.
- Không dùng emoji thay cho icon điều hướng/chức năng.
- Không nhồi mọi nội dung vào cùng một kiểu thẻ bo tròn + đổ bóng giống hệt nhau.
- Không dùng cấu trúc landing page "hero căn giữa + 3 ô tính năng" cho Trang chủ ứng dụng học.
- Không đổi logic dữ liệu, cấu trúc `vocab.json`/`lessons.json`/`questions.json`, route, hoặc dữ liệu `localStorage` hiện tại.
