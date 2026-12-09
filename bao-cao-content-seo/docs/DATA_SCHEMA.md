# Cấu trúc dữ liệu (15 tab)

Phiên bản 2.1. Cột đánh số từ 1 (A = 1). "Script" = do script ghi, không sửa tay (tab bị khóa ở chế độ cảnh báo).

## Tổng quan

| Nhóm | Tab | Ai ghi | Màu tab |
|---|---|---|---|
| Hướng dẫn | `HUONG_DAN`, `TONG_HOP` | Script | Xanh dương |
| Cài đặt | `CONFIG`, `KW_FOLLOW_LIST` | Người dùng | Nâu |
| Dán đè mỗi kỳ | `RAW_GSC`, `RAW_LEADS`, `RAW_GROSS`, `RAW_ONLINE`, `RAW_AHREFS`, `RAW_SPIN`, `RAW_SPIN_BAI` | Người dùng | Xám |
| Lịch sử | `BAI_DANG`, `LS_BAI`, `LS_KW`, `LS_TONG`, `LOG` | Script | Xanh lá |

Tab khác trong file (ví dụ `KW_FOLLOW` cũ) không thuộc hệ thống, script không đọc.

---

## CONFIG

Script đọc theo **nhãn cột A**, không theo số dòng.

| Nhãn (cột A) | Giá trị (cột B) | Ai nhập |
|---|---|---|
| Loại kỳ | Tuần / Tháng | Script tự điền khi Cập nhật kỳ; nhập tay khi Cập nhật lẻ |
| Ngày bắt đầu kỳ | Ngày | Như trên |
| Ngày kết thúc kỳ | Tự tính | Script |
| Mã kỳ | Tự tính | Script |
| ID file plan | ID Google Sheet plan | Người dùng |
| Tên tab plan | `PLAN CONTENT` | Người dùng |
| Dòng tiêu đề tab plan | `8` | Người dùng |
| Ngưỡng traffic cảnh báo "0 lead" | `500` | Người dùng |
| Ngưỡng đổi hạng (bậc) | `5` | Người dùng |
| Thư mục tin tức | `/tin-tuc/` | Người dùng |
| Traffic toàn website (nhập tay, nếu có) | Trống = cộng RAW_GSC | Người dùng |
| Traffic trang tin tức (nhập tay, nếu có) | Trống = cộng RAW_GSC | Người dùng |
| Ngày export Ahrefs được trễ tối đa (ngày) | `3` | Người dùng |
| Ngày export Ahrefs | Ngày export file đang dán; để trống + RAW_AHREFS trống = bỏ qua. Tự xóa sau khi chạy | Người dùng |
| Hạng bài lấy từ Spin từ kỳ bắt đầu ngày | `29/11/2026`. Kỳ bắt đầu từ ngày này: hạng bài lấy RAW_SPIN_BAI; trước đó giữ Ahrefs | Người dùng |

## KW_FOLLOW_LIST

| # | Cột | Ý nghĩa |
|---|---|---|
| 1 | Từ khóa | KW follow (giữ nguyên cách viết giữa các kỳ) |
| 2 | Volume | Tham khảo |
| 3 | URL mục tiêu | URL mong muốn rank — dùng để xét Đúng / Sai URL |
| 4 | Ghi chú | Tự do |

## Tab RAW

| Tab | Nội dung | Cột script đọc (tìm theo tên) |
|---|---|---|
| `RAW_GSC` | Search Analytics for Sheets, Group by = Page | Page / Trang hàng đầu / Top pages / URL · Clicks / Lượt nhấp · Impressions / Hiển thị. **I1 = Từ ngày, I2 = Đến ngày** |
| `RAW_LEADS` | Power BI, KPI Tổng Order = 0 | Dòng bộ lọc (Order + Date) · `Final Url` · `Tổng` |
| `RAW_GROSS` | Power BI, Order = 2 | Như trên |
| `RAW_ONLINE` | Power BI, Order = 3 | Như trên |
| `RAW_AHREFS` | Ahrefs Organic keywords | `Keyword` · cột có chữ `position` · cột có chữ `url` · cột có chữ `traffic` (bỏ previous / change / value) · `Volume` |
| `RAW_SPIN` | Spin editor — bộ KW follow | `Từ khóa` · `Vị trí` · `Ngày cập nhật` (dd-mm-yyyy) · `Liên kết hiển thị`. Vị trí `>100` = ngoài Top 100 |
| `RAW_SPIN_BAI` | Spin editor — KW chính của bài đăng (cột Keywords trong plan) | Cùng định dạng RAW_SPIN |

## BAI_DANG — mỗi lần đăng bài 1 dòng, số của kỳ mới nhất

