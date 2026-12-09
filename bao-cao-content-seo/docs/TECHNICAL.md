# Tài liệu kỹ thuật (dev / AI)

`src/BaoCaoSEO.gs` — Google Apps Script V8, gắn vào file data (container-bound), 1 file duy nhất, phiên bản 2.0.

## Quy ước

- Ngày nội bộ là chuỗi `yyyy-MM-dd`; tính toán bằng `Date.UTC`. Đọc ngày từ ô qua `ymdOf_()`, hiển thị qua `vn_()`.
- Chuỗi từ file export có thể ở dạng Unicode NFD → luôn qua `nh_()` (NFC + chữ thường) trước khi so sánh tiêu đề.
- Tìm cột trong file nguồn theo **tên tiêu đề**, không theo vị trí.
- Cột của tab script ghi truy cập qua bảng chỉ số tạo từ mảng tiêu đề: `B` (BAI_DANG), `LB` (LS_BAI), `LK` (LS_KW), `LT` (LS_TONG), ví dụ `row[LB['Traffic']]`.
- **Thêm cột mới: chỉ thêm vào CUỐI mảng `H_*`.** `sheetWithHeader_()` chỉ ghi lại dòng tiêu đề, không dời dữ liệu — chèn giữa sẽ làm dữ liệu cũ lệch cột.
- Ô trống `''` = "chưa có dữ liệu" (ví dụ kỳ bỏ qua GSC); `0` = có dữ liệu và bằng 0. Không trộn hai nghĩa.
- Code sửa xong luôn giao **nguyên file** để dán thay toàn bộ.

## Cấu trúc file

| Mục | Nội dung |
|---|---|
| 1. Hằng số | `SH`, `K`, `PLAN_COLS`, `H_*`, chỉ số cột, ngưỡng, biến trạng thái `RAW_SRC`, `PLAN_CACHE` |
| 2. Menu | `onOpen`, `onEdit` |
| 3. Thiết lập | `thietLapFile`, `buildGuide_` |
| 4. Kiểm tra RAW | `kiemTraRaw`, `checkRaw_`, `checkPart_`, `buildCheckMsg_` |
| 5. Cập nhật kỳ | `capNhatKy`, `doUpdate_` |
| 6. Cập nhật lẻ | `PARTS`, `moCapNhatLe`, `capNhatLe` |
| 7. Chạy lại | `moChayLai`, `chayLaiTuLuu`, `lamLaiToanBo`, `runArchives_`, `listArchives_`, `loadArchive_` |
| 8. TONG_HOP | `lamMoiTongHop`, `buildTongHop_` |
| 9. Tính toán | `aggregate_`, `scopeVals_`, `evalEvent_`, `lsView_`, `buildKwRows_`, `weekChecks_`, `usesSpinRank_`, `postRankMap_`, `weekPostChecks_`, `rankOf_`, `setRank_`, `readRankHistory_`, `latestEvents_`, `buildBaiDang_`, `dungLaiBaiDang` |
| 10. Bản sao RAW | `archiveRaw_`, `archiveTabs_`, `archiveFile_`, `archiveFolder_`, `writeInfo_`, `readInfo_` |
| 11. File plan | `readPlan_` |
| 12. Đọc RAW | `rawValues_`, `rawEmpty_`, `parseGsc_`, `parsePbi_`, `parseAhrefs_`, `parseSpin_`, `spinWindow_`, `pickSpin_`, `readKwList_` |
| 13. Ghi dữ liệu | `sheetWithHeader_`, `readRows_`, `replacePeriod_`, `writeAll_`, `appendRows_`, `logError_` |
| 14. CONFIG + kỳ | `readCfg_`, `detectPeriod_`, `period_`, `setCfgPeriod_`, `refreshPeriodCells_`, `periodExists_`, `readGscDates_`, `clearRunDates_` |
| 15. Tiện ích | `ymdOf_`, `num_`, `normUrl_`, `keyOf_`, `nh_`, … |

## Luồng 🔄 Cập nhật kỳ

```
capNhatKy
 ├─ detectPeriod_()                 kỳ từ bộ lọc 3 file Power BI
 ├─ setCfgPeriod_(p)                ghi kỳ vào CONFIG
 ├─ checkRaw_(p)                    checkPart_ × 6 → errors (chặn) / warns (hỏi) / src (dữ liệu đã đọc, null = bỏ qua)
 └─ doUpdate_(p, chk, opts)
     ├─ readPlan_(cfg)              events (URL + ngày), badDate, missingCols
     ├─ aggregate_(cfg, src)        gộp theo khóa bài
     ├─ readRankHistory_()          đọc LS_BAI TRƯỚC khi ghi kỳ này
     ├─ replacePeriod_(LS_BAI / LS_KW / LS_TONG)
     ├─ archiveRaw_()               trừ khi opts.archiveUrl
     ├─ buildBaiDang_() + buildTongHop_()   trừ khi opts.noTongHop
     ├─ appendRows_(LOG)
     └─ clearRunDates_()            trừ khi opts.archiveUrl
```

