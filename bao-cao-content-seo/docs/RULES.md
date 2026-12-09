# Quy tắc tính

Mọi quy tắc script đang áp dụng (phiên bản 2.1). Đổi quy tắc thì sửa cả file này.

## 1. Kỳ báo cáo

- **Tuần** = Chủ nhật → Thứ Bảy. Mã `W<ngày CN>`, ví dụ `W2026-11-29`.
- **Tháng** = ngày 01 → ngày cuối tháng. Mã `M<yyyy-MM>`, ví dụ `M2026-11`.
- **🔄 Cập nhật kỳ** tự nhận kỳ từ dòng bộ lọc của 3 file Power BI (`Date vào hoặc sau MM/DD/YYYY và trước MM/DD/YYYY`, ngày "trước" lùi 1 ngày):
  - 3 file phải cùng khoảng ngày, nếu không → chặn.
  - Đủ 7 ngày bắt đầu CN → Tuần. Từ ngày 01 tới cuối tháng → Tháng. Khác → chặn.
- **🧩 Cập nhật lẻ** lấy kỳ theo `CONFIG` (Loại kỳ + Ngày bắt đầu), chỉ chạy với kỳ đã có.
- **♻️ / 🔁 Chạy lại** lấy kỳ từ file Power BI trong bản lưu; phải khớp mã kỳ ở tên file lưu.

## 2. Kiểm tra từng nguồn

| Nguồn | Hợp lệ khi | Sai thì |
|---|---|---|
| Power BI (3 file) | Bộ lọc ngày khớp kỳ; "KPI Tổng Order" đúng tab (Leads 0, Gross 2, Đơn 3) | Chặn |
| GSC | `RAW_GSC` I1:I2 đúng bằng kỳ | Chặn |
| Ahrefs | Ngày export (CONFIG) trong kỳ hoặc trễ tối đa X ngày (mặc định 3) | Chặn |
| Ahrefs ít hơn 15.000 KW | | Chỉ cảnh báo |
| Spin (RAW_SPIN) | Không có lần check trong khung | Chỉ cảnh báo, KW ghi "Chưa check trong kỳ" |
| Spin bài đăng (RAW_SPIN_BAI) | Trống / không có lần check trong khung | Chỉ cảnh báo, hạng bài ghi "Chưa check" |

### Bỏ qua GSC / Ahrefs (chỉ ở 🔄 Cập nhật kỳ)

| Tab RAW | Ô ngày | Kết quả |
|---|---|---|
| Có dữ liệu | Có, đúng kỳ | Chạy bình thường |
| Có dữ liệu | Trống | **Chặn** (có thể dữ liệu kỳ trước còn sót) |
| Trống | Có | **Chặn** (nhập ngày nhưng quên dán) |
| Trống | Trống | **Bỏ qua** nguồn đó, hỏi xác nhận rồi chạy |

- RAW_GSC chỉ xét cột A → F.
- Bỏ qua GSC: Traffic / Impressions để trống, "Nguồn traffic" = `Chưa có GSC`, không xét cờ "Traffic cao, 0 lead".
- Bỏ qua Ahrefs: Top KW, Ahrefs traffic, Số KW, KW Top 3/10/100 để trống. Kỳ trước mốc Spin (mục 6) thì Hạng bài cũng trống ("Chưa có dữ liệu"), không tính Δ, không dùng làm "Hạng trước Audit". Kỳ từ mốc Spin: hạng bài không phụ thuộc Ahrefs.
- `TONG_HOP`: ô của nguồn bị bỏ qua để trống, **tô cam** + ghi chú; ô tiêu đề kỳ cũng tô cam.
- Bổ sung: CONFIG đúng kỳ → dán + nhập ngày → 🧩 Cập nhật lẻ → tick GSC / Ahrefs.

Chạy xong, ô ngày GSC và Ngày export Ahrefs **tự xóa**.

## 3. Bài đăng (file plan)

