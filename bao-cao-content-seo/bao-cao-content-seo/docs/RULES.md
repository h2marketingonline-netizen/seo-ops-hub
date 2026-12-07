# Quy tắc tính

Mọi quy tắc script đang áp dụng (phiên bản 1.12). Đổi quy tắc thì sửa cả file này.

## 1. Kỳ báo cáo

| Loại kỳ | Khoảng ngày | Mã kỳ | Ví dụ |
|---|---|---|---|
| Tuần | Chủ nhật → Thứ bảy | `W` + ngày CN | `W2026-11-22` = 22/11 → 28/11/2026 |
| Tháng | 01 → ngày cuối tháng | `M` + năm-tháng | `M2026-11` = 01/11 → 30/11/2026 |

**Tự nhận kỳ (🔄 Cập nhật kỳ):** đọc dòng `Date vào hoặc sau MM/DD/YYYY và trước MM/DD/YYYY` trong 3 file Power BI (Power BI ghi tháng/ngày/năm; ngày "trước" không tính).

- 3 file phải cùng khoảng ngày, nếu không → chặn.
- Đủ 7 ngày bắt đầu Chủ nhật → Tuần. Từ ngày 01 tới ngày cuối tháng → Tháng. Khoảng khác → chặn.
- Kỳ nhận được tự ghi vào `CONFIG` (Loại kỳ, Ngày bắt đầu).

**Cập nhật lẻ** không có Power BI nên lấy kỳ theo `CONFIG` (Loại kỳ + Ngày bắt đầu) và chỉ chạy với kỳ đã có.

## 2. Kiểm tra ngày từng nguồn (sai là chặn)

| Nguồn | Cách kiểm tra |
|---|---|
| Power BI | Bộ lọc ngày trùng khớp kỳ; "KPI Tổng Order" đúng tab (Leads = 0, Gross = 2, Đơn = 3) |
| GSC | `RAW_GSC` ô I1 (Từ ngày), I2 (Đến ngày) phải đúng bằng kỳ |
| Ahrefs | `CONFIG` → Ngày export Ahrefs nằm trong kỳ, hoặc trễ tối đa X ngày sau kỳ (X = "Ngày export Ahrefs được trễ tối đa", mặc định 3) |
| Spin | Không chặn. Không có lần check trong khung → KW ghi "Chưa check trong kỳ" |

### Bỏ qua GSC / Ahrefs (từ 1.10)

| Tab RAW | Ô ngày | Kết quả |
|---|---|---|
| Có dữ liệu | Có, đúng kỳ | Chạy bình thường |
| Có dữ liệu | Trống | **Chặn** (có thể là dữ liệu kỳ trước còn sót) |
| Trống | Có | **Chặn** (nhập ngày nhưng quên dán) |
| Trống | Trống | **Bỏ qua** nguồn đó, hỏi xác nhận rồi chạy tiếp |

- RAW_GSC chỉ xét cột A → F (cột H:I là ô ngày). Power BI và Spin không áp dụng quy tắc này.
- Bỏ qua GSC: Traffic, Impressions (LS_BAI), Traffic kỳ (BAI_DANG), Traffic website / tin tức (LS_TONG) để trống; "Nguồn traffic" = `Chưa có GSC`; không xét cảnh báo "Traffic cao, 0 lead".
- Bỏ qua Ahrefs: Top KW, Hạng, Ahrefs traffic, Số KW xếp hạng, KW Top 3/10/100 để trống; hạng bài = "Chưa có dữ liệu"; không tính Δ hạng, không gắn Rớt / Tăng hạng; kỳ đó không được dùng làm "Hạng trước Audit".
- `TONG_HOP`: ô của chỉ số thuộc nguồn bị bỏ qua để trống, **tô cam** + ghi chú; ô tiêu đề kỳ cũng tô cam. % so kỳ trước để trống.
- Bổ sung: đặt CONFIG đúng kỳ → dán file + nhập ngày → 🧩 Cập nhật lẻ → tick GSC / Ahrefs. Script tính lại cảnh báo, ô cam tự hết.

Chạy xong, ô ngày GSC và Ngày export Ahrefs **tự xóa** để kỳ sau không dùng nhầm.

## 3. Bài đăng (nguồn: file plan, tab `PLAN CONTENT`)

- Dòng tiêu đề: dòng 8. Lấy bài khi **cột URL xuất bản có link** VÀ **cột Ngày xuất bản có ngày**. Không xét Trạng thái (từ 1.11).
- Ô URL là chữ gắn link (hyperlink) → lấy link thật. URL dạng `/duong-dan` → tự thêm `https://fpt.vn`.
- Ngày đọc được: ô kiểu ngày, `dd/MM/yyyy`, `yyyy-MM-dd`, `yyyy/MM/dd`, số ngày kiểu Sheets. Ô ngày trống → bỏ qua (coi như chưa đăng); ô có giá trị nhưng không đọc được → ghi LOG.
- Bài tính vào kỳ khi Ngày xuất bản nằm trong Từ ngày → Đến ngày của kỳ.
- Thiếu Ngày xuất bản → bỏ qua, ghi số dòng plan vào `LOG`.
- Bài **đăng trong kỳ** = Ngày xuất bản nằm trong kỳ.
- Mỗi kỳ, script ghi số cho **tất cả bài đã đăng tới cuối kỳ** (theo dõi lũy kế) vào `LS_BAI`.

