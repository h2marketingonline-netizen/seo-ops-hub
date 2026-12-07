# Changelog

Ghi chú thay đổi của `src/BaoCaoSEO.gs`. Cột **Thiết lập lại** = cần chạy **⚙️ Thiết lập file** sau khi dán bản mới.

| Phiên bản | Ngày | Thay đổi | Thiết lập lại |
|---|---|---|---|
| 1.12 | 07/12/2026 | Menu **♻️ Chạy lại kỳ từ bản lưu RAW**: tick chọn kỳ, script đọc file RAW đã lưu trên Drive và chạy lại từ cũ → mới; không đụng tab RAW đang dán; file plan đọc 1 lần; quá 4,5 phút tự dừng và báo kỳ còn lại | Không (tải lại file để hiện menu) |
| 1.11 | 07/12/2026 | Rule lấy bài đăng mới: **cột URL xuất bản có link + Ngày xuất bản có giá trị** là lấy. Bỏ lọc Trạng thái và điều kiện URL chứa "fpt.vn"; ô URL là chữ gắn link thì lấy link; URL dạng `/…` tự thêm `fpt.vn`; đọc thêm ngày dạng số và `yyyy/MM/dd` | Không |
| 1.10 | 07/12/2026 | Được **bỏ qua GSC và/hoặc Ahrefs** khi chưa có dữ liệu: xóa trắng tab RAW + để trống ô ngày → vẫn chạy, số của nguồn đó để trống, ô ở TONG_HOP tô cam + ghi chú. Bổ sung sau bằng 🧩 Cập nhật lẻ. Tab RAW còn dữ liệu cũ mà ô ngày trống vẫn bị chặn | Không bắt buộc (chạy lại để cập nhật ghi chú ô ngày + tab HUONG_DAN) |
| 1.9.1 | 04/12/2026 | Tách phần lõi Cập nhật kỳ thành `doUpdate_()`. Không đổi chức năng | Không |
| 1.9 | 04/12/2026 | TONG_HOP bỏ 4 dòng "… toàn bộ bài theo dõi" | Không (bấm 📈 Làm mới TONG_HOP) |
| 1.8 | 04/12/2026 | TONG_HOP bỏ dòng "Số bài đang theo dõi (lũy kế)" | Không |
| 1.7 | 04/12/2026 | 🧩 Cập nhật lẻ: hộp thoại tick chọn phần (Spin / GSC / Leads / Gross / Đơn / Ahrefs), kỳ theo CONFIG, chỉ ghi đè cột liên quan; file lưu trữ chỉ thay tab vừa cập nhật | Không |
| 1.6 | 04/12/2026 | Khung ngày Spin cố định: tuần = check T3 → T2 tuần sau (lấy lần muộn nhất); tháng = ngày cuối tháng hoặc lần gần nhất sau đó (≤ 7 ngày). Ahrefs có tham số trễ riêng | Có |
| 1.5 | 04/12/2026 | Tự nhận kỳ từ bộ lọc ngày 3 file Power BI; bắt buộc ngày GSC (RAW_GSC I1:I2) + ngày export Ahrefs; sai kỳ là chặn; chạy xong tự xóa 2 ô ngày | Có |
| 1.4 | 04/12/2026 | Nhập bù kỳ cũ không đè BAI_DANG; LS_* tự sắp kỳ mới nhất lên đầu; thêm tab TONG_HOP | Có |
| 1.3 | 04/12/2026 | KW follow lấy hạng từ Spin editor (RAW_SPIN); bài Ahrefs chưa ghi nhận = "Chưa có dữ liệu", không tính rớt hạng | Có |
| 1.2 | 04/12/2026 | Lưu bản sao RAW mỗi kỳ ra Drive; LS_BAI thêm Hạng trước Audit, Δ hạng, Cảnh báo | Có |
| 1.1 | 04/12/2026 | Bỏ cảnh báo giới hạn 1.000 dòng GSC (dùng Search Analytics for Sheets) | Có |
| 1.0 | 04/12/2026 | Bản đầu: CONFIG, KW_FOLLOW_LIST, RAW, BAI_DANG, LS_BAI, LS_KW, LS_TONG, LOG; khớp URL theo ID bài; cảnh báo 0 lead / rớt hạng / tăng hạng mạnh / sai URL | Có |

## Đã cân nhắc nhưng không làm

- **Tự động cập nhật theo lịch + email** (thử ở bản 2.0, đã gỡ theo quyết định giữ cập nhật tay).
- **Tự kéo GSC qua Search Console API**: quyền GSC fpt.vn nằm ở tài khoản công ty, khác tài khoản chạy script.
- **Đồng bộ tự động Apps Script ↔ GitHub (clasp)**: chọn copy tay khi có bản mới.
