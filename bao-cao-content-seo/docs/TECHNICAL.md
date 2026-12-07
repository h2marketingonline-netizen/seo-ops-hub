# Tài liệu kỹ thuật (dev / AI)

Script: `src/BaoCaoSEO.gs` — Google Apps Script (V8), container-bound vào file data. Một file duy nhất, không thư viện ngoài.

## Quy ước

- Ngày nội bộ luôn là chuỗi `yyyy-MM-dd` (so sánh bằng chuỗi). Đổi từ ô Sheet bằng `ymdOf_()`; tính toán ngày bằng `Date.UTC` / `addDays_()` để tránh lệch múi giờ. Hiển thị bằng `vn_()`.
- Chuỗi tiếng Việt đọc từ file export có thể ở dạng Unicode tổ hợp (NFD) → luôn so sánh qua `nh_()` (NFC + lowercase + gộp khoảng trắng).
- Số từ export có thể là chuỗi `"3.510"`, `"1,75"`, `"-"` → luôn qua `num_()`.
- Tab RAW tìm cột theo **tên tiêu đề**, không theo vị trí.
- Cột của tab lịch sử khai báo trong hằng `H_*`. **Thêm cột mới phải thêm vào CUỐI mảng**; `thietLapFile()` và `sheetWithHeader_()` chỉ bổ sung tiêu đề khi bảng cũ là tiền tố của bảng mới — chèn giữa sẽ làm `thietLapFile()` xóa tab và lệch dữ liệu cũ.

## Luồng 🔄 Cập nhật kỳ

```
capNhatKy()                       (UI: khóa, hỏi xác nhận)
 ├─ detectPeriod_()               đọc bộ lọc ngày 3 file Power BI → period
 ├─ setCfgPeriod_(p)              ghi Loại kỳ / Ngày bắt đầu vào CONFIG
 ├─ checkRaw_(p)                  errors (chặn) / warns (hỏi) / info
 └─ doUpdate_(p, chk, t0)         phần lõi, không dùng UI
     ├─ readPlan_(cfg)            file plan → events (mỗi lần đăng)
     ├─ parseGsc_ / parsePbi_ ×3 / parseAhrefs_ → gộp theo keyOf_() vào agg{}
     ├─ tongRows (LS_TONG)
     ├─ readRankHistory_()        lịch sử hạng (trước khi ghi kỳ mới)
     ├─ BAI_DANG  ← evalEvent_()  chỉ ghi khi kỳ ≥ kỳ mới nhất (latestEnd_)
     ├─ LS_BAI    ← replacePeriod_()
     ├─ LS_KW     ← buildKwRows_() ← parseSpin_ + pickSpin_ + spinWindow_
     ├─ archiveRaw_()             bản sao 6 tab RAW → Drive
     ├─ LS_TONG   ← replacePeriod_()
     ├─ buildTongHop_()
     ├─ LOG
     └─ clearRunDates_()          xóa ô ngày GSC + Ahrefs
```

## Luồng 🧩 Cập nhật lẻ

`moCapNhatLe()` mở HtmlService dialog → `capNhatLe(parts)` (gọi qua `google.script.run`).
Kỳ từ CONFIG, kỳ phải tồn tại (`periodExists_`). Chỉ parse nguồn được tick, sửa tại chỗ các cột tương ứng trong `LS_BAI` / `LS_TONG`, tính lại cảnh báo bằng `evalEvent_()` với sự kiện từ `latestEvents_()`; Spin → `buildKwRows_()`; sau đó `refreshBaiDangFromLs_()`, `archiveTabs_()`, `buildTongHop_()`.

## Luồng ♻️ Chạy lại từ bản lưu (1.12)

`moChayLai` (hộp thoại) → `chayLaiTuLuu(codes)`: `listArchives_` → `PLAN_CACHE = readPlan_` → mỗi kỳ: `RAW_SRC = loadArchive_()` → `detectPeriod_` → `checkRaw_` → `doUpdate_(p, chk, t, { archiveUrl, noTongHop })` → cuối cùng `buildTongHop_` 1 lần.
Khi `RAW_SRC` khác null, `rawValues_`, `readGscDates_`, `readCfg_().ahDate` đọc từ bản lưu thay vì sheet. `doUpdate_` với `archiveUrl` thì không chép đè file lưu và không xóa ô ngày. Giới hạn `RERUN_MAX_MS` = 270 giây.

## Danh sách hàm