| # | Cột | Ý nghĩa |
|---|---|---|
| 1 | Mã đăng | Khóa bài \| ngày đăng \| Type |
| 2 | Khóa bài | `tin-tuc#<ID>` hoặc URL chuẩn hóa |
| 3 | URL | URL xuất bản |
| 4 | Tên bài (Keywords) | Cột Keywords của plan |
| 5–10 | Type, Pillar, Nhóm, Goal, PIC, Người giao | Từ plan |
| 11 | Ngày xuất bản | yyyy-MM-dd |
| 12 | Dòng plan | Số dòng trong tab PLAN CONTENT |
| 13 | Kỳ tính | Mã kỳ của các cột 14–22 |
| 14 | Hạng trước Audit | Chỉ bài Audit |
| 15 | Hạng kỳ này | Số, `>100`, "Chưa check" (Spin) hoặc "Chưa có dữ liệu" (Ahrefs) |
| 16 | Δ hạng | Dương = tăng hạng |
| 17 | Top KW (Ahrefs) | |
| 18–21 | Traffic kỳ, Leads kỳ, Gross kỳ, Đơn kỳ | Số trong kỳ của khóa bài |
| 22 | Cảnh báo | Nhiều cảnh báo cách nhau dấu phẩy |
| 23 | Nguồn hạng | Spin editor / Spin editor (từ tuần W…) / Chưa check / Ahrefs |
| 24 | URL đang rank | Theo Spin |

## LS_BAI — từng bài × từng kỳ (lũy kế)

| # | Cột | # | Cột |
|---|---|---|---|
| 1 | Loại kỳ | 11 | Đơn online |
| 2 | Mã kỳ | 12 | Top KW (Ahrefs) |
| 3 | Từ ngày | 13 | Hạng |
| 4 | Đến ngày | 14 | Ahrefs traffic |
| 5 | Khóa bài | 15 | Số KW xếp hạng |
| 6 | URL | 16 | Cập nhật lúc |
| 7 | Traffic | 17 | Hạng trước Audit |
| 8 | Impressions | 18 | Δ hạng |
| 9 | Leads | 19 | Cảnh báo |
| 10 | Gross | 20 | Nguồn hạng |
| | | 21 | KW chính |
| | | 22 | Ngày check hạng |
| | | 23 | URL đang rank |

## LS_KW — từng KW follow × từng kỳ

Loại kỳ · Mã kỳ · Từ ngày · Đến ngày · Từ khóa · Volume · URL mục tiêu · Hạng (số hoặc `>100`) · URL đang rank · Ngày check · Nguồn (`Spin editor` hoặc `Spin editor (từ tuần W…)` ở kỳ tháng) · Tình trạng URL · Cập nhật lúc

## LS_TONG — mỗi kỳ 2 dòng (Toàn website, Trang tin tức)

| # | Cột | # | Cột |
|---|---|---|---|
| 1 | Loại kỳ | 10 | KW Top 3 |
| 2 | Mã kỳ | 11 | KW Top 10 |
| 3 | Từ ngày | 12 | KW Top 100 |
| 4 | Đến ngày | 13 | Ahrefs traffic |
| 5 | Phạm vi | 14 | Nguồn traffic (Cộng RAW_GSC / Nhập tay / Chưa có GSC) |
| 6 | Traffic | 15 | Cập nhật lúc |
| 7 | Leads | 16 | File RAW gốc (link Drive) |
| 8 | Gross | 17 | Ngày export Ahrefs |
| 9 | Đơn online | | |

## TONG_HOP — bảng ngang (dựng lại mỗi lần cập nhật)

2 bảng: **Theo tuần** và **Theo tháng**, mỗi bảng tối đa 12 kỳ gần nhất, cột cuối "% so kỳ trước".

| Nhóm | Chỉ số |
|---|---|
| TỔNG WEBSITE / TRANG TIN TỨC | Traffic, Leads, Gross, Đơn online, KW Top 3 / 10 / 100 (Ahrefs) |
| BÀI ĐĂNG | Số bài đăng trong kỳ, — New, — Audit, Traffic / Leads / Gross / Đơn của bài đăng trong kỳ |
| KW FOLLOW (Spin) | Số KW follow, KW Top 3, KW Top 10, Sai URL, Ngoài Top 100, Chưa check trong kỳ |

Ô **cam** = kỳ đó chưa có GSC (Traffic) hoặc Ahrefs (KW Top). Rê chuột xem ghi chú cách bổ sung.

## LOG

Thời gian · Loại kỳ · Mã kỳ · Hành động · Chi tiết — chỉ ghi thêm, không xóa. Ghi: kết quả mỗi lần chạy, số cảnh báo, nguồn bị bỏ qua, dòng plan có ngày không đọc được, cột plan bị thiếu, bài trong kỳ chưa có số liệu, link file RAW gốc, lỗi.

## File lưu trữ trên Drive

Thư mục `RAW ARCHIVE - Báo cáo SEO` (cạnh file data). Mỗi kỳ 1 file `RAW <mã kỳ> — <nhãn kỳ>` (ví dụ `RAW W2026-11-29 — Tuần 29/11/2026 → 05/12/2026`):

- Tab `INFO`: Loại kỳ, Mã kỳ, Từ ngày, Đến ngày, Lưu lúc, File data, Khoảng ngày GSC, Ngày export Ahrefs, Ghi chú, Cập nhật lẻ gần nhất. Cập nhật lẻ GSC / Ahrefs cập nhật luôn 2 dòng ngày.
- Bản sao 6 tab RAW. Cập nhật lẻ chỉ thay tab vừa cập nhật.
- **♻️ / 🔁 Chạy lại** đọc lại các file này. Không đổi tên file, không xóa file của kỳ còn cần.
