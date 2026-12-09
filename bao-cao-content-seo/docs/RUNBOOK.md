# Xử lý sự cố & tình huống thường gặp

## Lên bản 2.0 từ bản 1.x

1. Apps Script: xóa toàn bộ code cũ → dán `src/BaoCaoSEO.gs` 2.0 → Lưu → tải lại Sheet.
2. **⚙️ Thiết lập file**: dựng lại CONFIG theo nhãn mới (giữ giá trị), sửa dòng tiêu đề các tab. Không xóa dữ liệu.
3. **🔁 Làm lại toàn bộ** → YES: tính lại mọi kỳ có bản lưu RAW theo rule 2.0.
4. Hết 4,5 phút mà chưa xong → bấm lại 🔁 → **YES** (chạy tiếp từ kỳ đang dở). Lặp tới khi báo "xong".

## Cập nhật hạng bài đăng bằng Spin editor

1. Trong Spin editor, check bộ **KW chính** của các bài (= cột Keywords trong file plan), export.
2. Dán vào `RAW_SPIN_BAI` (dán nhiều lần check nối tiếp được).
3. Kỳ mới: chạy cùng 🔄 Cập nhật kỳ như mọi file khác. Kỳ đã chạy: CONFIG chọn đúng kỳ → 🧩 Cập nhật lẻ → tick **Hạng bài đăng — Spin**.
4. Bài "Chưa check" = KW chính không có trong file Spin hoặc không có lần check trong khung. Bài "Sai URL" = KW chính đang rank URL khác bài.

Kỳ bắt đầu trước mốc "Hạng bài lấy từ Spin từ kỳ bắt đầu ngày" (CONFIG) vẫn dùng hạng Ahrefs; Cập nhật lẻ Spin bài cho kỳ đó bị chặn.

## BAI_DANG trống hoặc thiếu bài

Menu **📋 Dựng lại BAI_DANG**. Hộp thông báo cho biết: số dòng plan có URL, số lần đăng có Ngày xuất bản, dòng có ngày không đọc được, cột không tìm thấy, kỳ mới nhất. Số "bài đăng trong kỳ" thấp bất thường → xem các dòng plan được báo.

## Sáng thứ Hai GSC chưa đủ ngày / hết lượt export Ahrefs

1. Xóa trắng tab RAW chưa có: `RAW_GSC` (cột A → F, giữ H1:H2) hoặc `RAW_AHREFS`.
2. Để trống ô ngày: `RAW_GSC` I1:I2 hoặc `CONFIG` → Ngày export Ahrefs.
3. Dán các nguồn còn lại → **🔄 Cập nhật kỳ** → bấm **Yes** ở hộp "RAW có điểm cần xem".
4. Ô thiếu ở `TONG_HOP` tô cam. Khi có dữ liệu: `CONFIG` đúng kỳ → dán file + nhập ngày → **🧩 Cập nhật lẻ** → tick GSC / Ahrefs.

Tab còn dữ liệu kỳ trước mà ô ngày trống → bị chặn kèm lời nhắc "xóa trắng tab để bỏ qua". Đây là chủ ý, tránh lấy nhầm số cũ.

## Sửa file plan / đổi rule → tính lại kỳ cũ

- Vài kỳ: **♻️ Chạy lại kỳ từ bản lưu RAW** → tick kỳ → Chạy lại. Nên tick cả kỳ mới nhất để BAI_DANG cập nhật.
- Tất cả: **🔁 Làm lại toàn bộ**.

Cả hai đọc file RAW đã lưu trong thư mục "RAW ARCHIVE - Báo cáo SEO", chạy cũ → mới, **không đụng** tab RAW đang dán. Kỳ báo "LỖI" giữ nguyên số cũ, lý do ở hộp thông báo và tab LOG. Kỳ không có bản lưu (không có trong thư mục) giữ nguyên số cũ.

## Chỉ sửa 1 phần của kỳ đã chạy

Ví dụ dán lại file Spin, export lại Ahrefs.

1. `CONFIG`: chọn **Loại kỳ + Ngày bắt đầu** của kỳ cần sửa.
2. Dán file mới vào đúng tab RAW (GSC nhập lại I1:I2; Ahrefs nhập lại Ngày export).
3. **🧩 Cập nhật lẻ** → tick phần cần sửa → Chạy cập nhật.

Chỉ cột của phần được tick bị ghi đè; cảnh báo, `BAI_DANG`, `TONG_HOP`, file lưu trữ tự cập nhật. Cập nhật lẻ **không đọc lại file plan** — có bài mới thì dùng ♻️ Chạy lại kỳ đó.