## Luồng 🧩 Cập nhật lẻ

`moCapNhatLe` (hộp thoại) → `capNhatLe(parts)`: kỳ từ CONFIG → `checkPart_(id, p, cfg, false)` cho từng phần → `aggregate_` chỉ với nguồn được chọn → sửa tại chỗ cột liên quan trong LS_BAI (tính lại cảnh báo qua `lsView_`) và LS_TONG (`scopeVals_`) → LS_KW nếu có Spin → `buildBaiDang_` (đọc lại file plan) → `archiveTabs_` (thay tab + cập nhật INFO) → `buildTongHop_`.

## Luồng ♻️ / 🔁 Chạy lại từ bản lưu

- `runArchives_(codes, t0)`: `listArchives_()` (Tuần trước Tháng, cũ → mới) → `PLAN_CACHE = readPlan_()` → mỗi kỳ: `RAW_SRC = loadArchive_()` → `detectPeriod_` → `checkRaw_` → `doUpdate_(…, { archiveUrl, noTongHop })` → cuối cùng `buildBaiDang_` + `buildTongHop_` 1 lần. Dừng nhận kỳ mới sau `RUN_MAX_MS` (270 giây).
- Khi `RAW_SRC` khác null: `rawValues_`, `readGscDates_`, `readCfg_().ahDate` đọc từ bản lưu thay vì sheet → không đụng tab RAW đang dán.
- Ngày Ahrefs của bản lưu: LS_TONG của kỳ → INFO → (có dữ liệu mà không có ngày) ngày cuối kỳ. Ngày GSC: ô I1:I2 trong tab RAW_GSC của bản lưu → INFO.
- `lamLaiToanBo`: hàng đợi lưu ở `PropertiesService.getDocumentProperties()` khóa `LAM_LAI_TOAN_BO` = `{ queue, done, failed }`; còn kỳ thì bấm lại → YES chạy tiếp, NO bắt đầu lại.

## Hằng số hay chỉnh

| Hằng số | Mặc định | Ý nghĩa |
|---|---|---|
| `PLAN_COLS` / `PLAN_REQUIRED` | xem code | Tên cột file plan (chữ thường) |
| `GSC_DATE` | H1:I2 | Ô nhãn + ô ngày trên RAW_GSC |
| `PBI_ORDER` | 0 / 2 / 3 | Order Power BI của từng tab |
| `AHREFS_MIN_ROWS` | 15000 | Dưới số này thì cảnh báo |
| `SPIN_MONTH_MAX_DAYS` | 7 | Kỳ tháng: số ngày sau cuối tháng còn nhận check Spin |
| `RUN_MAX_MS` | 270000 | Giới hạn thời gian mỗi lượt chạy lại |

## Chỗ cần sửa khi nguồn thay đổi

| Thay đổi | Sửa ở |
|---|---|
| File plan đổi tên cột | `PLAN_COLS` |
| GSC đổi tên cột | regex trong `parseGsc_` |
| Power BI đổi dòng bộ lọc / tên cột | regex trong `parsePbi_` |
| Ahrefs đổi tên cột | `parseAhrefs_` |
| Spin đổi tên cột / định dạng ngày | `parseSpin_` + `ymdOf_` |
| Thêm chỉ số TONG_HOP | mảng `metrics` trong `buildTongHop_` |
| Thêm cột vào tab lịch sử | cuối mảng `H_*` + nơi tạo dòng trong `doUpdate_` / `capNhatLe` |

## Quyền Google cần cấp

Đọc / ghi Sheet hiện tại, mở file plan theo ID (`SpreadsheetApp.openById`), tạo / ghi file trong Drive (`DriveApp`), hộp thoại (`HtmlService`), lưu trạng thái (`PropertiesService`).

## Kiểm thử

Không có test tự động trong repo. Bản 2.0 được chạy thử bằng mock SpreadsheetApp / DriveApp trên Node: cập nhật kỳ đủ nguồn, chặn RAW cũ, bỏ qua GSC + Ahrefs, cập nhật lẻ bổ sung (hết ô cam, cảnh báo tính lại), Thiết lập file giữ dữ liệu, Làm lại toàn bộ hết giờ → chạy tiếp, tab RAW đang dán không bị đụng.