| Cột plan | Dùng làm |
|---|---|
| G Keywords | Tên bài |
| H Type | New / Audit |
| B Pillar | Chủ đề cấp 1 |
| E Nhóm | Chủ đề cấp 2 |
| D Goal | Traffic / Lead |
| I PIC | Người viết |
| A Nhân sự order | Người order |
| N URL xuất bản | Khóa khớp số liệu |
| O Ngày xuất bản | Xác định kỳ |

Script tìm cột theo **tên tiêu đề** (không theo vị trí), nên đổi thứ tự cột vẫn chạy; đổi tên cột thì phải sửa `readPlan_()`.

## 4. Khớp URL

1. **Chuẩn hóa URL:** chữ thường, bỏ `https://`, `www.`, tham số `?…`, `#…`, dấu `/` cuối.
2. **Khóa bài:** URL chứa `/tin-tuc/` và kết thúc bằng `-<số>.html` → khóa = `tin-tuc#<số>` (ID bài). **Mọi slug cùng ID gộp thành 1 bài.** Ví dụ `…-cho-gia-dinh-11737.html` và `…-moi-nhat-2026-11737.html` → `tin-tuc#11737`.
3. URL khác → khóa = URL đã chuẩn hóa.

## 5. Số tổng (LS_TONG)

| Chỉ số | Toàn website | Trang tin tức |
|---|---|---|
| Traffic | Tổng clicks RAW_GSC (hoặc số nhập tay ở CONFIG nếu có) | Tổng clicks URL chứa `/tin-tuc/` |
| Leads / Gross / Đơn | Tổng cột "Tổng" của file Power BI, **kể cả dòng không có URL** | Chỉ URL chứa `/tin-tuc/` |
| KW Top 3 / 10 / 100 | Số dòng Ahrefs có Position ≤ 3 / 10 / 100 | Chỉ dòng có URL chứa `/tin-tuc/` |

## 6. Ranking

| Phạm vi | Nguồn | Cách lấy |
|---|---|---|
| Website, tin tức | Ahrefs | Đếm KW Top 3 / 10 / 100 |
| Từng bài | Ahrefs | KW mang nhiều traffic nhất của khóa bài (bằng nhau thì lấy hạng tốt hơn) + hạng của KW đó. Ahrefs không ghi nhận KW nào → "Chưa có dữ liệu" (**không** tính là rớt hạng) |
| KW follow | Spin editor | Xem mục 7 |

## 7. KW follow (Spin editor)

**Khung ngày check — mỗi lần check chỉ thuộc đúng 1 kỳ:**

| Kỳ | Khung ngày check | Lấy lần nào |
|---|---|---|
| Tuần CN → T7 | Thứ Ba của tuần đó → Thứ Hai tuần sau | Muộn nhất (thường là check Thứ Hai) |
| Tháng | Ngày cuối tháng → tối đa 7 ngày sau | Ngày cuối tháng; không có thì lần gần nhất sau đó |

Ví dụ: tuần 22–28/11 lấy check 24/11 → 30/11; tuần 29/11–05/12 lấy check 01/12 → 07/12.

**Tình trạng URL (LS_KW):**

| Tình trạng | Điều kiện |
|---|---|
| Đúng URL | URL đang rank (Liên kết hiển thị) cùng khóa bài với URL mục tiêu |
| Sai URL | URL đang rank khác URL mục tiêu |
| Ngoài Top 100 | Spin ghi `>100` |
| Chưa check trong kỳ | Không có lần check trong khung |
| Chưa có URL mục tiêu | KW_FOLLOW_LIST thiếu URL mục tiêu |

## 8. Cảnh báo

| Cảnh báo | Điều kiện | Ngưỡng (CONFIG) |
|---|---|---|
| Traffic cao, 0 lead | **Goal chứa "Lead"** VÀ traffic kỳ ≥ ngưỡng VÀ leads = 0 | 500 |
| Rớt hạng | Bài Audit: hạng kỳ này kém hơn hạng trước Audit từ X bậc | 5 |
| Tăng hạng mạnh | Bài Audit: hạng kỳ này tốt hơn hạng trước Audit từ X bậc | 5 |

- **Hạng trước Audit** = hạng của bài ở kỳ gần nhất (cùng loại kỳ) **kết thúc trước ngày đăng lại**, lấy từ `LS_BAI`. Kỳ đầu tiên chưa có lịch sử → trống.
- Δ hạng = hạng trước − hạng hiện tại (dương = tăng hạng). Hạng hiện tại "Chưa có dữ liệu" → không tính Δ.

## 9. Ghi đè & thứ tự

- Chạy lại cùng 1 kỳ = ghi đè đúng kỳ đó; các kỳ khác giữ nguyên.
- `BAI_DANG` luôn hiện **kỳ mới nhất theo ngày**; chạy bù kỳ cũ không đè.
- `LS_*` tự sắp: Tuần trước Tháng, trong mỗi loại kỳ mới nhất lên đầu.
- `TONG_HOP` hiện tối đa 12 tuần + 12 tháng gần nhất; cột cuối = % kỳ mới nhất so với kỳ liền trước.
