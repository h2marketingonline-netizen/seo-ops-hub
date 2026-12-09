# Changelog

Ghi chú thay đổi của `src/BaoCaoSEO.gs`. Cột **Sau khi dán code** = việc cần làm thêm.

| Phiên bản | Ngày | Thay đổi | Sau khi dán code |
|---|---|---|---|
| 2.1 | 09/12/2026 | **Hạng từng bài lấy từ Spin editor** (tab mới `RAW_SPIN_BAI`) theo KW chính = cột Keywords của plan, cùng khung ngày như KW follow; không có → "Chưa check" (không dùng Ahrefs). Kỳ bắt đầu trước mốc ở CONFIG (mặc định 29/11/2026) giữ hạng Ahrefs. Thêm cờ **Rớt khỏi top 100**, **Vào top 100**, **Sai URL**; Δ trống khi có `>100`. LS_BAI thêm cột Nguồn hạng, KW chính, Ngày check hạng, URL đang rank; BAI_DANG thêm Nguồn hạng, URL đang rank. Cập nhật lẻ thêm phần "Hạng bài đăng — Spin" | ⚙️ Thiết lập file (tạo tab RAW_SPIN_BAI + dòng CONFIG mới) |
| 2.0.3 | 07/12/2026 | Kỳ **tháng**: KW nào RAW_SPIN tháng không có lần check phù hợp thì lấy từ các lần check đã ghi ở LS_KW kỳ tuần (cùng rule tháng). Cột Nguồn ghi `Spin editor (từ tuần W…)`. Kỳ tháng không cần dán Spin riêng | ♻️ Chạy lại các kỳ tháng |
| 2.0.2 | 07/12/2026 | Spin kỳ **tháng**: đúng ngày cuối tháng → lần gần nhất sau đó (≤ 7 ngày) → **không có thì lần muộn nhất trong tháng** (trước đây bỏ trống). Kỳ tuần không đổi | ♻️ Chạy lại các kỳ tháng |
| 2.0.1 | 07/12/2026 | BAI_DANG **luôn được dựng lại** sau mọi lần chạy (Cập nhật kỳ, Cập nhật lẻ, Chạy lại, Làm lại toàn bộ) theo kỳ mới nhất trong LS_TONG, số lấy từ LS_BAI — không còn trường hợp bị trống. Thêm menu **📋 Dựng lại BAI_DANG** (không cần RAW) kèm báo cáo số dòng plan đọc được | Bấm 📋 Dựng lại BAI_DANG |
| 2.0 | 07/12/2026 | **Viết lại toàn bộ** theo rule hiện hành (xem [docs/RULES.md](docs/RULES.md)). Gộp mọi thay đổi 1.x, bỏ phần cũ (nhãn CONFIG cũ, ô "Trạng thái được tính", chuyển KW từ tab KW_FOLLOW cũ). Thêm **🔁 Làm lại toàn bộ** (chạy lại mọi kỳ từ bản lưu RAW, tự nối tiếp khi hết giờ). File plan thiếu cột phụ chỉ ghi LOG, không dừng. ⚙️ Thiết lập file không bao giờ xóa dữ liệu | ⚙️ Thiết lập file → 🔁 Làm lại toàn bộ |

## Tóm tắt các bản 1.x (đã gộp vào 2.0)

| Bản | Nội dung chính |
|---|---|
| 1.0 – 1.4 | Cấu trúc tab, khớp URL theo ID tin tức, lưu bản sao RAW ra Drive, KW follow lấy từ Spin editor, TONG_HOP |
| 1.5 – 1.7 | Tự nhận kỳ từ Power BI, chặn RAW lệch kỳ, khung ngày Spin T3 → T2, 🧩 Cập nhật lẻ |
| 1.8 – 1.9 | Thu gọn TONG_HOP |
| 1.10 | Bỏ qua GSC / Ahrefs khi chưa có dữ liệu, tô cam ở TONG_HOP |
| 1.11 | Rule bài đăng: có URL xuất bản + Ngày xuất bản (không xét Trạng thái) |
| 1.12 | ♻️ Chạy lại kỳ từ bản lưu RAW |
| 1.13 | BAI_DANG cột "Người giao" thay "Nhân sự order" |
| 1.13.1 | Sửa lỗi Thiết lập file xóa BAI_DANG khi đổi tên cột |

## Đã cân nhắc nhưng không làm

- **Tự động cập nhật theo lịch + email**: giữ cập nhật tay.
- **Tự kéo GSC qua Search Console API**: quyền GSC fpt.vn nằm ở tài khoản công ty, khác tài khoản chạy script.
- **Đồng bộ tự động Apps Script ↔ GitHub (clasp)**: copy tay khi có bản mới.
