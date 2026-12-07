# Báo cáo Content SEO — fpt.vn (File data)

Google Sheet + Apps Script tổng hợp số liệu Content SEO của fpt.vn theo **tuần (CN → T7)** và **tháng**: bài đăng, traffic, leads / gross / đơn online, ranking (Ahrefs) và bộ từ khóa follow (Spin editor). Đây là nguồn dữ liệu cho trang báo cáo Content SEO.

- **File data:** `[DATA] BÁO CÁO CONTENT SEO - FPT.VN` (Google Sheet)
- **Script:** [`src/BaoCaoSEO.gs`](src/BaoCaoSEO.gs) — phiên bản 1.12
- **Người phụ trách:** Huỳnh Hà

| Tài liệu | Dành cho | Nội dung |
|---|---|---|
| README.md (file này) | Người dùng | Luồng dữ liệu, cài đặt, quy trình mỗi kỳ |
| [docs/RULES.md](docs/RULES.md) | Người dùng + dev | Mọi quy tắc tính: kỳ, khớp URL, ranking, cảnh báo |
| [docs/DATA_SCHEMA.md](docs/DATA_SCHEMA.md) | Người dùng + dev | Từng tab, từng cột, ai ghi |
| [docs/RUNBOOK.md](docs/RUNBOOK.md) | Người dùng | Xử lý sự cố, nhập bù, cập nhật lẻ |
| [docs/TECHNICAL.md](docs/TECHNICAL.md) | Dev / AI | Kiến trúc code, danh sách hàm, chỗ cần sửa khi đổi cột |
| [CHANGELOG.md](CHANGELOG.md) | Tất cả | Lịch sử phiên bản |

---

## 1. Luồng dữ liệu

```
 NGUỒN (làm tay mỗi kỳ)                 FILE DATA (Google Sheet)                         ĐẦU RA
 ─────────────────────                  ─────────────────────────                        ──────
 File plan "PLAN CONTENT" ──(script đọc)──┐
 GSC (Search Analytics for Sheets) ─dán→ RAW_GSC     ┐
 Power BI Order 0 (Leads) ──────────dán→ RAW_LEADS   │
 Power BI Order 2 (Gross) ──────────dán→ RAW_GROSS   ├─ 🔄 Cập nhật kỳ ─→ BAI_DANG (kỳ mới nhất)
 Power BI Order 3 (Đơn online) ─────dán→ RAW_ONLINE  │                   LS_BAI   (từng bài × từng kỳ)
 Ahrefs Organic keywords ───────────dán→ RAW_AHREFS  │                   LS_KW    (KW follow × từng kỳ)
 Spin editor (KW follow) ───────────dán→ RAW_SPIN    ┘                   LS_TONG  (website / tin tức × từng kỳ)
                                                                         TONG_HOP (bảng ngang 12 kỳ)
                                                                         LOG
                                                     └─ bản sao RAW ──→ Drive: "RAW ARCHIVE - Báo cáo SEO"
```

- Mỗi kỳ có **mã kỳ** riêng: `W2026-11-22` (tuần bắt đầu CN 22/11) hoặc `M2026-11` (tháng 11). Các kỳ không ghi đè lẫn nhau.
- **Kỳ được tự nhận từ dòng bộ lọc ngày của 3 file Power BI**, không chọn tay.

## 2. Cài đặt (1 lần)

1. Mở file data → **Tiện ích mở rộng → Apps Script** → xóa code cũ → dán toàn bộ `src/BaoCaoSEO.gs` → Lưu.
2. Tải lại Sheet → menu **📊 Báo cáo SEO → ⚙️ Thiết lập file** → cấp quyền (đọc file plan, tạo file lưu trữ trên Drive).
3. Kiểm tra tab `CONFIG`: ID file plan, tên tab plan (`PLAN CONTENT`), dòng tiêu đề (8).
4. Kiểm tra tab `KW_FOLLOW_LIST`: danh sách từ khóa follow + URL mục tiêu.

`⚙️ Thiết lập file` chạy lại bao nhiêu lần cũng được: giữ giá trị CONFIG, KW_FOLLOW_LIST và dữ liệu lịch sử.

## 3. Quy trình mỗi kỳ

| Bước | Việc | Ghi chú |
|---|---|---|
| 1 | Export **GSC** bằng Search Analytics for Sheets vào `RAW_GSC` ô A1, **Group by = Page** | Không group thêm Query (mất truy vấn ẩn danh) |
| 2 | Nhập **Từ ngày / Đến ngày** của file GSC vào `RAW_GSC` ô **I1, I2** | Bắt buộc nếu có GSC |
| 3 | Dán 3 file **Power BI** (Order 0 / 2 / 3) vào `RAW_LEADS`, `RAW_GROSS`, `RAW_ONLINE` ô A1, **giữ nguyên dòng "Bộ lọc được áp dụng"** | Bộ lọc Date phải đúng 7 ngày CN → T7, hoặc trọn 1 tháng |
| 4 | Dán **Ahrefs** Organic keywords (export toàn bộ, không lọc Position) vào `RAW_AHREFS` | |
| 5 | Nhập **Ngày export Ahrefs** ở `CONFIG` | Bắt buộc nếu có Ahrefs |
| 6 | Dán file **Spin editor** vào `RAW_SPIN` | Dán nhiều lần check nối tiếp được |
| 7 | Menu **🔄 Cập nhật kỳ** → xác nhận kỳ | Sai kỳ / thiếu file là bị chặn, không ghi gì |

**Chưa có GSC** (sáng thứ Hai GSC chưa đủ ngày thứ Bảy) hoặc **hết lượt export Ahrefs**: xóa trắng tab RAW đó + để trống ô ngày → script bỏ qua nguồn đó, ô tương ứng ở `TONG_HOP` tô cam. Có dữ liệu thì bổ sung bằng **🧩 Cập nhật lẻ**.

Chạy xong: ô ngày GSC và ngày Ahrefs tự xóa (kỳ sau bắt buộc nhập lại), bản sao 6 tab RAW được lưu ra Drive, `TONG_HOP` tự làm mới.

## 4. Menu

| Menu | Dùng khi |
|---|---|
| 🔄 Cập nhật kỳ | Cập nhật đầy đủ 1 kỳ (kỳ tự nhận từ Power BI) |
| ♻️ Chạy lại kỳ từ bản lưu RAW | Chạy lại 1 hoặc nhiều kỳ cũ bằng file RAW đã lưu trên Drive (khi đổi rule, sửa file plan…). Không cần dán lại gì |
| 🧩 Cập nhật lẻ (chọn phần) | Chỉ sửa 1 hoặc vài phần (Spin / GSC / Leads / Gross / Đơn / Ahrefs) của 1 kỳ **đã có**; kỳ chọn ở CONFIG |
| 🔍 Kiểm tra RAW | Xem trước RAW đã đủ / đúng kỳ chưa, không ghi gì |
| 📈 Làm mới TONG_HOP | Dựng lại bảng ngang |
| ⚙️ Thiết lập file | Lần đầu, hoặc sau khi cập nhật script |

## 5. Cập nhật script

1. Lấy bản mới nhất `src/BaoCaoSEO.gs` từ repo.
2. Dán đè toàn bộ trong Apps Script → Lưu → chạy **⚙️ Thiết lập file** nếu CHANGELOG ghi có thay đổi tab / cột.
3. Ghi phiên bản mới vào `CHANGELOG.md`. Không đồng bộ tự động — repo và Apps Script cập nhật bằng tay.
