# Báo cáo Content SEO — fpt.vn (File data)

Google Sheet + Apps Script tổng hợp số liệu Content SEO của fpt.vn theo **tuần (CN → T7)** và **tháng**: bài đăng, traffic, leads / gross / đơn online, ranking (Ahrefs) và bộ từ khóa follow (Spin editor). Đây là nguồn dữ liệu cho trang báo cáo Content SEO.

- **File data:** `[DATA] BÁO CÁO CONTENT SEO - FPT.VN` (Google Sheet)
- **Script:** [`src/BaoCaoSEO.gs`](src/BaoCaoSEO.gs) — phiên bản **2.1**
- **Người phụ trách:** Huỳnh Hà

| Tài liệu | Dành cho | Nội dung |
|---|---|---|
| README.md (file này) | Người dùng | Luồng dữ liệu, cài đặt, quy trình mỗi kỳ, menu |
| [docs/RULES.md](docs/RULES.md) | Người dùng + dev | Mọi quy tắc tính |
| [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) | Người dùng + dev | Từng tab, từng cột, ai ghi |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | Người dùng | Tình huống thường gặp, thông báo lỗi |
| [docs/TECHNICAL.md](docs/TECHNICAL.md) | Dev / AI | Cấu trúc code, luồng xử lý, chỗ cần sửa |
| [CHANGELOG.md](CHANGELOG.md) | Tất cả | Lịch sử phiên bản |

---

## 1. Luồng dữ liệu

```
 NGUỒN (làm tay mỗi kỳ)                  FILE DATA (Google Sheet)                        ĐẦU RA
 File plan, tab PLAN CONTENT ──(script đọc)──┐
 GSC (Search Analytics for Sheets) ──dán→ RAW_GSC     ┐
 Power BI Order 0 (Leads) ───────────dán→ RAW_LEADS   │
 Power BI Order 2 (Gross) ───────────dán→ RAW_GROSS   ├─ 🔄 Cập nhật kỳ ─→ BAI_DANG (kỳ mới nhất)
 Power BI Order 3 (Đơn online) ──────dán→ RAW_ONLINE  │                   LS_BAI   (bài × kỳ)
 Ahrefs Organic keywords ────────────dán→ RAW_AHREFS  │                   LS_KW    (KW follow × kỳ)
 Spin editor (KW follow) ────────────dán→ RAW_SPIN    │
 Spin editor (KW chính bài đăng) ────dán→ RAW_SPIN_BAI┘                   LS_TONG  (website / tin tức × kỳ)
                                                                          TONG_HOP (bảng ngang 12 kỳ)
                                                      └─ bản sao RAW ──→ Drive "RAW ARCHIVE - Báo cáo SEO"
                                                                          (♻️ / 🔁 chạy lại từ đây)
```

- Mỗi kỳ có **mã kỳ**: `W2026-11-22` (tuần bắt đầu CN 22/11) hoặc `M2026-11` (tháng 11). Các kỳ không ghi đè lẫn nhau.
- Kỳ **tự nhận** từ dòng bộ lọc ngày của 3 file Power BI.

## 2. Cài đặt

1. Mở file data → **Tiện ích mở rộng → Apps Script** → xóa toàn bộ code cũ → dán `src/BaoCaoSEO.gs` → Lưu.
2. Tải lại Sheet → **📊 Báo cáo SEO → ⚙️ Thiết lập file** → cấp quyền (đọc file plan, tạo file trên Drive).
3. Kiểm tra `CONFIG` (ID file plan, tên tab `PLAN CONTENT`, dòng tiêu đề `8`) và `KW_FOLLOW_LIST`.

`⚙️ Thiết lập file` chạy lại bao nhiêu lần cũng được: giữ giá trị CONFIG, KW_FOLLOW_LIST và **không xóa dữ liệu** các tab BAI_DANG, LS_*, LOG (chỉ sửa dòng tiêu đề).

**Lên bản 2.0 từ 1.x:** dán code → ⚙️ Thiết lập file → **🔁 Làm lại toàn bộ** để tính lại mọi kỳ theo rule 2.0.

## 3. Quy trình mỗi kỳ

| Bước | Việc | Ghi chú |
|---|---|---|
| 1 | Dán 3 file **Power BI** (Order 0 / 2 / 3) vào `RAW_LEADS`, `RAW_GROSS`, `RAW_ONLINE`, **giữ dòng "Bộ lọc được áp dụng"** | Bộ lọc Date đúng 7 ngày CN → T7 hoặc trọn 1 tháng |
| 2 | Xuất **GSC** bằng Search Analytics for Sheets (Group by = Page) vào `RAW_GSC` ô A1 | |
| 3 | Nhập **Từ ngày / Đến ngày** của GSC vào `RAW_GSC` ô **I1, I2** | |
| 4 | Dán **Ahrefs** Organic keywords (export toàn bộ) vào `RAW_AHREFS` | |
| 5 | Nhập **Ngày export Ahrefs** ở `CONFIG` | |
| 6 | Dán **Spin editor**: bộ KW follow vào `RAW_SPIN`; KW chính của bài đăng (cột Keywords trong plan) vào `RAW_SPIN_BAI` | Dán nhiều lần check nối tiếp được |
| 7 | **🔄 Cập nhật kỳ** → xác nhận kỳ | Lệch kỳ / thiếu file là chặn, không ghi gì |

**Chưa có GSC** (sáng thứ Hai GSC chưa đủ ngày thứ Bảy) hoặc **hết lượt export Ahrefs**: xóa trắng tab RAW đó + để trống ô ngày → bỏ qua nguồn đó, ô ở `TONG_HOP` tô cam. Có dữ liệu thì bổ sung bằng **🧩 Cập nhật lẻ**.

Chạy xong: ô ngày GSC và Ahrefs tự xóa, bản sao 6 tab RAW lưu ra Drive, `TONG_HOP` tự làm mới.

## 4. Menu `📊 Báo cáo SEO`

| Menu | Dùng khi |
|---|---|
| 🔄 Cập nhật kỳ | Mỗi kỳ, sau khi dán đủ RAW |
| 🧩 Cập nhật lẻ (chọn phần) | Sửa / bổ sung 1 hoặc vài phần (Spin / GSC / Leads / Gross / Đơn / Ahrefs) của 1 kỳ **đã có**; kỳ chọn ở CONFIG |
| ♻️ Chạy lại kỳ từ bản lưu RAW | Tính lại 1 hoặc vài kỳ cũ bằng file RAW đã lưu (sau khi sửa file plan, đổi rule…). Không cần dán lại |
| 🔁 Làm lại toàn bộ | Tính lại **mọi** kỳ có bản lưu, cũ → mới. Quá 4,5 phút tự dừng — bấm lại để chạy tiếp |
| 📋 Dựng lại BAI_DANG | BAI_DANG trống / thiếu bài: đọc lại file plan, dựng theo kỳ mới nhất trong vài giây, báo số dòng plan đọc được |
| 🔍 Kiểm tra RAW | Xem trước RAW có hợp lệ không, không ghi gì |
| 📈 Làm mới TONG_HOP | Dựng lại bảng ngang |
| ⚙️ Thiết lập file | Cài đặt lần đầu / sau khi dán code mới |