| Nhóm | Hàm |
|---|---|
| Menu / trigger | `onOpen`, `onEdit` (tự tính Ngày kết thúc + Mã kỳ khi sửa CONFIG) |
| Thiết lập | `thietLapFile`, `seedKwFromOld_`, `buildGuide_` |
| Cập nhật kỳ | `capNhatKy`, `doUpdate_`, `toast_`, `buildKwRows_`, `evalEvent_` |
| Cập nhật lẻ | `moCapNhatLe`, `capNhatLe`, `latestEvents_`, `refreshBaiDangFromLs_`, `archiveTabs_` |
| Kiểm tra | `kiemTraRaw`, `checkRaw_` (trả thêm `skipGsc`, `skipAh`), `buildCheckMsg_`, `rawEmpty_`, `skipState_` |
| Kỳ | `detectPeriod_`, `period_`, `setCfgPeriod_`, `refreshPeriodCells_`, `periodExists_`, `latestEnd_`, `lastSunday_` |
| Đọc nguồn | `readPlan_`, `rawValues_`, `parseGsc_`, `parsePbi_`, `parseAhrefs_`, `parseSpin_`, `readKwList_`, `readGscDates_` |
| Spin | `spinWindow_`, `spinWindowText_`, `pickSpin_` |
| Lịch sử | `readRankHistory_`, `replacePeriod_` (ghi đè kỳ + sắp xếp), `writeAll_`, `appendRows_`, `sheetWithHeader_` |
| Tổng hợp | `lamMoiTongHop`, `buildTongHop_` |
| Lưu trữ | `archiveRaw_`, `archiveFolder_`, `archiveTabs_` |
| Config | `readCfg_`, `readCfgMap_`, `cfgRow_`, `clearRunDates_`, `firstDef_` |
| Tiện ích | `tz_`, `iso_`, `pad_`, `vn_`, `round1_`, `fmtN_`, `nh_`, `ymdOf_`, `num_`, `normUrl_`, `keyOf_`, `addDays_`, `getOrCreate_`, `styleHeader_` |

## Hằng số quan trọng

| Hằng | Ý nghĩa |
|---|---|
| `SH` | Tên các tab |
| `K` | Nhãn CONFIG (cột A). Đổi nhãn = mất giá trị cũ khi Thiết lập lại → giữ nhãn cũ trong `firstDef_()` như `SPIN_LAG_OLD` |
| `H_BAI`, `H_LSBAI`, `H_LSKW`, `H_LSTONG`, `H_LOG`, `H_KWL` | Tiêu đề cột |
| `PBI_ORDER` | Order mong đợi của từng tab Power BI (0 / 2 / 3) |
| `GSC_DATE` | Ô ngày GSC trên RAW_GSC (H1:I2) |
| `SPIN_MONTH_MAX_DAYS` | Kỳ tháng tìm check Spin tối đa 7 ngày sau cuối tháng |
| `ARCHIVE_FOLDER` | Tên thư mục lưu trữ trên Drive |

## Bỏ qua nguồn (1.10)

- `skipState_(cfg)`: nguồn được bỏ qua khi `rawEmpty_(tab)` VÀ ô ngày trống. `checkRaw_` đưa cờ ra `chk.skipGsc` / `chk.skipAh`; `doUpdate_` thay parser bằng `{ ok: true, rows: [] }` và ghi `''` (không phải 0) cho các cột của nguồn đó.
- Đánh dấu kỳ thiếu: LS_TONG cột 14 = `SRC_NO_GSC` (thiếu GSC); KW Top 3 và Top 100 cùng `''` (thiếu Ahrefs). `buildTongHop_` đọc qua `miss(p, kind)` rồi tô `MISS_COLOR` + `MISS_NOTE`.
- `capNhatLe` ghi đè các cột đó nên tự xóa dấu thiếu, không cần xử lý riêng.

## Chỗ cần sửa khi nguồn thay đổi

| Thay đổi | Sửa |
|---|---|
| File plan đổi tên cột / thêm cột cần dùng | `readPlan_()` → object `need` |
| Power BI đổi câu chữ dòng bộ lọc | `parsePbi_()` → 2 regex `KPI Tổng Order` và `sau … và trước …` |
| GSC / Ahrefs / Spin đổi tên cột | `parseGsc_()`, `parseAhrefs_()`, `parseSpin_()` |
| Đổi quy tắc khớp bài | `keyOf_()` (ảnh hưởng toàn bộ lịch sử — nên chạy lại các kỳ) |
| Đổi điều kiện cảnh báo | `evalEvent_()` |
| Đổi khung ngày Spin | `spinWindow_()`, `pickSpin_()` |
| Thêm / bớt chỉ số TONG_HOP | `buildTongHop_()` → mảng `metrics` |

## Quyền Google cần cấp

Spreadsheet (file data + đọc file plan qua `openById`), Drive (tạo thư mục / file lưu trữ, `moveTo`), giao diện (dialog, menu).

## Kiểm thử

Không có test tự động. Các hàm thuần (`period_`, `keyOf_`, `num_`, `ymdOf_`, `parsePbi_`, `parseSpin_`, `pickSpin_`, `detectPeriod_`, `buildTongHop_`) đã được chạy thử bằng Node với `SpreadsheetApp` / `Utilities` giả lập và dữ liệu export thật (Power BI, Spin). Các phần dùng Drive, HtmlService, Lock chỉ chạy được trong Apps Script — kiểm tra thủ công sau mỗi lần sửa.