- File plan: ID ở `CONFIG`, tab `PLAN CONTENT`, tiêu đề ở dòng 8. Cột tìm theo **tên tiêu đề**, không theo vị trí.
- **Lấy bài khi cột "URL xuất bản" có link VÀ cột "Ngày xuất bản" có ngày.** Không xét Trạng thái.
- Ô URL là chữ gắn link → lấy link thật. URL dạng `/duong-dan` → thêm `https://fpt.vn`.
- Ngày đọc được: ô ngày, `dd/MM/yyyy`, `yyyy-MM-dd`, `yyyy/MM/dd`, số ngày kiểu Sheets. Ô ngày trống → bỏ qua (chưa đăng). Có giá trị mà không đọc được → ghi LOG kèm số dòng plan.
- Bài **trong kỳ** = Ngày xuất bản nằm trong Từ ngày → Đến ngày của kỳ. **New / Audit** theo cột Type (chứa chữ "audit" = Audit).
- Bài **theo dõi lũy kế** (LS_BAI) = mọi khóa bài có Ngày xuất bản ≤ cuối kỳ, lấy theo lần đăng gần nhất.

| Cột plan | Dùng cho | Bắt buộc |
|---|---|---|
| URL xuất bản | Khóa khớp số liệu | Có |
| Ngày xuất bản | Xác định kỳ | Có |
| Keywords | Tên bài | Không |
| Type | New / Audit | Không |
| Pillar, Nhóm | Chủ đề cấp 1, 2 | Không |
| Goal | Traffic / Lead (cờ 0 lead) | Không |
| PIC | Người viết | Không |
| Người giao | Người giao bài | Không |

Thiếu cột không bắt buộc → để trống, ghi LOG "File plan thiếu cột".

## 4. Khớp URL

Mọi nguồn (plan, GSC, Power BI, Ahrefs, Spin) quy về **khóa bài**:

1. Chuẩn hóa: chữ thường, bỏ `http(s)://`, `www.`, `?tham số`, `#`, dấu `/` cuối.
2. URL chứa `/tin-tuc/` và kết thúc `-<số>.html` → khóa = `tin-tuc#<số>`. Mọi slug cùng ID là 1 bài.
3. URL khác → khóa = URL đã chuẩn hóa.

## 5. Số tổng (LS_TONG)

| Chỉ số | Toàn website | Trang tin tức |
|---|---|---|
| Traffic | Tổng clicks RAW_GSC (hoặc số nhập tay ở CONFIG) | Clicks URL chứa `/tin-tuc/` |
| Leads / Gross / Đơn | Tổng cột "Tổng" Power BI, **kể cả dòng không có URL** | Chỉ URL `/tin-tuc/` |
| KW Top 3 / 10 / 100 | Số dòng Ahrefs có Position ≤ 3 / 10 / 100 | Chỉ URL `/tin-tuc/` |

## 6. Ranking

| Phạm vi | Nguồn | Cách lấy |
|---|---|---|
| Website, tin tức | Ahrefs | Đếm KW Top 3 / 10 / 100 |
| Từng bài — kỳ **bắt đầu từ mốc** ở CONFIG (mặc định 29/11/2026) | Spin editor (`RAW_SPIN_BAI`) | Xem dưới |
| Từng bài — kỳ **trước mốc** | Ahrefs (giữ như cũ) | KW mang nhiều traffic nhất của khóa bài + hạng KW đó. Không có → "Chưa có dữ liệu" |
| KW follow | Spin editor (`RAW_SPIN`) | Mục 7 |

### Hạng từng bài từ Spin editor

- **KW chính** của bài = cột **Keywords** của lần đăng gần nhất trong file plan. Khớp với cột "Từ khóa" của RAW_SPIN_BAI, không phân biệt hoa thường.
- Khung ngày check **như KW follow** (mục 7): Tuần lấy lần muộn nhất T3 → T2 tuần sau; Tháng: cuối tháng → gần nhất sau ≤ 7 ngày → muộn nhất trong tháng → KW không có thì lấy từ các lần check đã ghi ở LS_BAI kỳ tuần.
- Hạng = Vị trí của KW chính (số, hoặc `>100`). URL đang rank = "Liên kết hiển thị".
- Không tìm thấy KW chính → Hạng trống, Nguồn hạng = **"Chưa check"**. Không dùng Ahrefs thay thế.
- Cột **Nguồn hạng** (LS_BAI, BAI_DANG): `Spin editor`, `Spin editor (từ tuần W…)`, `Chưa check` hoặc `Ahrefs` (kỳ trước mốc).
- Hạng trước Audit có thể là số Ahrefs của kỳ trước mốc — dùng bình thường để so.