## Lỡ dán file kỳ khác rồi chạy

Script tự nhận kỳ và chặn file lệch kỳ nên khó xảy ra. Nếu vẫn ghi nhầm: dán lại bộ file đúng của kỳ bị ghi nhầm → nhập 2 ô ngày → **🔄 Cập nhật kỳ** (kỳ đó và file lưu trữ được ghi đè).

## Nhập bù kỳ cũ

Dán bộ file của kỳ cũ → **🔄 Cập nhật kỳ**. `BAI_DANG` vẫn giữ kỳ mới nhất. Sau đó **♻️ Chạy lại** kỳ mới nhất để "Hạng trước Audit" dùng được lịch sử vừa bổ sung.

## Thông báo lỗi thường gặp

| Thông báo | Nguyên nhân | Cách sửa |
|---|---|---|
| Không đọc được dòng bộ lọc ngày | Dán Power BI thiếu dòng "Bộ lọc được áp dụng" | Dán nguyên file từ ô A1 |
| 3 file Power BI không cùng khoảng ngày | 3 file export bộ lọc Date khác nhau | Export lại cùng khoảng ngày |
| … không phải 1 tuần CN → T7 hay trọn 1 tháng | Bộ lọc Date sai | CN → T7 (7 ngày) hoặc 01 → cuối tháng |
| File đang là Order = X, tab này cần Order = Y | Dán nhầm file Leads / Gross / Đơn | Dán đúng tab |
| RAW_GSC: chưa nhập Từ ngày / Đến ngày | Quên I1:I2, hoặc dữ liệu tuần trước còn sót | Nhập ngày, hoặc xóa trắng cột A → F để bỏ qua GSC |
| RAW_GSC: chưa có dữ liệu nhưng đã nhập ngày | Nhập ngày mà quên dán | Dán GSC, hoặc xóa 2 ô ngày để bỏ qua |
| CONFIG: chưa nhập "Ngày export Ahrefs" | Quên ngày, hoặc file Ahrefs cũ còn sót | Nhập ngày, hoặc xóa trắng RAW_AHREFS để bỏ qua |
| Ngày export Ahrefs nằm ngoài … | File Ahrefs cũ / quên đổi ngày | Export lại / sửa ngày |
| Không mở được file plan | Tài khoản chạy script mất quyền xem file plan, hoặc sai ID | Kiểm tra quyền + CONFIG → ID file plan |
| Tab "PLAN CONTENT" dòng 8 thiếu cột: url xuất bản / ngày xuất bản | File plan đổi tên cột hoặc dòng tiêu đề | Sửa CONFIG → Dòng tiêu đề, hoặc báo dev sửa `PLAN_COLS` |
| LOG: File plan thiếu cột (để trống) | Thiếu cột phụ (Người giao, Pillar…) | Đổi lại tên cột trong plan hoặc sửa `PLAN_COLS` |
| file Power BI trong bản lưu là …, khác tên file | File lưu trữ bị sửa tay | Chạy 🔄 Cập nhật kỳ lại kỳ đó bằng RAW đúng |

## Số liệu trông bất thường

| Dấu hiệu | Kiểm tra |
|---|---|
| Số bài đăng ít hơn thực tế | Dòng plan thiếu URL xuất bản hoặc Ngày xuất bản; LOG "Ngày xuất bản không đọc được" |
| KW Top 10 ≈ KW Top 100 (Ahrefs) | File Ahrefs bị lọc theo Position hoặc thiếu dòng |
| Traffic bài theo dõi tăng mạnh hơn hẳn traffic website | So số dòng RAW_GSC giữa 2 kỳ |
| Nhiều bài "Chưa có dữ liệu" | Ahrefs chưa ghi nhận KW cho bài mới, hoặc kỳ bỏ qua Ahrefs |
| Bài Audit không có "Hạng trước Audit" | Bài chưa từng có trong LS_BAI ở kỳ trước ngày đăng lại (URL chưa có lần đăng nào trước đó trong plan) |
| Nhiều KW "Chưa check trong kỳ" | Tuần: file Spin không có lần check từ T3 → T2 tuần sau. Tháng: không có lần check nào từ ngày 01 tới 7 ngày sau cuối tháng |

## Thêm / bớt từ khóa follow

Sửa trực tiếp `KW_FOLLOW_LIST`. Áp dụng từ kỳ cập nhật tiếp theo, hoặc **🧩 Cập nhật lẻ → Spin** cho kỳ hiện tại.
