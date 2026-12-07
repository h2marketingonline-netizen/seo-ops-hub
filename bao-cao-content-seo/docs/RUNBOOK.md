# Xử lý sự cố & tình huống thường gặp

## Lỡ dán file kỳ khác rồi chạy

Từ bản 1.5 script tự nhận kỳ và chặn file lệch kỳ, nên khó xảy ra. Nếu vẫn ghi nhầm:

1. Dán lại bộ file **đúng** của kỳ bị ghi nhầm.
2. Nhập ngày GSC (`RAW_GSC` I1:I2) và Ngày export Ahrefs (`CONFIG`).
3. **🔄 Cập nhật kỳ** → kỳ đó được ghi đè bằng số đúng; file RAW lưu trữ của kỳ cũng được thay.

## Đổi rule / sửa file plan → tính lại các kỳ cũ

1. Menu **♻️ Chạy lại kỳ từ bản lưu RAW**.
2. Tick các kỳ cần tính lại (mặc định tick hết; nên giữ kỳ mới nhất) → **Chạy lại**.
3. Script đọc file RAW đã lưu của từng kỳ trong thư mục "RAW ARCHIVE - Báo cáo SEO", chạy từ cũ → mới. Các tab RAW đang dán trong file data **không bị đụng**.
4. Báo "CHƯA CHẠY (hết giờ)" → bấm Chạy lại lần nữa, chỉ tick các kỳ còn lại. Báo "LỖI" → kỳ đó giữ số cũ, xem lý do trong hộp thoại / LOG.

Ngày GSC lấy từ ô I1:I2 trong bản lưu; ngày Ahrefs lấy từ LS_TONG của kỳ (đúng cả sau Cập nhật lẻ).

## Nhập bù kỳ cũ

1. Dán bộ file của kỳ cũ → **🔄 Cập nhật kỳ** (kỳ tự nhận từ Power BI).
2. `BAI_DANG` vẫn giữ kỳ mới nhất — đúng như thiết kế.
3. **Chạy lại kỳ mới nhất 1 lần** để "Hạng trước Audit" lấy được lịch sử vừa bổ sung.

## Sáng thứ Hai GSC chưa đủ ngày / hết lượt export Ahrefs

1. Xóa trắng tab RAW của nguồn chưa có: `RAW_GSC` (cột A → F, giữ H1:H2) hoặc `RAW_AHREFS`.
2. Để trống ô ngày tương ứng: `RAW_GSC` I1:I2 hoặc `CONFIG` → Ngày export Ahrefs.
3. Dán các nguồn còn lại như bình thường → 🔄 Cập nhật kỳ → bấm **Yes** ở hộp "RAW có điểm cần xem".
4. Ô thiếu ở `TONG_HOP` tô cam. Khi có dữ liệu (GSC thường đủ sau 2–3 ngày): đặt `CONFIG` đúng kỳ → dán file + nhập ngày → 🧩 Cập nhật lẻ → tick GSC / Ahrefs.

Lưu ý: tab còn dữ liệu kỳ trước mà ô ngày trống → bị chặn với lời nhắc "xóa trắng tab để bỏ qua". Đây là chủ ý, tránh lấy nhầm số cũ.

## Chỉ sửa 1 phần của kỳ đã chạy

Ví dụ dán lại file Spin, hoặc export lại Ahrefs.

1. `CONFIG`: chọn **Loại kỳ + Ngày bắt đầu** của kỳ cần sửa.
2. Dán file mới vào đúng tab RAW (GSC: nhập lại I1:I2; Ahrefs: nhập lại Ngày export).
3. **🧩 Cập nhật lẻ** → tick phần cần sửa → Chạy.

Chỉ cột của phần được tick bị ghi đè; cảnh báo, `BAI_DANG`, `TONG_HOP` tự tính lại. Có bài đăng mới trong kỳ thì phải chạy **🔄 Cập nhật kỳ** đầy đủ (cập nhật lẻ không đọc lại file plan).

## Thông báo lỗi thường gặp

| Thông báo | Nguyên nhân | Cách sửa |
|---|---|---|
| Không đọc được dòng bộ lọc ngày | Dán Power BI thiếu dòng "Bộ lọc được áp dụng" | Dán nguyên file từ ô A1 |
| 3 file Power BI không cùng khoảng ngày | Export 3 file với bộ lọc Date khác nhau | Export lại cùng khoảng ngày |
| Khoảng ngày … không phải 1 tuần CN → T7 hay trọn 1 tháng | Bộ lọc Date sai | Đặt đúng CN → T7 (7 ngày) hoặc 01 → cuối tháng |
| File đang là Order = X, tab này cần Order = Y | Dán nhầm file Leads / Gross / Đơn | Dán đúng tab |
| RAW_GSC: chưa nhập Từ ngày / Đến ngày | Quên ô I1:I2 | Nhập đúng khoảng ngày đã export |
| Ngày export Ahrefs nằm ngoài kỳ | Dùng file Ahrefs cũ, hoặc quên đổi ngày | Export lại / sửa ngày |
| Không mở được file plan | Tài khoản chạy script mất quyền xem file plan, hoặc sai ID | Kiểm tra quyền + `CONFIG` → ID file plan |
| Tab "PLAN CONTENT" dòng 8 thiếu cột … | File plan đổi tên cột hoặc dòng tiêu đề | Sửa `CONFIG` → Dòng tiêu đề, hoặc báo dev sửa `readPlan_()` |
| RAW_AHREFS chỉ có … từ khóa | File Ahrefs bị lọc / cắt dòng | Export toàn bộ, không lọc Position |

## Số liệu trông bất thường

| Dấu hiệu | Kiểm tra |
|---|---|
| KW Top 10 ≈ KW Top 100 (Ahrefs) | File Ahrefs bị lọc theo Position hoặc thiếu dòng |
| Traffic bài theo dõi tăng mạnh hơn hẳn traffic website | So số dòng `RAW_GSC` giữa 2 kỳ — Search Analytics for Sheets có giới hạn số dòng mỗi lần xuất |
| Nhiều bài "Chưa có dữ liệu" | Ahrefs chưa ghi nhận KW cho bài mới — bình thường với bài vừa đăng |
| Nhiều KW "Chưa check trong kỳ" | File Spin không có lần check trong khung T3 → T2 (tuần) hoặc ngày cuối tháng → +7 ngày (tháng) |

## Thêm / bớt từ khóa follow

Sửa trực tiếp tab `KW_FOLLOW_LIST`. Áp dụng từ kỳ cập nhật tiếp theo (hoặc **🧩 Cập nhật lẻ** → Spin cho kỳ hiện tại).