## 7. KW follow (Spin editor)

- Danh sách ở `KW_FOLLOW_LIST` (Từ khóa, Volume, URL mục tiêu). Khớp từ khóa không phân biệt hoa thường.
- Chọn lần check riêng cho từng từ khóa:
  - **Tuần**: check từ **T3 tuần đó → T2 tuần sau**, lấy lần **muộn nhất**.
  - **Tháng**: 1) check đúng **ngày cuối tháng** → 2) lần **gần nhất sau đó** (tối đa 7 ngày) → 3) không có thì lần **muộn nhất trong tháng**.
  - **Tháng, KW không có lần check phù hợp trong RAW_SPIN của kỳ tháng** (kể cả RAW_SPIN trống) → lấy từ các lần check đã ghi ở **LS_KW kỳ tuần**, áp cùng rule tháng. Cột Nguồn = `Spin editor (từ tuần W…)`. Vì vậy nên chạy các tuần trước khi chạy tháng (🔁 / ♻️ đã tự chạy tuần trước tháng).
- Vị trí `>100` / trống / 0 → "Ngoài Top 100".

| Tình trạng URL | Điều kiện |
|---|---|
| Đúng URL | URL đang rank cùng khóa bài với URL mục tiêu |
| Sai URL | Khác khóa bài |
| Ngoài Top 100 | Vị trí > 100 |
| Chưa có URL mục tiêu | KW chưa điền URL mục tiêu |
| Chưa check trong kỳ | Không có lần check trong khung |

## 8. Cảnh báo

| Cảnh báo | Điều kiện | Ngưỡng (CONFIG) |
|---|---|---|
| Traffic cao, 0 lead | Goal chứa "Lead" VÀ traffic kỳ ≥ ngưỡng VÀ leads = 0 (kỳ có GSC) | 500 |
| Rớt hạng | Bài Audit: hạng kỳ này kém hơn hạng trước Audit từ X bậc | 5 |
| Tăng hạng mạnh | Bài Audit: hạng kỳ này tốt hơn hạng trước Audit từ X bậc | 5 |
| Rớt khỏi top 100 | Bài Audit: hạng trước Audit là số, kỳ này `>100` (Δ để trống) | |
| Vào top 100 | Bài Audit: hạng trước Audit `>100`, kỳ này là số (Δ để trống) | |
| Sai URL | KW chính đang rank một URL khác khóa bài (theo Spin) | |

- **Hạng trước Audit** = hạng của khóa bài ở kỳ gần nhất (cùng loại kỳ) **kết thúc trước ngày đăng lại**, có hạng, lấy từ LS_BAI. Bài chưa từng có trong LS_BAI trước đó → trống.
- Δ hạng = hạng trước − hạng hiện tại (dương = tăng hạng). Một trong hai là `>100` hoặc trống → Δ để trống.

## 9. Ghi đè & thứ tự

- Chạy lại cùng kỳ = xóa và ghi lại toàn bộ dòng của kỳ đó trong LS_BAI, LS_KW, LS_TONG.
- Thứ tự dòng: Tuần trước Tháng, mới nhất lên đầu.
- **BAI_DANG** dựng lại sau mọi lần chạy: mỗi lần đăng trong file plan 1 dòng, số liệu lấy từ LS_BAI của **kỳ mới nhất** (Đến ngày lớn nhất trong LS_TONG; bằng nhau ưu tiên Tuần). Bài đăng sau kỳ đó có dòng nhưng cột số để trống.
- **♻️ / 🔁 Chạy lại** đi từ cũ → mới (tuần trước, tháng sau) để Hạng trước Audit dùng đúng lịch sử; không đụng tab RAW đang dán; kỳ lỗi giữ nguyên số cũ.
- **⚙️ Thiết lập file** không xóa dữ liệu, chỉ ghi lại dòng tiêu đề.
