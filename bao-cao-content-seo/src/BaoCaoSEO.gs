/**
 * ============================================================
 *  FILE DATA — BÁO CÁO CONTENT SEO FPT.VN
 *  Phiên bản 1.12 — 07/12/2026 (lịch sử bên dưới)
 *   - 1.1: bỏ cảnh báo giới hạn 1.000 dòng GSC (dùng Search Analytics for Sheets)
 *   - 1.2: lưu bản sao các tab RAW mỗi kỳ ra file riêng trên Drive; LS_BAI lưu thêm Hạng trước Audit, Δ hạng, Cảnh báo theo từng kỳ
 *   - 1.3: KW follow lấy hạng từ Spin editor (tab RAW_SPIN, lấy lần check cuối trong kỳ); bài Ahrefs chưa ghi nhận = "Chưa có dữ liệu"
 *   - 1.4: nhập bù kỳ cũ không đè BAI_DANG (luôn hiện kỳ mới nhất); LS_* tự sắp kỳ mới nhất lên đầu;
 *          thêm tab TONG_HOP dạng bảng ngang theo kỳ (Tuần / Tháng)
 *   - 1.5: TỰ NHẬN KỲ từ dòng bộ lọc ngày của 3 file Power BI (chặn nếu 3 file lệch nhau);
 *          bắt buộc nhập khoảng ngày GSC (RAW_GSC ô I1:I2) và ngày export Ahrefs (CONFIG) — sai kỳ là chặn;
 *          chạy xong tự xóa 2 ô ngày này để kỳ sau không dùng nhầm
 *   - 1.6: khung ngày Spin cố định, mỗi lần check chỉ thuộc 1 kỳ:
 *          Tuần = check từ T3 → T2 tuần sau, lấy lần muộn nhất (check thứ Hai tính cho tuần vừa xong)
 *          Tháng = check đúng ngày cuối tháng, không có thì lần check gần nhất sau đó (tối đa 7 ngày)
 *          Ahrefs có tham số trễ riêng
 *   - 1.7: 🧩 Cập nhật lẻ — hộp thoại tick chọn phần (Spin / GSC / Leads / Gross / Đơn / Ahrefs), kỳ theo CONFIG,
 *          chỉ ghi đè cột liên quan của kỳ đã có; file lưu trữ chỉ thay tab vừa cập nhật
 *   - 1.8: TONG_HOP bỏ dòng "Số bài đang theo dõi (lũy kế)"
 *   - 1.9: TONG_HOP bỏ 4 dòng "… toàn bộ bài theo dõi"
 *   - 1.9.1: tách phần lõi Cập nhật kỳ thành doUpdate_() — không đổi chức năng
 *   - 1.10: được BỎ QUA GSC và/hoặc Ahrefs khi chưa có dữ liệu: để trống tab RAW + để trống ô ngày → script vẫn chạy,
 *          số của nguồn đó để trống ("Chưa có dữ liệu"), ô tương ứng ở TONG_HOP tô cam + ghi chú.
 *          Có dữ liệu sau → 🧩 Cập nhật lẻ → tick GSC / Ahrefs để bổ sung, ô tự hết cam
 *   - 1.11: rule lấy bài đăng mới: cột URL xuất bản CÓ LINK + cột Ngày xuất bản có giá trị → lấy.
 *          Bỏ lọc Trạng thái và bỏ điều kiện URL chứa "fpt.vn"; ô URL là chữ gắn link thì lấy link;
 *          URL dạng /duong-dan tự thêm fpt.vn; đọc thêm ngày dạng số và yyyy/MM/dd
 *   - 1.12: ♻️ Chạy lại kỳ từ bản lưu RAW — tick chọn kỳ, script đọc file RAW đã lưu trên Drive và chạy lại
 *          (từ cũ tới mới), KHÔNG đụng vào các tab RAW đang dán trong file data
 *
 *  Menu "📊 Báo cáo SEO":
 *   🔄 Cập nhật kỳ              → tự nhận kỳ từ Power BI, kéo bài từ file plan, khớp số liệu, ghi lịch sử
 *   🧩 Cập nhật lẻ (chọn phần)  → chỉ ghi đè phần được tick của 1 kỳ đã có (kỳ theo CONFIG)
 *   ♻️ Chạy lại kỳ từ bản lưu RAW → chạy lại 1 hoặc nhiều kỳ cũ bằng file RAW đã lưu trên Drive
 *   🔍 Kiểm tra RAW             → báo tab RAW thiếu / sai kỳ / sai file
 *   📈 Làm mới TONG_HOP         → dựng lại bảng ngang theo kỳ
 *   ⚙️ Thiết lập file           → tạo / chuẩn hóa tab, cấu hình, định dạng (chạy lại an toàn)
 *
 *  Mỗi kỳ: dán đè 6 file export vào 6 tab RAW + nhập ngày GSC (RAW_GSC I1:I2) + ngày export Ahrefs (CONFIG)
 *          → bấm "Cập nhật kỳ". Chưa có GSC / hết lượt Ahrefs → xóa trắng tab đó + để trống ô ngày = bỏ qua. Tài liệu đầy đủ: README.md, docs/ trong repo seo-ops-hub.
 * ============================================================
 */

// ---------------- Tên tab ----------------
const SH = {
  CONFIG: 'CONFIG',
  KWL: 'KW_FOLLOW_LIST',
  GSC: 'RAW_GSC',
  LEADS: 'RAW_LEADS',
  GROSS: 'RAW_GROSS',
  ONLINE: 'RAW_ONLINE',
  AHREFS: 'RAW_AHREFS',
  SPIN: 'RAW_SPIN',
  TH: 'TONG_HOP',
  BAI: 'BAI_DANG',
  LSBAI: 'LS_BAI',
  LSKW: 'LS_KW',
  LSTONG: 'LS_TONG',
  LOG: 'LOG',
  HD: 'HUONG_DAN',
  OLD_KW: 'KW_FOLLOW' // tab theo dõi tay đang có — chỉ đọc để lấy danh sách KW, không sửa
};

const ARCHIVE_FOLDER = 'RAW ARCHIVE - Báo cáo SEO';

const COLOR = {
  head: '#FFC700', ink: '#2B1B08', soft: '#FFF2CF',
  tabCfg: '#9C835A', tabRaw: '#BDBDBD', tabHist: '#1FAE6E', tabGuide: '#2E8FD9'
};

// ---------------- Nhãn trong CONFIG (cột A) ----------------
const K = {
  TYPE: 'Loại kỳ',
  START: 'Ngày bắt đầu kỳ',
  END: 'Ngày kết thúc kỳ',
  CODE: 'Mã kỳ',
  PLAN_ID: 'ID file plan',
  PLAN_TAB: 'Tên tab plan',
  PLAN_HEAD: 'Dòng tiêu đề tab plan',
  STATUS: 'Trạng thái được tính',
  T_TRAFFIC: 'Ngưỡng traffic cảnh báo "0 lead"',
  T_RANK: 'Ngưỡng đổi hạng (bậc)',
  NEWS: 'Thư mục tin tức',
  OV_WEB: 'Traffic toàn website (nhập tay, nếu có)',
  OV_NEWS: 'Traffic trang tin tức (nhập tay, nếu có)',
  AH_LAG: 'Ngày export Ahrefs được trễ tối đa (ngày)',
  SPIN_LAG: 'Số ngày sau kỳ vẫn tính (Spin, Ahrefs)',
  SPIN_LAG_OLD: 'Số ngày check Spin sau kỳ vẫn tính',
  AH_DATE: 'Ngày export Ahrefs'
};

// Ô khoảng ngày trên tab RAW_GSC (ngoài vùng dữ liệu Search Analytics for Sheets)
const GSC_DATE = { labelFrom: 'H1', from: 'I1', labelTo: 'H2', to: 'I2' };
// Kỳ bỏ qua nguồn: ghi ở cột "Nguồn traffic" (LS_TONG); ô thiếu ở TONG_HOP tô màu này
const SRC_NO_GSC = 'Chưa có GSC';
const MISS_COLOR = '#FFD8A8';
const MISS_NOTE = {
  gsc: 'Chưa có GSC kỳ này. Có dữ liệu: CONFIG đúng kỳ → dán RAW_GSC + nhập I1:I2 → 🧩 Cập nhật lẻ → GSC.',
  ah: 'Chưa có Ahrefs kỳ này (không export được). Có file: CONFIG đúng kỳ → dán RAW_AHREFS + nhập Ngày export Ahrefs → 🧩 Cập nhật lẻ → Ahrefs.'
};

// Spin editor: kỳ tháng tìm lần check từ ngày cuối tháng tới tối đa N ngày sau
const SPIN_MONTH_MAX_DAYS = 7;

// ---------------- Tiêu đề các tab lịch sử ----------------
const H_BAI = ['Mã đăng', 'Khóa bài', 'URL', 'Tên bài (Keywords)', 'Type', 'Pillar', 'Nhóm', 'Goal', 'PIC',
  'Nhân sự order', 'Ngày xuất bản', 'Dòng plan', 'Kỳ tính', 'Hạng trước Audit', 'Hạng kỳ này', 'Δ hạng',
  'Top KW (Ahrefs)', 'Traffic kỳ', 'Leads kỳ', 'Gross kỳ', 'Đơn kỳ', 'Cảnh báo'];
const H_LSBAI = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Khóa bài', 'URL', 'Traffic', 'Impressions',
  'Leads', 'Gross', 'Đơn online', 'Top KW (Ahrefs)', 'Hạng', 'Ahrefs traffic', 'Số KW xếp hạng', 'Cập nhật lúc',
  'Hạng trước Audit', 'Δ hạng', 'Cảnh báo'];
const H_LSKW = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Từ khóa', 'Volume', 'URL mục tiêu', 'Hạng',
  'URL đang rank', 'Ngày check', 'Nguồn', 'Tình trạng URL', 'Cập nhật lúc'];
const H_LSTONG = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Phạm vi', 'Traffic', 'Leads', 'Gross',
  'Đơn online', 'KW Top 3', 'KW Top 10', 'KW Top 100', 'Ahrefs traffic', 'Nguồn traffic', 'Cập nhật lúc', 'File RAW gốc', 'Ngày export Ahrefs'];
const H_LOG = ['Thời gian', 'Loại kỳ', 'Mã kỳ', 'Hành động', 'Chi tiết'];
const H_KWL = ['Từ khóa', 'Volume', 'URL mục tiêu', 'Ghi chú'];

const PBI_ORDER = { RAW_LEADS: 0, RAW_GROSS: 2, RAW_ONLINE: 3 };
const RAW_PLACEHOLDER = '(Dán dữ liệu vào đây — dán đè vào ô A1)';

// =====================================================================
//  MENU + TRIGGER
// =====================================================================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('📊 Báo cáo SEO')
    .addItem('🔄 Cập nhật kỳ', 'capNhatKy')
    .addItem('🧩 Cập nhật lẻ (chọn phần)', 'moCapNhatLe')
    .addItem('♻️ Chạy lại kỳ từ bản lưu RAW', 'moChayLai')
    .addItem('🔍 Kiểm tra RAW', 'kiemTraRaw')
    .addItem('📈 Làm mới TONG_HOP', 'lamMoiTongHop')
    .addSeparator()
    .addItem('⚙️ Thiết lập file (chạy 1 lần)', 'thietLapFile')
    .addToUi();
}

/** Tự tính Ngày kết thúc + Mã kỳ khi sửa Loại kỳ / Ngày bắt đầu trong CONFIG */
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() !== SH.CONFIG || e.range.getColumn() !== 2) return;
    const label = String(sh.getRange(e.range.getRow(), 1).getValue()).trim();
    if (label === K.TYPE || label === K.START) refreshPeriodCells_();
  } catch (err) { /* bỏ qua */ }
}

// =====================================================================
//  1. THIẾT LẬP FILE
// =====================================================================
function thietLapFile() {
  const ss = SpreadsheetApp.getActive();
  const ui = SpreadsheetApp.getUi();
  if (ss.getSpreadsheetTimeZone() !== 'Asia/Ho_Chi_Minh' && ss.getSpreadsheetTimeZone() !== 'Asia/Saigon') {
    ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  }

  // ---- CONFIG ----
  const cfg = getOrCreate_(ss, SH.CONFIG, COLOR.tabCfg);
  const oldCfg = readCfgMap_(cfg);
  cfg.clear(); cfg.clearNotes();
  cfg.getDataRange().clearDataValidations();
  const lastSun = lastSunday_();
  const rows = [
    [K.TYPE, oldCfg[K.TYPE] || 'Tuần', 'TỰ ĐIỀN theo dòng bộ lọc ngày của file Power BI khi bấm Cập nhật kỳ'],
    [K.START, oldCfg[K.START] || lastSun, 'TỰ ĐIỀN theo file Power BI. Tuần = CN → T7, Tháng = 01 → cuối tháng'],
    [K.END, '', 'Tự tính'],
    [K.CODE, '', 'Tự tính. W = tuần, M = tháng'],
    [K.PLAN_ID, oldCfg[K.PLAN_ID] || '1ufAfSmEtAm3p0hrgE9yoQEsQBBbAVpvI85-eWOun0W4', 'Đoạn giữa /d/ và /edit trong link file plan'],
    [K.PLAN_TAB, oldCfg[K.PLAN_TAB] || 'PLAN CONTENT', ''],
    [K.PLAN_HEAD, oldCfg[K.PLAN_HEAD] || 8, 'Dòng chứa tiêu đề cột trong tab plan'],
    [K.STATUS, oldCfg[K.STATUS] || 'Đã duyệt', 'KHÔNG còn dùng (từ 1.11): lấy mọi bài có URL xuất bản + Ngày xuất bản, không xét trạng thái'],
    [K.T_TRAFFIC, oldCfg[K.T_TRAFFIC] || 500, 'Gắn cờ "Traffic cao, 0 lead" khi traffic kỳ ≥ số này và leads = 0 (chỉ bài Goal = Lead)'],
    [K.T_RANK, oldCfg[K.T_RANK] || 5, 'Gắn cờ Rớt hạng / Tăng hạng mạnh khi hạng đổi từ số bậc này trở lên so với trước Audit'],
    [K.NEWS, oldCfg[K.NEWS] || '/tin-tuc/', 'URL chứa chuỗi này = trang tin tức'],
    [K.OV_WEB, oldCfg[K.OV_WEB] || '', 'Để trống = cộng từ RAW_GSC (khuyên dùng). Chỉ nhập khi muốn ghi đè bằng số khác'],
    [K.OV_NEWS, oldCfg[K.OV_NEWS] || '', 'Để trống = cộng các URL chứa /tin-tuc/ trong RAW_GSC'],
    [K.AH_LAG, firstDef_(oldCfg[K.AH_LAG], oldCfg[K.SPIN_LAG], oldCfg[K.SPIN_LAG_OLD], 3), 'Ngày export Ahrefs phải nằm trong kỳ hoặc trễ tối đa số ngày này sau kỳ'],
    [K.AH_DATE, '', 'Ngày export file Ahrefs đang dán ở RAW_AHREFS. Chạy xong script tự xóa. Kỳ không export được: để trống ô này + xóa trắng RAW_AHREFS = bỏ qua Ahrefs']
  ];
  cfg.getRange(1, 1, 1, 3).setValues([['Cài đặt', 'Giá trị', 'Ghi chú']]);
  cfg.getRange(2, 1, rows.length, 3).setValues(rows);
  styleHeader_(cfg, 3);
  cfg.setColumnWidth(1, 290); cfg.setColumnWidth(2, 360); cfg.setColumnWidth(3, 560);
  cfg.getRange(2, 1, rows.length, 1).setFontWeight('bold');
  cfg.getRange(2, 3, rows.length, 1).setFontColor('#6B5636').setWrap(true);
  const rType = cfgRow_(cfg, K.TYPE), rStart = cfgRow_(cfg, K.START);
  cfg.getRange(rType, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Tuần', 'Tháng'], true).setAllowInvalid(false).build());
  cfg.getRange(rStart, 2).setNumberFormat('dd/MM/yyyy').setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
  [rType, rStart].forEach((r) => cfg.getRange(r, 2).setBackground(COLOR.soft));
  [cfgRow_(cfg, K.END), cfgRow_(cfg, K.CODE)].forEach((r) => cfg.getRange(r, 2).setFontColor('#9C835A').setFontStyle('italic'));
  const rAh = cfgRow_(cfg, K.AH_DATE);
  cfg.getRange(rAh, 2).setNumberFormat('dd/MM/yyyy').setBackground('#FDE2E6')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build());
  cfg.getRange(rAh, 1).setFontColor('#C62142');
  refreshPeriodCells_();

  // ---- KW_FOLLOW_LIST ----
  const kwl = getOrCreate_(ss, SH.KWL, COLOR.tabCfg);
  let seeded = 0;
  if (kwl.getLastRow() <= 1) {
    kwl.clear();
    kwl.getRange(1, 1, 1, H_KWL.length).setValues([H_KWL]);
    const seed = seedKwFromOld_(ss);
    if (seed.length) { kwl.getRange(2, 1, seed.length, H_KWL.length).setValues(seed); seeded = seed.length; }
  }
  styleHeader_(kwl, H_KWL.length);
  kwl.setColumnWidth(1, 300); kwl.setColumnWidth(2, 80); kwl.setColumnWidth(3, 520); kwl.setColumnWidth(4, 220);

  // ---- RAW ----
  const raws = [
    [SH.GSC, 'Search Analytics for Sheets: Group by = Page, đúng khoảng ngày của kỳ. Dán đè cả bảng vào ô A1, giữ dòng tiêu đề.'],
    [SH.LEADS, 'Power BI — KPI Tổng Order = 0 (Leads). Dán đè nguyên file vào ô A1 (kể cả dòng "Bộ lọc được áp dụng").'],
    [SH.GROSS, 'Power BI — KPI Tổng Order = 2 (Gross). Dán đè nguyên file vào ô A1.'],
    [SH.ONLINE, 'Power BI — KPI Tổng Order = 3 (Đơn online). Dán đè nguyên file vào ô A1.'],
    [SH.AHREFS, 'Ahrefs → Site Explorer fpt.vn → Organic keywords → Export toàn bộ. Dán đè vào ô A1, giữ dòng tiêu đề.'],
    [SH.SPIN, 'Spin editor → xuất kết quả check KW follow (Từ khóa | Vị trí | Vị trí cũ | Ngày cập nhật | Liên kết hiển thị). Dán được nhiều lần check nối tiếp nhau, script tự lấy lần check cuối trong kỳ.']
  ];
  raws.forEach(([name, note]) => {
    const sh = getOrCreate_(ss, name, COLOR.tabRaw);
    if (sh.getLastRow() === 0) {
      sh.getRange('A1').setValue(RAW_PLACEHOLDER).setFontColor('#9C835A').setFontStyle('italic');
    }
    sh.getRange('A1').setNote(note);
  });
  const gscSh = ss.getSheetByName(SH.GSC);
  gscSh.getRange(GSC_DATE.labelFrom).setValue('Từ ngày (GSC) →').setFontWeight('bold').setFontColor('#C62142');
  gscSh.getRange(GSC_DATE.labelTo).setValue('Đến ngày (GSC) →').setFontWeight('bold').setFontColor('#C62142');
  [GSC_DATE.from, GSC_DATE.to].forEach((a) => gscSh.getRange(a).setNumberFormat('dd/MM/yyyy').setBackground('#FDE2E6')
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build()));
  gscSh.getRange(GSC_DATE.labelFrom).setNote('Nhập đúng khoảng ngày đã chọn trong Search Analytics for Sheets. Chạy xong script tự xóa. Dữ liệu GSC dán/xuất từ ô A1 (cột A → F), không đè lên cột H, I. Chưa có GSC: xóa trắng cột A → F + để trống I1:I2 = bỏ qua GSC, cập nhật lẻ sau.');
  gscSh.setColumnWidth(8, 130); gscSh.setColumnWidth(9, 110);

  // ---- Tab lịch sử ----
  const hist = [[SH.BAI, H_BAI], [SH.LSBAI, H_LSBAI], [SH.LSKW, H_LSKW], [SH.LSTONG, H_LSTONG], [SH.LOG, H_LOG]];
  hist.forEach(([name, headers]) => {
    const sh = getOrCreate_(ss, name, COLOR.tabHist);
    const cur = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (cur.join('|') !== headers.join('|')) {
      if (cur.length && cur.length < headers.length && headers.slice(0, cur.length).join('|') === cur.join('|')) {
        // bản cũ thiếu cột mới ở cuối → chỉ bổ sung tiêu đề, giữ dữ liệu
        sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      } else {
        // tiêu đề khác hẳn (vd tab BAI_DANG từ bản thử) → làm lại từ đầu
        sh.clear(); sh.clearNotes(); sh.getDataRange().clearDataValidations();
        sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      }
    }
    styleHeader_(sh, headers.length);
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach((p) => p.remove());
    sh.protect().setDescription('Tab do script ghi — không sửa tay').setWarningOnly(true);
  });
  ss.getSheetByName(SH.BAI).setColumnWidth(3, 320);
  ss.getSheetByName(SH.BAI).setColumnWidth(4, 260);
  ss.getSheetByName(SH.LOG).setColumnWidth(5, 700);

  // ---- Hướng dẫn + tổng hợp ----
  buildGuide_(ss);
  try { buildTongHop_(); } catch (e) { getOrCreate_(ss, SH.TH, COLOR.tabGuide); }

  // ---- Dọn tab thừa từ bản thử (chỉ xóa khi trống) ----
  ['TONG_SITE', 'RAW_GSC_OLD'].forEach((n) => {
    const sh = ss.getSheetByName(n);
    if (sh && sh.getLastRow() <= 1) ss.deleteSheet(sh);
  });

  // ---- Sắp xếp tab ----
  const order = [SH.HD, SH.TH, SH.CONFIG, SH.KWL, SH.GSC, SH.LEADS, SH.GROSS, SH.ONLINE, SH.AHREFS, SH.SPIN,
    SH.BAI, SH.LSBAI, SH.LSKW, SH.LSTONG, SH.LOG];
  order.forEach((name, i) => {
    const sh = ss.getSheetByName(name);
    if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); }
  });
  ss.setActiveSheet(ss.getSheetByName(SH.CONFIG));

  ui.alert('✅ Thiết lập xong',
    'Đã tạo 15 tab.\n' +
    (seeded ? '• KW_FOLLOW_LIST: đã chuyển ' + seeded + ' từ khóa từ tab KW_FOLLOW.\n' : '• KW_FOLLOW_LIST: giữ nguyên danh sách đang có.\n') +
    '• Tab KW_FOLLOW cũ giữ nguyên, không sửa.\n\n' +
    'Bước tiếp: chọn kỳ ở CONFIG → dán 5 file vào 5 tab RAW → menu 📊 Báo cáo SEO → 🔄 Cập nhật kỳ.',
    ui.ButtonSet.OK);
}

function seedKwFromOld_(ss) {
  const sh = ss.getSheetByName(SH.OLD_KW);
  if (!sh || sh.getLastRow() < 2) return [];
  const v = sh.getDataRange().getValues();
  let hr = -1, cQ = -1, cV = -1, cP = -1;
  for (let r = 0; r < Math.min(10, v.length); r++) {
    const row = v[r].map(nh_);
    if (row.indexOf('query') > -1) { hr = r; cQ = row.indexOf('query'); cV = row.indexOf('volume'); cP = row.indexOf('page'); break; }
  }
  if (hr < 0) return [];
  const out = [], seen = {};
  for (let r = hr + 1; r < v.length; r++) {
    const kw = String(v[r][cQ] || '').trim();
    if (!kw || /^average$/i.test(String(v[r][0]).trim())) continue;
    const k = kw.toLowerCase();
    if (seen[k]) continue; seen[k] = 1;
    out.push([kw, cV > -1 ? num_(v[r][cV]) : '', cP > -1 ? String(v[r][cP] || '').trim() : '', '']);
  }
  return out;
}

function buildGuide_(ss) {
  const sh = getOrCreate_(ss, SH.HD, COLOR.tabGuide);
  sh.clear();
  const lines = [
    ['HƯỚNG DẪN CẬP NHẬT DỮ LIỆU — BÁO CÁO CONTENT SEO FPT.VN'],
    [''],
    ['MỖI KỲ (tuần hoặc tháng) LÀM 4 BƯỚC'],
    ['1. KHÔNG cần chọn kỳ: script tự nhận kỳ (Tuần CN → T7 hoặc Tháng) từ dòng bộ lọc ngày của 3 file Power BI.'],
    ['2. Export 6 file đúng khoảng ngày của kỳ:'],
    ['    • Search Analytics for Sheets: chọn đúng khoảng ngày, Group by = Page → xuất vào RAW_GSC ô A1. RỒI nhập Từ ngày / Đến ngày vào ô I1, I2'],
    ['    • Power BI KPI Tổng Order = 0 (Leads) → dán đè vào RAW_LEADS'],
    ['    • Power BI KPI Tổng Order = 2 (Gross) → dán đè vào RAW_GROSS'],
    ['    • Power BI KPI Tổng Order = 3 (Đơn online) → dán đè vào RAW_ONLINE'],
    ['    • Ahrefs → Site Explorer fpt.vn → Organic keywords → Export toàn bộ → dán đè vào RAW_AHREFS. RỒI nhập Ngày export Ahrefs ở CONFIG'],
    ['    • Spin editor → xuất kết quả check KW follow → dán vào RAW_SPIN (dán nhiều lần check nối tiếp được).'],
    ['      Tuần CN → T7 lấy lần check muộn nhất từ T3 → T2 tuần sau (check thứ Hai tính cho tuần vừa xong). Tháng lấy check ngày cuối tháng, không có thì lần gần nhất sau đó.'],
    ['3. (Không bắt buộc) Ô Traffic toàn website / Traffic trang tin tức ở CONFIG để trống — script tự cộng từ RAW_GSC.'],
    ['4. Menu 📊 Báo cáo SEO → 🔄 Cập nhật kỳ. Script tự nhận kỳ, kiểm tra RAW; file nào lệch kỳ là CHẶN, không ghi gì.'],
    ['5. Chạy xong, ô ngày GSC (RAW_GSC I1:I2) và Ngày export Ahrefs (CONFIG) tự xóa — kỳ sau phải nhập lại, tránh dùng nhầm.'],
    [''],
    ['CHƯA CÓ GSC / HẾT LƯỢT EXPORT AHREFS'],
    ['• Bỏ qua GSC: xóa trắng dữ liệu RAW_GSC (cột A → F) + để trống I1:I2. Bỏ qua Ahrefs: xóa trắng RAW_AHREFS + để trống Ngày export Ahrefs ở CONFIG.'],
    ['• Script vẫn chạy, số của nguồn bị bỏ qua để trống, ô tương ứng ở TONG_HOP tô CAM. Không gắn cảnh báo "Traffic cao, 0 lead" (thiếu GSC) hoặc Rớt / Tăng hạng (thiếu Ahrefs).'],
    ['• Có dữ liệu sau: đặt CONFIG đúng kỳ (Loại kỳ + Ngày bắt đầu) → dán file + nhập ngày → 🧩 Cập nhật lẻ → tick GSC / Ahrefs. Ô cam tự hết.'],
    ['• Tab RAW còn dữ liệu kỳ trước mà ô ngày trống → script CHẶN (tránh dùng nhầm số cũ). Muốn bỏ qua thì phải xóa trắng tab.'],
    [''],
    ['LƯU Ý'],
    ['• Chạy lại cùng 1 kỳ = ghi đè kỳ đó, không tạo dòng trùng. Các kỳ khác giữ nguyên trong LS_BAI, LS_KW, LS_TONG (kỳ mới nhất nằm trên cùng).'],
    ['• Nhập bù kỳ cũ: BAI_DANG vẫn giữ kỳ mới nhất. Nhập bù xong nên chạy lại kỳ mới nhất 1 lần để "Hạng trước Audit" lấy được lịch sử vừa bổ sung.'],
    ['• Tab TONG_HOP: bảng ngang 12 tuần + 12 tháng gần nhất, tự làm mới sau mỗi lần Cập nhật kỳ.'],
    ['• Mỗi lần cập nhật, các tab RAW được lưu bản sao ra file riêng trong thư mục "' + ARCHIVE_FOLDER + '" (cạnh file này). Link ở cột "File RAW gốc" tab LS_TONG.'],
    ['• Tuần và tháng chạy riêng, mỗi lần 1 bộ export riêng.'],
    ['• Các tab màu xanh lá (BAI_DANG, LS_*, LOG) do script ghi — không sửa tay.'],
    ['• Bài đăng lấy từ file plan, tab PLAN CONTENT: cột URL xuất bản có link + cột Ngày xuất bản có ngày. Không xét Trạng thái.'],
    ['• Bài /tin-tuc/ khớp số liệu theo ID bài (số cuối URL) — mọi slug cùng ID tính là 1 bài.'],
    ['• Bài có Ngày xuất bản không đọc được và bài không tìm thấy số liệu được ghi vào tab LOG.'],
    ['• Chỉ muốn sửa 1 phần của 1 kỳ đã chạy (vd dán lại file Spin): chọn kỳ ở CONFIG (Loại kỳ + Ngày bắt đầu) → menu 🧩 Cập nhật lẻ → tick phần cần sửa. Phần khác giữ nguyên.'],
    ['• Thêm / bớt từ khóa follow: sửa trực tiếp tab KW_FOLLOW_LIST. Hạng KW follow lấy từ Spin editor; hạng bài đăng, website, tin tức lấy từ Ahrefs.'],
    ['• Bài Ahrefs chưa ghi nhận từ khóa nào → Hạng kỳ này = "Chưa có dữ liệu" (không tính là rớt hạng).']
  ];
  sh.getRange(1, 1, lines.length, 1).setValues(lines);
  sh.setColumnWidth(1, 980);
  sh.getRange(1, 1).setFontSize(14).setFontWeight('bold').setBackground(COLOR.head).setFontColor(COLOR.ink);
  [3, 14].forEach((r) => sh.getRange(r, 1).setFontWeight('bold').setBackground(COLOR.soft));
}

// =====================================================================
//  2. KIỂM TRA RAW
// =====================================================================
function kiemTraRaw() {
  const ui = SpreadsheetApp.getUi();
  const det = detectPeriod_();
  if (!det.ok) { ui.alert('❌ Chưa nhận được kỳ', det.error, ui.ButtonSet.OK); return; }
  const p = det.p;
  const chk = checkRaw_(p);
  const msg = buildCheckMsg_(chk);
  ui.alert(chk.errors.length ? '❌ RAW chưa sẵn sàng' : (chk.warns.length ? '⚠️ RAW có điểm cần xem' : '✅ RAW sẵn sàng'),
    'Kỳ: ' + p.label + '\n\n' + (msg || 'Các tab RAW đều hợp lệ.'), ui.ButtonSet.OK);
}

function checkRaw_(p) {
  const errors = [], warns = [], info = [];
  const cfg = readCfg_();
  const sk = skipState_(cfg);
  // GSC — khoảng ngày nhập tay ở I1:I2 (bỏ qua nếu tab trống + ô ngày trống)
  if (sk.gsc) {
    warns.push('RAW_GSC trống → BỎ QUA GSC kỳ này: traffic để trống, ô Traffic ở TONG_HOP tô cam. Có dữ liệu thì dán GSC + nhập I1:I2 → 🧩 Cập nhật lẻ → GSC.');
    info.push('RAW_GSC: bỏ qua');
  } else if (sk.gscEmpty) {
    errors.push('RAW_GSC: đã nhập ngày ở ' + GSC_DATE.from + ':' + GSC_DATE.to + ' nhưng tab chưa có dữ liệu. Muốn bỏ qua GSC kỳ này thì xóa luôn 2 ô ngày.');
  } else {
    const gd = readGscDates_();
    if (!gd.from || !gd.to) errors.push('RAW_GSC: chưa nhập Từ ngày / Đến ngày ở ô ' + GSC_DATE.from + ', ' + GSC_DATE.to + ' (khoảng ngày đã chọn trong Search Analytics for Sheets). Nếu kỳ này chưa có GSC: xóa trắng dữ liệu tab RAW_GSC (cột A → F) để bỏ qua.');
    else if (gd.from !== p.start || gd.to !== p.end) errors.push('RAW_GSC: khoảng ngày nhập ở ' + GSC_DATE.from + ':' + GSC_DATE.to + ' là ' + vn_(gd.from) + ' → ' + vn_(gd.to) + ', khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
    const g = parseGsc_();
    if (!g.ok) errors.push('RAW_GSC: ' + g.error);
    else info.push('RAW_GSC: ' + g.rows.length + ' dòng');
  }
  // Ahrefs — ngày export ở CONFIG (bỏ qua nếu tab trống + ô ngày trống)
  if (sk.ah) {
    warns.push('RAW_AHREFS trống → BỎ QUA Ahrefs kỳ này: hạng bài đăng = "Chưa có dữ liệu", KW Top 3/10/100 để trống (tô cam ở TONG_HOP), không gắn Rớt / Tăng hạng. Có file thì 🧩 Cập nhật lẻ → Ahrefs.');
    info.push('RAW_AHREFS: bỏ qua');
  } else if (sk.ahEmpty) {
    errors.push('RAW_AHREFS: đã nhập "' + K.AH_DATE + '" ở CONFIG nhưng tab chưa có dữ liệu. Muốn bỏ qua Ahrefs kỳ này thì xóa luôn ô ngày.');
  } else {
    const ahMax = addDays_(p.end, Number(cfg.ahLag) || 0);
    if (!cfg.ahDate) errors.push('CONFIG: chưa nhập "' + K.AH_DATE + '". Nếu kỳ này không export được Ahrefs: xóa trắng tab RAW_AHREFS để bỏ qua.');
    else if (cfg.ahDate < p.start || cfg.ahDate > ahMax) errors.push('CONFIG: Ngày export Ahrefs ' + vn_(cfg.ahDate) + ' nằm ngoài kỳ ' + vn_(p.start) + ' → ' + vn_(ahMax) + ' (gồm ' + cfg.ahLag + ' ngày sau kỳ). File Ahrefs đang dán có phải của kỳ khác?');
    const a = parseAhrefs_();
    if (!a.ok) errors.push('RAW_AHREFS: ' + a.error);
    else {
      info.push('RAW_AHREFS: ' + a.rows.length + ' từ khóa');
      if (a.rows.length < 15000) warns.push('RAW_AHREFS chỉ có ' + a.rows.length + ' từ khóa (fpt.vn khoảng 20.9K) — kiểm tra file export có đủ dòng không.');
    }
  }
  // Power BI
  [SH.LEADS, SH.GROSS, SH.ONLINE].forEach((name) => {
    const r = parsePbi_(name);
    if (!r.ok) { errors.push(name + ': ' + r.error); return; }
    info.push(name + ': ' + r.rows.length + ' dòng, tổng ' + r.total);
    if (r.order !== null && r.order !== PBI_ORDER[name]) {
      errors.push(name + ': file đang là "KPI Tổng Order = ' + r.order + '", tab này cần Order = ' + PBI_ORDER[name] + '. Dán nhầm file?');
    }
    if (!r.from || !r.endIncl) errors.push(name + ': không đọc được dòng bộ lọc ngày ("Date vào hoặc sau … và trước …") — dán nguyên file kể cả dòng bộ lọc.');
    else if (r.from !== p.start || r.endIncl !== p.end) {
      errors.push(name + ': file là ' + vn_(r.from) + ' → ' + vn_(r.endIncl) + ', khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
    }
  });
  // Spin editor
  const sp = parseSpin_();
  if (!sp.ok) warns.push('RAW_SPIN: ' + sp.error + ' — KW follow sẽ hiện "Chưa check trong kỳ".');
  else {
    const pick = pickSpin_(sp.rows, p);
    info.push('RAW_SPIN: ' + sp.rows.length + ' dòng, ngày check: ' + sp.dates.map(vn_).join(', ') +
      ' · khung của kỳ: ' + spinWindowText_(pick.window) + (pick.dates.length ? ' → dùng ' + pick.dates.map(vn_).join(', ') : ''));
    if (!pick.dates.length) warns.push('RAW_SPIN không có lần check nào trong khung ' + spinWindowText_(pick.window) + ' — KW follow sẽ ghi "Chưa check trong kỳ".');
  }
  return { errors, warns, info, skipGsc: sk.gsc, skipAh: sk.ah };
}

/** Tab RAW không có dữ liệu (bỏ qua chữ hướng dẫn; RAW_GSC chỉ xét cột A → F, cột H:I là ô ngày) */
function rawEmpty_(name) {
  const v = rawValues_(name);
  if (!v) return true;
  const maxC = name === SH.GSC ? 6 : Infinity;
  return !v.some((r) => r.some((c, i) => i < maxC && String(c).trim() !== ''));
}

/** Nguồn nào được bỏ qua kỳ này: tab RAW trống VÀ ô ngày trống */
function skipState_(cfg) {
  const gd = readGscDates_();
  const gscEmpty = rawEmpty_(SH.GSC), ahEmpty = rawEmpty_(SH.AHREFS);
  return {
    gscEmpty: gscEmpty, ahEmpty: ahEmpty,
    gsc: gscEmpty && !gd.from && !gd.to,
    ah: ahEmpty && !cfg.ahDate
  };
}

function buildCheckMsg_(chk) {
  let s = '';
  if (chk.errors.length) s += 'LỖI (phải sửa):\n• ' + chk.errors.join('\n• ') + '\n\n';
  if (chk.warns.length) s += 'CẦN XEM:\n• ' + chk.warns.join('\n• ') + '\n\n';
  if (chk.info.length) s += 'ĐÃ ĐỌC:\n• ' + chk.info.join('\n• ');
  return s.trim();
}

// =====================================================================
//  3. CẬP NHẬT KỲ
// =====================================================================
function capNhatKy() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) { ui.alert('Script đang chạy ở nơi khác, thử lại sau ít phút.'); return; }
  const t0 = Date.now();
  try {
    // ---- Tự nhận kỳ từ file Power BI ----
    const det = detectPeriod_();
    if (!det.ok) { ui.alert('❌ Chưa nhận được kỳ', det.error, ui.ButtonSet.OK); return; }
    const p = det.p;
    setCfgPeriod_(p);
    const cfg = readCfg_();
    if (ui.alert('Cập nhật kỳ', 'File Power BI là ' + p.label + ' (mã ' + p.code + ').\nCập nhật kỳ này?' +
      (periodExists_(p) ? '\n\n⚠️ Kỳ này ĐÃ CÓ dữ liệu — sẽ bị ghi đè.' : ''), ui.ButtonSet.YES_NO) !== ui.Button.YES) return;

    // ---- Kiểm tra RAW ----
    const chk = checkRaw_(p);
    if (chk.errors.length) { ui.alert('❌ Dừng lại — RAW chưa sẵn sàng', buildCheckMsg_(chk), ui.ButtonSet.OK); return; }
    if (chk.warns.length) {
      if (ui.alert('⚠️ RAW có điểm cần xem', buildCheckMsg_(chk) + '\n\nVẫn tiếp tục cập nhật?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
    }

    const res = doUpdate_(p, chk, t0);
    ui.alert(res.title, res.text, ui.ButtonSet.OK);
  } catch (err) {
    ui.alert('❌ Lỗi khi cập nhật', String(err && err.message ? err.message : err), ui.ButtonSet.OK);
    try { appendRows_(SH.LOG, H_LOG, [[Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm'), '', '', 'LỖI', String(err && err.stack ? err.stack : err)]]); } catch (e2) { }
  } finally {
    lock.releaseLock();
  }
}

/** Phần lõi của Cập nhật kỳ (không dùng hộp thoại) — dùng cho cả chạy tay và chạy tự động */
function doUpdate_(p, chk, t0, opts) {
  opts = opts || {}; // { archiveUrl, noTongHop } — dùng khi chạy lại từ bản lưu RAW
  const cfg = readCfg_();
    // ---- Đọc file plan ----
    toast_('Đang đọc file plan…', 'Báo cáo SEO', 30);
    const plan = readPlan_(cfg);

    // ---- Đọc RAW + gộp theo khóa bài ----
    toast_('Đang khớp số liệu theo URL…', 'Báo cáo SEO', 30);
    const noG = !!chk.skipGsc, noA = !!chk.skipAh; // nguồn bỏ qua kỳ này
    const gsc = noG ? { ok: true, rows: [] } : parseGsc_();
    const leads = parsePbi_(SH.LEADS), gross = parsePbi_(SH.GROSS), online = parsePbi_(SH.ONLINE);
    const ah = noA ? { ok: true, rows: [] } : parseAhrefs_();
    const agg = {};
    const A = (url) => {
      const k = keyOf_(url, cfg.news);
      if (!k) return null;
      return agg[k] || (agg[k] = { key: k, url: url, clicks: 0, impr: 0, leads: 0, gross: 0, online: 0, ahTraffic: 0, kwCount: 0, topKw: '', topPos: null, topTraf: -1 });
    };
    gsc.rows.forEach((r) => { const a = A(r.url); if (a) { a.clicks += r.clicks; a.impr += r.impr; } });
    leads.rows.forEach((r) => { const a = A(r.url); if (a) a.leads += r.val; });
    gross.rows.forEach((r) => { const a = A(r.url); if (a) a.gross += r.val; });
    online.rows.forEach((r) => { const a = A(r.url); if (a) a.online += r.val; });
    ah.rows.forEach((r) => {
      const a = A(r.url); if (!a) return;
      a.kwCount++; a.ahTraffic += r.traffic;
      if (r.traffic > a.topTraf || (r.traffic === a.topTraf && r.pos > 0 && (a.topPos === null || r.pos < a.topPos))) {
        a.topTraf = r.traffic; a.topKw = r.kw; a.topPos = r.pos > 0 ? r.pos : null;
      }
    });

    // ---- Tổng website / tin tức ----
    const isNews = (u) => normUrl_(u).indexOf(cfg.news.toLowerCase()) > -1;
    const sumIf = (rows, f, fld) => rows.reduce((t, r) => t + (f(r) ? r[fld] : 0), 0);
    const all = () => true, news = (r) => isNews(r.url);
    const ahCount = (f, n) => ah.rows.filter((r) => f(r) && r.pos > 0 && r.pos <= n).length;
    const now = Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm');
    const webTraffic = cfg.ovWeb !== '' ? cfg.ovWeb : (noG ? '' : sumIf(gsc.rows, all, 'clicks'));
    const newsTraffic = cfg.ovNews !== '' ? cfg.ovNews : (noG ? '' : sumIf(gsc.rows, news, 'clicks'));
    const src = (ov) => (ov !== '' ? 'Nhập tay' : (noG ? SRC_NO_GSC : 'Cộng RAW_GSC'));
    const ahPart = (f) => (noA ? ['', '', '', ''] : [ahCount(f, 3), ahCount(f, 10), ahCount(f, 100), sumIf(ah.rows, f, 'traffic')]);
    const tongRows = [
      [p.type, p.code, p.start, p.end, 'Toàn website', webTraffic, leads.total, gross.total, online.total]
        .concat(ahPart(all), [src(cfg.ovWeb), now]),
      [p.type, p.code, p.start, p.end, 'Trang tin tức', newsTraffic, sumIf(leads.rows, news, 'val'), sumIf(gross.rows, news, 'val'), sumIf(online.rows, news, 'val')]
        .concat(ahPart(news), [src(cfg.ovNews), now])
    ];

    // ---- Hạng trước Audit (đọc lịch sử TRƯỚC khi ghi kỳ mới) ----
    const history = readRankHistory_(p.type, p.code);

    // ---- BAI_DANG (mỗi lần đăng 1 dòng) ----
    const ev = plan.events;
    const flagCount = { 'Traffic cao, 0 lead': 0, 'Rớt hạng': 0, 'Tăng hạng mạnh': 0 };
    const baiRows = ev.map((e) => {
      const a = agg[e.key] || {};
      const inRange = e.date <= p.end; // bài đã đăng tính tới cuối kỳ
      const x = evalEvent_(e, a, history, cfg, inRange);
      x.flags.forEach((f) => flagCount[f]++);
      return [e.key + '|' + e.date + '|' + e.type, e.key, e.url, e.name, e.type, e.pillar, e.nhom, e.goal, e.pic, e.order,
        e.date, e.row, p.code, x.before, x.cur === null ? (inRange ? 'Chưa có dữ liệu' : '') : x.cur, x.delta, inRange ? (a.topKw || '') : '',
        inRange && !noG ? (a.clicks || 0) : '', inRange ? (a.leads || 0) : '', inRange ? (a.gross || 0) : '', inRange ? (a.online || 0) : '', x.flags.join(', ')];
    });
    // sắp xếp: mới đăng trước
    baiRows.sort((x, y) => (x[10] < y[10] ? 1 : x[10] > y[10] ? -1 : 0));
    const latestOther = latestEnd_(p.code);
    const baiUpdated = !latestOther || p.end >= latestOther;
    if (baiUpdated) writeAll_(SH.BAI, H_BAI, baiRows); // nhập bù kỳ cũ → giữ BAI_DANG ở kỳ mới nhất

    // ---- LS_BAI: mọi bài đã đăng tới cuối kỳ (theo dõi lũy kế) ----
    const keyUrl = {};
    ev.forEach((e) => { if (e.date <= p.end && (!keyUrl[e.key] || keyUrl[e.key].date < e.date)) keyUrl[e.key] = e; });
    const lsBai = Object.keys(keyUrl).map((k) => {
      const a = agg[k] || {};
      const x = evalEvent_(keyUrl[k], a, history, cfg, true); // theo lần đăng gần nhất của bài tới cuối kỳ
      return [p.type, p.code, p.start, p.end, k, keyUrl[k].url, noG ? '' : a.clicks || 0, noG ? '' : a.impr || 0, a.leads || 0, a.gross || 0, a.online || 0,
        a.topKw || '', a.topPos || '', noA ? '' : a.ahTraffic || 0, noA ? '' : a.kwCount || 0, now, x.before, x.delta, x.flags.join(', ')];
    });
    replacePeriod_(SH.LSBAI, H_LSBAI, p, lsBai);

    // ---- LS_KW ----
    const kwRes = buildKwRows_(p, cfg, now);
    const spinPick = kwRes.pick, kwList = kwRes.kwList;
    const wrongUrl = kwRes.wrongUrl, notRank = kwRes.notRank, notChecked = kwRes.notChecked;
    replacePeriod_(SH.LSKW, H_LSKW, p, kwRes.rows);

    // ---- Lưu bản sao RAW ra Drive ----
    toast_('Đang lưu bản sao RAW ra Drive…', 'Báo cáo SEO', 30);
    let archiveUrl = '', archiveErr = '';
    if (opts.archiveUrl) archiveUrl = opts.archiveUrl; // chạy lại từ bản lưu: giữ nguyên file lưu, không chép đè
    else { try { archiveUrl = archiveRaw_(p, now); } catch (e) { archiveErr = String(e && e.message ? e.message : e); } }
    tongRows.forEach((r) => { r.push(archiveUrl); r.push(cfg.ahDate); });

    // ---- LS_TONG ----
    replacePeriod_(SH.LSTONG, H_LSTONG, p, tongRows);

    // ---- TONG_HOP ----
    let thErr = '';
    if (!opts.noTongHop) { try { buildTongHop_(); } catch (e) { thErr = String(e && e.message ? e.message : e); } }

    // ---- LOG ----
    const inPeriod = ev.filter((e) => e.date >= p.start && e.date <= p.end);
    const noData = (noG || noA) ? [] : inPeriod.filter((e) => { const a = agg[e.key]; return !a || (!a.clicks && !a.leads && !a.gross && !a.online && !a.kwCount); });
    const skipped = [noG ? 'GSC' : '', noA ? 'Ahrefs' : ''].filter(String);
    const secs = Math.round((Date.now() - t0) / 1000);
    const logs = [
      [now, p.type, p.code, 'Cập nhật kỳ', 'Bài đăng trong kỳ: ' + inPeriod.length + ' · Bài theo dõi lũy kế: ' + lsBai.length +
        ' · KW follow: ' + kwList.length + ' (Sai URL ' + wrongUrl + ', Ngoài Top 100 ' + notRank + ', Chưa check ' + notChecked + ') · ' + secs + ' giây'],
      [now, p.type, p.code, 'Cảnh báo', Object.keys(flagCount).map((f) => f + ': ' + flagCount[f]).join(' · ')]
    ];
    if (plan.missingDate.length) logs.push([now, p.type, p.code, 'Ngày xuất bản không đọc được (bỏ qua)', plan.missingDate.length + ' bài — dòng plan: ' + plan.missingDate.slice(0, 80).join(', ')]);
    if (noData.length) logs.push([now, p.type, p.code, 'Bài đăng trong kỳ chưa có số liệu', noData.length + ' bài: ' + noData.slice(0, 50).map((e) => e.url).join(' | ')]);
    if (skipped.length) logs.push([now, p.type, p.code, 'Bỏ qua nguồn', skipped.join(' + ') + ' — chờ bổ sung bằng 🧩 Cập nhật lẻ']);
    chk.warns.forEach((w) => logs.push([now, p.type, p.code, 'Cảnh báo RAW', w]));
    logs.push([now, p.type, p.code, opts.archiveUrl ? 'Chạy lại từ bản lưu RAW' : (archiveUrl ? 'Lưu RAW gốc' : 'LỖI lưu RAW gốc'), archiveUrl || archiveErr]);
    if (!baiUpdated) logs.push([now, p.type, p.code, 'Nhập bù kỳ cũ', 'BAI_DANG giữ kỳ mới nhất (đến ' + vn_(latestOther) + '). Nên chạy lại kỳ mới nhất để cập nhật Hạng trước Audit.']);
    if (thErr) logs.push([now, p.type, p.code, 'LỖI TONG_HOP', thErr]);
    appendRows_(SH.LOG, H_LOG, logs);
    if (!opts.archiveUrl) clearRunDates_(); // kỳ sau bắt buộc nhập lại ngày GSC + Ahrefs

    return { title: '✅ Đã cập nhật ' + p.label, text:
      (skipped.length ? '• ⚠️ BỎ QUA ' + skipped.join(' + ') + ' kỳ này — ô tô cam ở TONG_HOP. Có dữ liệu thì 🧩 Cập nhật lẻ để bổ sung.\n' : '') +
      '• Bài đăng trong kỳ: ' + inPeriod.length + (noData.length ? ' (chưa có số liệu: ' + noData.length + ')' : '') + '\n' +
      '• Bài theo dõi lũy kế: ' + lsBai.length + '\n' +
      '• Traffic website: ' + (webTraffic === '' ? 'chưa có GSC' : fmtN_(webTraffic) + ' · tin tức: ' + fmtN_(newsTraffic)) + '\n' +
      '• Leads / Gross / Đơn website: ' + fmtN_(leads.total) + ' / ' + fmtN_(gross.total) + ' / ' + fmtN_(online.total) + '\n' +
      '• KW follow (Spin ' + (spinPick.dates.length ? spinPick.dates.map(vn_).join(', ') : 'không có lần check') + '): ' + kwList.length + ' — Sai URL ' + wrongUrl + ', Ngoài Top 100 ' + notRank + ', Chưa check ' + notChecked + '\n' +
      '• Cảnh báo: ' + Object.keys(flagCount).map((f) => f + ' ' + flagCount[f]).join(', ') + '\n' +
      (plan.missingDate.length ? '• ' + plan.missingDate.length + ' bài có URL nhưng Ngày xuất bản không đọc được — xem tab LOG\n' : '') +
      (!baiUpdated ? '• Kỳ này cũ hơn kỳ mới nhất (đến ' + vn_(latestOther) + ') → BAI_DANG giữ kỳ mới nhất. Nên chạy lại kỳ mới nhất 1 lần.\n' : '') +
      (archiveUrl ? '• Đã lưu bản sao RAW: thư mục "' + ARCHIVE_FOLDER + '" (link ở LS_TONG và LOG)\n' : '• ⚠️ Chưa lưu được bản sao RAW: ' + archiveErr + '\n') +
      '\nĐã xóa ô ngày GSC (RAW_GSC I1:I2) và Ngày export Ahrefs — kỳ sau nhập lại.' +
      '\nThời gian chạy: ' + secs + ' giây.' };
}

function toast_(msg, title, sec) { try { SpreadsheetApp.getActive().toast(msg, title, sec); } catch (e) { } }

/** Dựng các dòng LS_KW của 1 kỳ từ RAW_SPIN + KW_FOLLOW_LIST */
function buildKwRows_(p, cfg, now) {
  const spin = parseSpin_();
  const pick = spin.ok ? pickSpin_(spin.rows, p) : { map: {}, dates: [], window: spinWindow_(p) };
  const kwList = readKwList_();
  let wrongUrl = 0, notRank = 0, notChecked = 0;
  const rows = kwList.map((kw) => {
    const r = pick.map[nh_(kw.kw)];
    let st;
    if (!r) { st = 'Chưa check trong kỳ'; notChecked++; }
    else if (r.out || !(r.pos > 0)) { st = 'Ngoài Top 100'; notRank++; }
    else if (!kw.target) st = 'Chưa có URL mục tiêu';
    else if (keyOf_(kw.target, cfg.news) === keyOf_(r.url, cfg.news)) st = 'Đúng URL';
    else { st = 'Sai URL'; wrongUrl++; }
    return [p.type, p.code, p.start, p.end, kw.kw, kw.vol, kw.target,
      r ? (r.out || !(r.pos > 0) ? '>100' : r.pos) : '', r && !r.out ? r.url : '', r ? r.date : '', r ? 'Spin editor' : '', st, now];
  });
  return { rows: rows, pick: pick, kwList: kwList, wrongUrl: wrongUrl, notRank: notRank, notChecked: notChecked, spinOk: spin.ok, spinErr: spin.error };
}

// =====================================================================
//  CẬP NHẬT LẺ — chỉ ghi đè phần được chọn của 1 kỳ đã có
// =====================================================================
const PARTS = [
  { id: 'spin', label: 'KW follow — Spin editor (RAW_SPIN)', tab: SH.SPIN },
  { id: 'gsc', label: 'Traffic — GSC (RAW_GSC)', tab: SH.GSC },
  { id: 'leads', label: 'Leads — Power BI (RAW_LEADS)', tab: SH.LEADS },
  { id: 'gross', label: 'Gross — Power BI (RAW_GROSS)', tab: SH.GROSS },
  { id: 'online', label: 'Đơn online — Power BI (RAW_ONLINE)', tab: SH.ONLINE },
  { id: 'ahrefs', label: 'Ranking — Ahrefs (RAW_AHREFS)', tab: SH.AHREFS }
];

function moCapNhatLe() {
  const ui = SpreadsheetApp.getUi();
  let cfg, p;
  try { cfg = readCfg_(); p = period_(cfg.type, cfg.start); }
  catch (e) { ui.alert('❌ ' + (e.message || e)); return; }
  const exists = periodExists_(p);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:13px;color:#2B1B08">' +
    '<div style="padding:10px 12px;border-radius:10px;background:' + (exists ? '#DCF5E6' : '#FDE2E6') + ';margin-bottom:12px">' +
    '<b>Kỳ (theo CONFIG):</b> ' + esc(p.label) + ' — mã ' + esc(p.code) +
    (exists ? '' : '<br><b style="color:#C62142">Kỳ này chưa có dữ liệu.</b> Cập nhật lẻ chỉ sửa kỳ đã có — hãy chạy 🔄 Cập nhật kỳ trước, hoặc sửa Loại kỳ / Ngày bắt đầu ở CONFIG.') +
    '</div>' +
    '<div style="margin-bottom:6px"><b>Chọn phần cần cập nhật</b> (chỉ đọc tab RAW được chọn, phần khác giữ nguyên):</div>' +
    PARTS.map((x) => '<label style="display:block;padding:5px 0"><input type="checkbox" name="pt" value="' + x.id + '"> ' + esc(x.label) + '</label>').join('') +
    '<div style="font-size:12px;color:#6B5636;margin:8px 0 12px">GSC: nhớ nhập ngày ở RAW_GSC I1:I2 · Ahrefs: nhớ nhập Ngày export Ahrefs ở CONFIG · Power BI: dòng bộ lọc ngày phải khớp kỳ.</div>' +
    '<button id="go" style="background:#FFC700;border:1px solid #C98600;border-radius:999px;padding:8px 18px;font-weight:bold;cursor:pointer"' + (exists ? '' : ' disabled') + '>Chạy cập nhật</button> ' +
    '<button onclick="google.script.host.close()" style="background:#fff;border:1px solid #EAD6A0;border-radius:999px;padding:8px 14px;cursor:pointer">Đóng</button>' +
    '<pre id="out" style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px;margin-top:12px"></pre>' +
    '<script>' +
    'document.getElementById("go").onclick=function(){' +
    ' var v=[].slice.call(document.querySelectorAll("input[name=pt]:checked")).map(function(x){return x.value;});' +
    ' var out=document.getElementById("out"); if(!v.length){out.textContent="Chưa chọn phần nào.";return;}' +
    ' this.disabled=true; out.textContent="Đang chạy…";' +
    ' google.script.run.withSuccessHandler(function(m){out.textContent=m;})' +
    '  .withFailureHandler(function(e){out.textContent="❌ "+(e&&e.message?e.message:e);document.getElementById("go").disabled=false;})' +
    '  .capNhatLe(v);};' +
    '</script></div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(520).setHeight(470), '🧩 Cập nhật lẻ');
}

function capNhatLe(parts) {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) throw new Error('Script đang chạy ở nơi khác, thử lại sau ít phút.');
  const t0 = Date.now();
  try {
    const ss = SpreadsheetApp.getActive();
    const cfg = readCfg_();
    const p = period_(cfg.type, cfg.start);
    const has = (id) => parts.indexOf(id) > -1;
    if (!periodExists_(p)) throw new Error('Kỳ ' + p.label + ' chưa có dữ liệu. Chạy 🔄 Cập nhật kỳ trước.');
    const now = Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm');

    // ---- Kiểm tra từng phần được chọn ----
    const errors = [];
    let gsc, pbi = {}, ah;
    if (has('gsc')) {
      const gd = readGscDates_();
      if (!gd.from || !gd.to) errors.push('RAW_GSC: chưa nhập Từ ngày / Đến ngày ở ô ' + GSC_DATE.from + ', ' + GSC_DATE.to + '.');
      else if (gd.from !== p.start || gd.to !== p.end) errors.push('RAW_GSC: khoảng ngày ' + vn_(gd.from) + ' → ' + vn_(gd.to) + ' khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
      gsc = parseGsc_(); if (!gsc.ok) errors.push('RAW_GSC: ' + gsc.error);
    }
    [['leads', SH.LEADS], ['gross', SH.GROSS], ['online', SH.ONLINE]].forEach(([id, name]) => {
      if (!has(id)) return;
      const r = parsePbi_(name);
      if (!r.ok) { errors.push(name + ': ' + r.error); return; }
      if (r.order !== null && r.order !== PBI_ORDER[name]) errors.push(name + ': file đang là Order = ' + r.order + ', tab này cần Order = ' + PBI_ORDER[name] + '.');
      if (!r.from || !r.endIncl) errors.push(name + ': không đọc được dòng bộ lọc ngày.');
      else if (r.from !== p.start || r.endIncl !== p.end) errors.push(name + ': file là ' + vn_(r.from) + ' → ' + vn_(r.endIncl) + ', khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
      pbi[id] = r;
    });
    if (has('ahrefs')) {
      const ahMax = addDays_(p.end, Number(cfg.ahLag) || 0);
      if (!cfg.ahDate) errors.push('CONFIG: chưa nhập "' + K.AH_DATE + '".');
      else if (cfg.ahDate < p.start || cfg.ahDate > ahMax) errors.push('CONFIG: Ngày export Ahrefs ' + vn_(cfg.ahDate) + ' nằm ngoài ' + vn_(p.start) + ' → ' + vn_(ahMax) + '.');
      ah = parseAhrefs_(); if (!ah.ok) errors.push('RAW_AHREFS: ' + ah.error);
    }
    if (has('spin')) { const sp = parseSpin_(); if (!sp.ok) errors.push('RAW_SPIN: ' + sp.error); }
    if (errors.length) throw new Error('Dừng lại, chưa ghi gì:\n• ' + errors.join('\n• '));

    // ---- Gộp số theo khóa bài (chỉ nguồn được chọn) ----
    const agg = {};
    const A = (url) => { const k = keyOf_(url, cfg.news); if (!k) return null; return agg[k] || (agg[k] = { clicks: 0, impr: 0, leads: 0, gross: 0, online: 0, ahTraffic: 0, kwCount: 0, topKw: '', topPos: null, topTraf: -1 }); };
    if (gsc) gsc.rows.forEach((r) => { const a = A(r.url); if (a) { a.clicks += r.clicks; a.impr += r.impr; } });
    ['leads', 'gross', 'online'].forEach((id) => { if (pbi[id]) pbi[id].rows.forEach((r) => { const a = A(r.url); if (a) a[id] += r.val; }); });
    if (ah) ah.rows.forEach((r) => {
      const a = A(r.url); if (!a) return;
      a.kwCount++; a.ahTraffic += r.traffic;
      if (r.traffic > a.topTraf || (r.traffic === a.topTraf && r.pos > 0 && (a.topPos === null || r.pos < a.topPos))) { a.topTraf = r.traffic; a.topKw = r.kw; a.topPos = r.pos > 0 ? r.pos : null; }
    });
    const done = [];

    // ---- LS_BAI: chỉ thay cột của phần được chọn, rồi tính lại cảnh báo ----
    const shB = ss.getSheetByName(SH.LSBAI);
    let nBai = 0;
    if (shB && shB.getLastRow() > 1 && (gsc || pbi.leads || pbi.gross || pbi.online || ah)) {
      const all = shB.getRange(2, 1, shB.getLastRow() - 1, H_LSBAI.length).getValues();
      const ev = latestEvents_(p.end);
      const history = readRankHistory_(p.type, p.code);
      all.forEach((r) => {
        if (r[0] !== p.type || r[1] !== p.code) return;
        const a = agg[r[4]] || {};
        if (gsc) { r[6] = a.clicks || 0; r[7] = a.impr || 0; }
        if (pbi.leads) r[8] = a.leads || 0;
        if (pbi.gross) r[9] = a.gross || 0;
        if (pbi.online) r[10] = a.online || 0;
        if (ah) { r[11] = a.topKw || ''; r[12] = a.topPos || ''; r[13] = a.ahTraffic || 0; r[14] = a.kwCount || 0; }
        const e = ev[r[4]];
        if (e) {
          const x = evalEvent_(e, { clicks: num_(r[6]), leads: num_(r[8]), topPos: r[12] === '' ? null : num_(r[12]) }, history, cfg, true);
          r[16] = x.before; r[17] = x.delta; r[18] = x.flags.join(', ');
        }
        r[15] = now; nBai++;
      });
      shB.getRange(2, 1, all.length, H_LSBAI.length).setValues(all);
      done.push('LS_BAI: ' + nBai + ' bài');
    }

    // ---- LS_TONG ----
    const shT = ss.getSheetByName(SH.LSTONG);
    if (shT && shT.getLastRow() > 1 && (gsc || pbi.leads || pbi.gross || pbi.online || ah)) {
      const isNews = (u) => normUrl_(u).indexOf(cfg.news.toLowerCase()) > -1;
      const all = shT.getRange(2, 1, shT.getLastRow() - 1, H_LSTONG.length).getValues();
      all.forEach((r) => {
        if (r[0] !== p.type || r[1] !== p.code) return;
        const news = r[4] === 'Trang tin tức';
        const f = (u) => (news ? isNews(u) : true);
        if (gsc) {
          const ov = news ? cfg.ovNews : cfg.ovWeb;
          r[5] = ov !== '' ? ov : gsc.rows.reduce((t, x) => t + (f(x.url) ? x.clicks : 0), 0);
          r[13] = ov !== '' ? 'Nhập tay' : 'Cộng RAW_GSC';
        }
        [['leads', 6], ['gross', 7], ['online', 8]].forEach(([id, c]) => {
          if (pbi[id]) r[c] = news ? pbi[id].rows.reduce((t, x) => t + (isNews(x.url) ? x.val : 0), 0) : pbi[id].total;
        });
        if (ah) {
          const cnt = (n) => ah.rows.filter((x) => f(x.url) && x.pos > 0 && x.pos <= n).length;
          r[9] = cnt(3); r[10] = cnt(10); r[11] = cnt(100);
          r[12] = ah.rows.reduce((t, x) => t + (f(x.url) ? x.traffic : 0), 0);
          r[16] = cfg.ahDate;
        }
        r[14] = now;
      });
      shT.getRange(2, 1, all.length, H_LSTONG.length).setValues(all);
      done.push('LS_TONG');
    }

    // ---- LS_KW ----
    if (has('spin')) {
      const k = buildKwRows_(p, cfg, now);
      replacePeriod_(SH.LSKW, H_LSKW, p, k.rows);
      done.push('LS_KW: ' + k.rows.length + ' KW (Sai URL ' + k.wrongUrl + ', Ngoài Top 100 ' + k.notRank + ', Chưa check ' + k.notChecked + ')');
    }

    // ---- BAI_DANG: nếu đang hiện đúng kỳ này thì làm mới cột của kỳ ----
    refreshBaiDangFromLs_(p, cfg);

    // ---- File lưu trữ: chỉ thay tab vừa cập nhật ----
    const tabs = PARTS.filter((x) => has(x.id)).map((x) => x.tab);
    let arch = '';
    try { arch = archiveTabs_(p, tabs, now, 'Cập nhật lẻ: ' + tabs.join(', ')); } catch (e) { arch = 'LỖI lưu RAW: ' + (e.message || e); }

    try { buildTongHop_(); } catch (e) { done.push('LỖI TONG_HOP: ' + (e.message || e)); }
    if (has('gsc')) { const g = ss.getSheetByName(SH.GSC); g.getRange(GSC_DATE.from).clearContent(); g.getRange(GSC_DATE.to).clearContent(); }
    if (has('ahrefs')) { const c = ss.getSheetByName(SH.CONFIG); c.getRange(cfgRow_(c, K.AH_DATE), 2).clearContent(); }

    const secs = Math.round((Date.now() - t0) / 1000);
    appendRows_(SH.LOG, H_LOG, [[now, p.type, p.code, 'Cập nhật lẻ: ' + parts.join(', '), done.join(' · ') + ' · ' + arch + ' · ' + secs + ' giây']]);
    return '✅ Đã cập nhật lẻ ' + p.label + '\n• ' + done.join('\n• ') + '\n• ' + (arch.indexOf('LỖI') === 0 ? arch : 'Đã thay tab trong file RAW lưu trữ') +
      '\nCác phần khác của kỳ giữ nguyên. Thời gian: ' + secs + ' giây.';
  } finally {
    lock.releaseLock();
  }
}

// =====================================================================
//  ♻️ CHẠY LẠI KỲ TỪ BẢN LƯU RAW
// =====================================================================
let RAW_SRC = null;    // { tabs: {tên tab: values}, gsc: {from,to}, ahDate } — khi có, mọi hàm đọc RAW lấy từ đây
let PLAN_CACHE = null; // file plan đọc 1 lần cho cả lượt chạy lại
const RERUN_MAX_MS = 270000; // dừng nhận kỳ mới sau 4,5 phút (Apps Script giới hạn 6 phút / lần chạy)

/** Danh sách file lưu trữ RAW trong thư mục ARCHIVE_FOLDER, sắp Tuần trước Tháng, cũ → mới */
function listArchives_() {
  const ss = SpreadsheetApp.getActive();
  const it = archiveFolder_(ss).getFiles();
  const out = [], seen = {};
  while (it.hasNext()) {
    const f = it.next();
    const m = f.getName().match(/^RAW ((W)(\d{4}-\d{2}-\d{2})|(M)(\d{4}-\d{2})) — /);
    if (!m || seen[m[1]]) continue;
    if (f.getMimeType() !== MimeType.GOOGLE_SHEETS) continue;
    seen[m[1]] = 1;
    const p = m[2] ? period_('Tuần', m[3]) : period_('Tháng', m[5] + '-01');
    if (p.code !== m[1]) continue;
    out.push({ code: p.code, type: p.type, start: p.start, label: p.label, id: f.getId(), url: f.getUrl(), exists: periodExists_(p) });
  }
  return out.sort((a, b) => (a.type !== b.type ? (a.type === 'Tuần' ? -1 : 1) : (a.start < b.start ? -1 : 1)));
}

function moChayLai() {
  const ui = SpreadsheetApp.getUi();
  let list;
  try { list = listArchives_(); } catch (e) { ui.alert('❌ Không đọc được thư mục "' + ARCHIVE_FOLDER + '": ' + (e.message || e)); return; }
  if (!list.length) { ui.alert('Chưa có file RAW nào trong thư mục "' + ARCHIVE_FOLDER + '".'); return; }
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let lastType = '';
  const items = list.map((x) => {
    const head = x.type !== lastType ? '<div style="font-weight:bold;margin:10px 0 4px">' + (x.type === 'Tuần' ? 'THEO TUẦN' : 'THEO THÁNG') + '</div>' : '';
    lastType = x.type;
    return head + '<label style="display:block;padding:3px 0"><input type="checkbox" name="pc" value="' + esc(x.code) + '" checked> ' +
      esc(x.label) + (x.exists ? '' : ' <span style="color:#C62142">(chưa có trong LS_TONG)</span>') + '</label>';
  }).join('');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:13px;color:#2B1B08">' +
    '<div style="padding:10px 12px;border-radius:10px;background:#FFF3CC;margin-bottom:10px">Script đọc file RAW đã lưu của từng kỳ và chạy lại như 🔄 Cập nhật kỳ, ' +
    'theo thứ tự <b>cũ → mới</b>. Các tab RAW đang dán trong file này <b>không bị đụng tới</b>.<br>' +
    'Nên tick luôn kỳ mới nhất để BAI_DANG lấy danh sách bài mới nhất. Mỗi kỳ mất khoảng 20–60 giây; quá 4,5 phút script tự dừng và báo kỳ còn lại.</div>' +
    '<div style="margin-bottom:6px"><a href="#" id="all">Chọn hết</a> · <a href="#" id="none">Bỏ chọn hết</a></div>' +
    '<div style="max-height:250px;overflow:auto;border:1px solid #EAD6A0;border-radius:8px;padding:4px 10px">' + items + '</div>' +
    '<div style="margin-top:12px"><button id="go" style="background:#FFC700;border:1px solid #C98600;border-radius:999px;padding:8px 18px;font-weight:bold;cursor:pointer">Chạy lại</button> ' +
    '<button onclick="google.script.host.close()" style="background:#fff;border:1px solid #EAD6A0;border-radius:999px;padding:8px 14px;cursor:pointer">Đóng</button></div>' +
    '<pre id="out" style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px;margin-top:12px"></pre>' +
    '<script>' +
    'function setAll(v){[].slice.call(document.querySelectorAll("input[name=pc]")).forEach(function(x){x.checked=v;});}' +
    'document.getElementById("all").onclick=function(e){e.preventDefault();setAll(true);};' +
    'document.getElementById("none").onclick=function(e){e.preventDefault();setAll(false);};' +
    'document.getElementById("go").onclick=function(){' +
    ' var v=[].slice.call(document.querySelectorAll("input[name=pc]:checked")).map(function(x){return x.value;});' +
    ' var out=document.getElementById("out"); if(!v.length){out.textContent="Chưa chọn kỳ nào.";return;}' +
    ' this.disabled=true; out.textContent="Đang chạy lại "+v.length+" kỳ… (đừng đóng hộp thoại)";' +
    ' google.script.run.withSuccessHandler(function(m){out.textContent=m;document.getElementById("go").disabled=false;})' +
    '  .withFailureHandler(function(e){out.textContent="❌ "+(e&&e.message?e.message:e);document.getElementById("go").disabled=false;})' +
    '  .chayLaiTuLuu(v);};' +
    '</script></div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(560).setHeight(560), '♻️ Chạy lại kỳ từ bản lưu RAW');
}

/** Chạy lại các kỳ được chọn từ file RAW đã lưu. codes = ['W2026-11-22', 'M2026-11', …] */
function chayLaiTuLuu(codes) {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) throw new Error('Script đang chạy ở nơi khác, thử lại sau ít phút.');
  const t0 = Date.now();
  const done = [], failed = [], left = [];
  try {
    const want = {}; codes.forEach((c) => { want[c] = 1; });
    const list = listArchives_().filter((x) => want[x.code]); // đã sắp Tuần trước, cũ → mới
    PLAN_CACHE = readPlan_(readCfg_());
    const ahFromLs = readAhDatesFromLsTong_();
    list.forEach((x) => {
      if (Date.now() - t0 > RERUN_MAX_MS) { left.push(x.label); return; }
      try {
        RAW_SRC = loadArchive_(x, ahFromLs);
        const det = detectPeriod_();
        if (!det.ok) throw new Error(det.error);
        if (det.p.code !== x.code) throw new Error('file Power BI trong bản lưu là ' + det.p.label + ', khác tên file.');
        const chk = checkRaw_(det.p);
        if (chk.errors.length) throw new Error(chk.errors.join(' | '));
        doUpdate_(det.p, chk, Date.now(), { archiveUrl: x.url, noTongHop: true });
        done.push(x.label + (chk.skipGsc || chk.skipAh ? ' (bỏ qua ' + [chk.skipGsc ? 'GSC' : '', chk.skipAh ? 'Ahrefs' : ''].filter(String).join(' + ') + ')' : ''));
      } catch (e) {
        failed.push(x.label + ': ' + (e && e.message ? e.message : e));
      } finally {
        RAW_SRC = null;
      }
    });
    let thErr = '';
    try { buildTongHop_(); } catch (e) { thErr = String(e.message || e); }
    const now = Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm');
    const secs = Math.round((Date.now() - t0) / 1000);
    appendRows_(SH.LOG, H_LOG, [[now, '', '', '♻️ Chạy lại từ bản lưu RAW',
      'Xong ' + done.length + ' · Lỗi ' + failed.length + ' · Chưa chạy ' + left.length + ' · ' + secs + ' giây' + (failed.length ? ' · ' + failed.join(' || ') : '')]]);
    return (failed.length || left.length ? '⚠️' : '✅') + ' Chạy lại xong ' + done.length + '/' + list.length + ' kỳ (' + secs + ' giây)\n' +
      (done.length ? '\nĐÃ CHẠY LẠI:\n• ' + done.join('\n• ') + '\n' : '') +
      (failed.length ? '\nLỖI (kỳ này giữ nguyên số cũ):\n• ' + failed.join('\n• ') + '\n' : '') +
      (left.length ? '\nCHƯA CHẠY (hết giờ) — bấm Chạy lại lần nữa, chỉ tick các kỳ này:\n• ' + left.join('\n• ') + '\n' : '') +
      (thErr ? '\nLỖI TONG_HOP: ' + thErr : '\nTONG_HOP đã làm mới.');
  } finally {
    RAW_SRC = null; PLAN_CACHE = null;
    lock.releaseLock();
  }
}

/** Đọc file lưu trữ của 1 kỳ → { tabs, gsc, ahDate } */
function loadArchive_(x, ahFromLs) {
  const src = SpreadsheetApp.openById(x.id);
  const tabs = {};
  [SH.GSC, SH.LEADS, SH.GROSS, SH.ONLINE, SH.AHREFS, SH.SPIN].forEach((n) => {
    const sh = src.getSheetByName(n);
    tabs[n] = sh && sh.getLastRow() > 0 ? sh.getDataRange().getValues() : null;
  });
  // Ngày GSC: ô I1:I2 trong tab RAW_GSC đã lưu (luôn mới nhất, kể cả sau Cập nhật lẻ); không có thì đọc INFO
  let gsc = { from: '', to: '' };
  const g = tabs[SH.GSC];
  if (g && g.length >= 2) gsc = { from: ymdOf_((g[0] || [])[8]), to: ymdOf_((g[1] || [])[8]) };
  const info = {};
  const inf = src.getSheetByName('INFO');
  if (inf && inf.getLastRow() > 0) inf.getRange(1, 1, inf.getLastRow(), 2).getValues().forEach((r) => { info[String(r[0]).trim()] = r[1]; });
  if (!gsc.from && info['Khoảng ngày GSC']) {
    const m = String(info['Khoảng ngày GSC']).match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*→\s*(\d{1,2}\/\d{1,2}\/\d{4})/);
    if (m) gsc = { from: ymdOf_(m[1]), to: ymdOf_(m[2]) };
  }
  // Ngày Ahrefs: LS_TONG của kỳ (đúng cả sau Cập nhật lẻ) → INFO
  let ahDate = ahFromLs[x.code] || ymdOf_(info['Ngày export Ahrefs']) || '';
  const ahHasData = tabs[SH.AHREFS] && tabs[SH.AHREFS].some((r) => r.some((c) => String(c).trim() !== ''));
  if (ahHasData && !ahDate) ahDate = period_(x.type, x.start).end; // bản lưu cũ chưa ghi ngày export
  return { tabs: tabs, gsc: gsc, ahDate: ahDate };
}

/** Mã kỳ → Ngày export Ahrefs (dòng Toàn website của LS_TONG) */
function readAhDatesFromLsTong_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.LSTONG);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, H_LSTONG.length).getValues().forEach((r) => {
    if (r[4] === 'Toàn website' && r[16] !== '') out[r[1]] = ymdOf_(r[16]);
  });
  return out;
}

/** Lần đăng gần nhất (tới ngày `end`) của mỗi khóa bài, lấy từ BAI_DANG */
function latestEvents_(end) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.BAI);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, H_BAI.length).getValues().forEach((r) => {
    const d = ymdOf_(r[10]);
    if (!d || d > end) return;
    if (!out[r[1]] || out[r[1]].date < d) out[r[1]] = { key: r[1], type: String(r[4]), goal: String(r[7]), date: d };
  });
  return out;
}

/** BAI_DANG đang hiện kỳ p → làm mới cột Hạng / Δ / Top KW / Traffic / Leads / Gross / Đơn / Cảnh báo từ LS_BAI */
function refreshBaiDangFromLs_(p, cfg) {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName(SH.BAI), shB = ss.getSheetByName(SH.LSBAI);
  if (!sh || sh.getLastRow() < 2 || !shB || shB.getLastRow() < 2) return;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, H_BAI.length).getValues();
  if (rows[0][12] !== p.code) return;
  const ls = {};
  shB.getRange(2, 1, shB.getLastRow() - 1, H_LSBAI.length).getValues().forEach((r) => { if (r[0] === p.type && r[1] === p.code) ls[r[4]] = r; });
  const history = readRankHistory_(p.type, p.code);
  rows.forEach((r) => {
    const d = ymdOf_(r[10]);
    if (!d || d > p.end) return;
    const l = ls[r[1]];
    const a = l ? { clicks: num_(l[6]), leads: num_(l[8]), topPos: l[12] === '' ? null : num_(l[12]) } : {};
    const x = evalEvent_({ key: r[1], type: String(r[4]), goal: String(r[7]), date: d }, a, history, cfg, true);
    r[13] = x.before; r[14] = x.cur === null ? 'Chưa có dữ liệu' : x.cur; r[15] = x.delta;
    r[16] = l ? l[11] : ''; r[17] = l ? (l[6] === '' ? '' : num_(l[6])) : 0; r[18] = l ? num_(l[8]) : 0; r[19] = l ? num_(l[9]) : 0; r[20] = l ? num_(l[10]) : 0;
    r[21] = x.flags.join(', ');
  });
  sh.getRange(2, 1, rows.length, H_BAI.length).setValues(rows);
}

/** Chỉ thay các tab RAW được chọn trong file lưu trữ của kỳ (tạo file nếu chưa có), ghi thêm 1 dòng vào INFO */
function archiveTabs_(p, tabs, now, note) {
  const ss = SpreadsheetApp.getActive();
  const folder = archiveFolder_(ss);
  const name = 'RAW ' + p.code + ' — ' + p.label;
  const it = folder.getFilesByName(name);
  let dest;
  if (it.hasNext()) dest = SpreadsheetApp.open(it.next());
  else { dest = SpreadsheetApp.create(name); DriveApp.getFileById(dest.getId()).moveTo(folder); }
  const info = dest.getSheetByName('INFO') || dest.insertSheet('INFO', 0);
  tabs.forEach((n) => {
    const old = dest.getSheetByName(n);
    if (old) dest.deleteSheet(old);
    const src = ss.getSheetByName(n);
    if (src) src.copyTo(dest).setName(n);
  });
  dest.getSheets().forEach((sh) => { if (sh.getName() !== 'INFO' && sh.getName() !== SH.GSC && sh.getName().indexOf('RAW_') !== 0) dest.deleteSheet(sh); });
  info.getRange(info.getLastRow() + 1, 1, 1, 2).setValues([[now, note]]);
  return dest.getUrl();
}

/** Đến ngày lớn nhất trong LS_BAI (mọi loại kỳ), bỏ qua kỳ đang chạy */
function latestEnd_(code) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.LSBAI);
  if (!sh || sh.getLastRow() < 2) return '';
  let max = '';
  sh.getRange(2, 2, sh.getLastRow() - 1, 3).getValues().forEach((r) => {
    if (r[0] === code) return;
    const e = ymdOf_(r[2]);
    if (e > max) max = e;
  });
  return max;
}

// =====================================================================
//  TONG_HOP — bảng ngang theo kỳ
// =====================================================================
function lamMoiTongHop() {
  buildTongHop_();
  SpreadsheetApp.getActive().toast('Đã làm mới TONG_HOP', 'Báo cáo SEO', 5);
}

function buildTongHop_() {
  const ss = SpreadsheetApp.getActive();
  const read = (name, n) => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return [];
    return sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues();
  };
  const tong = read(SH.LSTONG, H_LSTONG.length);
  const bai = read(SH.LSBAI, H_LSBAI.length);
  const kw = read(SH.LSKW, H_LSKW.length);
  const ev = read(SH.BAI, H_BAI.length).map((r) => ({ key: r[1], type: String(r[4]), date: ymdOf_(r[10]) })).filter((e) => e.date);

  const sh = getOrCreate_(ss, SH.TH, COLOR.tabGuide);
  sh.clear(); sh.clearNotes();
  sh.getRange(1, 1).setValue('TỔNG HỢP THEO KỲ — tự làm mới sau mỗi lần Cập nhật kỳ (tối đa 12 kỳ gần nhất mỗi loại)')
    .setFontWeight('bold').setFontSize(13);
  let row = 3;

  ['Tuần', 'Tháng'].forEach((type) => {
    const per = {};
    tong.forEach((r) => { if (r[0] === type) per[r[1]] = { code: r[1], start: ymdOf_(r[2]), end: ymdOf_(r[3]) }; });
    const ps = Object.keys(per).map((k) => per[k]).sort((a, b) => (a.start < b.start ? -1 : 1)).slice(-12);
    if (!ps.length) return;

    const T = {}; // code → scope → row
    tong.forEach((r) => { if (r[0] === type) (T[r[1]] = T[r[1]] || {})[r[4]] = r; });
    const B = {}; // code → rows LS_BAI
    bai.forEach((r) => { if (r[0] === type) (B[r[1]] = B[r[1]] || []).push(r); });
    const W = {}; // code → rows LS_KW
    kw.forEach((r) => { if (r[0] === type) (W[r[1]] = W[r[1]] || []).push(r); });

    // kỳ nào bỏ qua GSC / Ahrefs (đọc từ dòng Toàn website của LS_TONG)
    const miss = (p, kind) => {
      const r = T[p.code] && T[p.code]['Toàn website'];
      if (!r) return false;
      return kind === 'gsc' ? r[13] === SRC_NO_GSC : (r[9] === '' && r[11] === '');
    };
    const metrics = []; // [nhóm, chỉ số, fn(p) → số, nguồn có thể thiếu]
    [['Toàn website', 'TỔNG WEBSITE'], ['Trang tin tức', 'TRANG TIN TỨC']].forEach(([scope, g]) => {
      [['Traffic', 5, 'gsc'], ['Leads', 6], ['Gross', 7], ['Đơn online', 8], ['KW Top 3 (Ahrefs)', 9, 'ah'], ['KW Top 10 (Ahrefs)', 10, 'ah'], ['KW Top 100 (Ahrefs)', 11, 'ah']]
        .forEach(([label, c, kind]) => metrics.push([g, label, (p) => {
          const r = T[p.code] && T[p.code][scope];
          return r && r[c] !== '' ? num_(r[c]) : '';
        }, kind || null]));
    });
    const inP = (p) => ev.filter((e) => e.date >= p.start && e.date <= p.end);
    const sumKeys = (p, c) => {
      const keys = {}; inP(p).forEach((e) => { keys[e.key] = 1; });
      return (B[p.code] || []).reduce((t, r) => t + (keys[r[4]] ? num_(r[c]) : 0), 0);
    };
    const G = 'BÀI ĐĂNG';
    metrics.push([G, 'Số bài đăng trong kỳ', (p) => inP(p).length]);
    metrics.push([G, '— New', (p) => inP(p).filter((e) => !/audit/i.test(e.type)).length]);
    metrics.push([G, '— Audit', (p) => inP(p).filter((e) => /audit/i.test(e.type)).length]);
    metrics.push([G, 'Traffic của bài đăng trong kỳ', (p) => (B[p.code] && !miss(p, 'gsc') ? sumKeys(p, 6) : ''), 'gsc']);
    metrics.push([G, 'Leads của bài đăng trong kỳ', (p) => (B[p.code] ? sumKeys(p, 8) : '')]);
    metrics.push([G, 'Gross của bài đăng trong kỳ', (p) => (B[p.code] ? sumKeys(p, 9) : '')]);
    metrics.push([G, 'Đơn của bài đăng trong kỳ', (p) => (B[p.code] ? sumKeys(p, 10) : '')]);
    const K2 = 'KW FOLLOW (Spin)';
    const kwCount = (p, f) => (W[p.code] ? W[p.code].filter(f).length : '');
    const rk = (r) => (typeof r[7] === 'number' ? r[7] : num_(r[7]) || 999);
    metrics.push([K2, 'Số KW follow', (p) => kwCount(p, () => true)]);
    metrics.push([K2, 'KW Top 3', (p) => kwCount(p, (r) => String(r[7]) !== '>100' && r[7] !== '' && rk(r) <= 3)]);
    metrics.push([K2, 'KW Top 10', (p) => kwCount(p, (r) => String(r[7]) !== '>100' && r[7] !== '' && rk(r) <= 10)]);
    metrics.push([K2, 'Sai URL', (p) => kwCount(p, (r) => r[11] === 'Sai URL')]);
    metrics.push([K2, 'Ngoài Top 100', (p) => kwCount(p, (r) => r[11] === 'Ngoài Top 100')]);
    metrics.push([K2, 'Chưa check trong kỳ', (p) => kwCount(p, (r) => r[11] === 'Chưa check trong kỳ')]);

    const labels = ps.map((p) => (type === 'Tháng' ? 'T' + p.start.slice(5, 7) + '/' + p.start.slice(0, 4)
      : p.start.slice(8, 10) + '/' + p.start.slice(5, 7) + '–' + p.end.slice(8, 10) + '/' + p.end.slice(5, 7)));
    const width = 2 + ps.length + 1;
    const out = [], colors = [];
    let lastG = '';
    const missCells = []; // [chỉ số dòng, chỉ số kỳ, loại]
    metrics.forEach(([g, label, fn, kind], mi) => {
      const vals = ps.map((p, pi) => {
        if (kind && miss(p, kind)) { missCells.push([mi, pi, kind]); return ''; }
        return fn(p);
      });
      const a = vals[vals.length - 1], b = vals.length > 1 ? vals[vals.length - 2] : '';
      const pct = (typeof a === 'number' && typeof b === 'number' && b !== 0) ? (a - b) / b : '';
      out.push([g === lastG ? '' : g, label].concat(vals, [pct]));
      colors.push(pct === '' ? '#2B1B08' : (pct > 0 ? '#1FAE6E' : pct < 0 ? '#E8415A' : '#2B1B08'));
      lastG = g;
    });

    sh.getRange(row, 1).setValue(type === 'Tuần' ? 'THEO TUẦN (CN → T7)' : 'THEO THÁNG')
      .setFontWeight('bold').setBackground(COLOR.soft);
    row++;
    const head = ['Nhóm', 'Chỉ số'].concat(labels, ['% so kỳ trước']);
    sh.getRange(row, 1, 1, width).setValues([head]).setFontWeight('bold').setBackground(COLOR.head)
      .setFontColor(COLOR.ink).setHorizontalAlignment('center');
    sh.getRange(row + 1, 1, out.length, width).setValues(out);
    sh.getRange(row + 1, 3, out.length, ps.length).setNumberFormat('#,##0');
    sh.getRange(row + 1, width, out.length, 1).setNumberFormat('+0.0%;-0.0%;0.0%')
      .setFontColors(colors.map((c) => [c])).setFontWeight('bold');
    sh.getRange(row + 1, 1, out.length, 1).setFontWeight('bold');
    // tô nền xen kẽ theo nhóm
    let shade = false, prev = null;
    out.forEach((r, i) => {
      if (r[0] !== '' && r[0] !== prev) { shade = !shade; prev = r[0]; }
      if (shade) sh.getRange(row + 1 + i, 1, 1, width).setBackground('#FFF8E9');
    });
    // ô thiếu nguồn: tô cam + ghi chú
    missCells.forEach(([mi, pi, kind]) => sh.getRange(row + 1 + mi, 3 + pi).setBackground(MISS_COLOR).setNote(MISS_NOTE[kind]));
    // tiêu đề kỳ có ô thiếu → tô cam theo
    const missP = {}; missCells.forEach(([, pi, kind]) => { (missP[pi] = missP[pi] || {})[kind] = 1; });
    Object.keys(missP).forEach((pi) => sh.getRange(row, 3 + Number(pi)).setBackground(MISS_COLOR)
      .setNote('Kỳ này còn thiếu: ' + Object.keys(missP[pi]).map((k) => (k === 'gsc' ? 'GSC' : 'Ahrefs')).join(' + ')));
    row += out.length + 3;
  });

  if (row === 3) sh.getRange(3, 1).setValue('Chưa có kỳ nào. Chạy menu 📊 Báo cáo SEO → 🔄 Cập nhật kỳ.');
  sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 260);
  sh.setFrozenColumns(2);
}

/** Hạng trước Audit, hạng hiện tại, Δ hạng và cảnh báo cho 1 lần đăng bài */
function evalEvent_(e, a, history, cfg, inRange) {
  const cur = inRange && a.topPos ? a.topPos : null;
  let before = '';
  if (/audit/i.test(e.type)) {
    const hs = (history[e.key] || []).filter((h) => h.end < e.date && h.rank !== '');
    if (hs.length) before = hs[hs.length - 1].rank;
  }
  let delta = '';
  if (before !== '' && inRange && cur !== null) delta = round1_(Number(before) - cur); // Ahrefs chưa ghi nhận ≠ rớt hạng
  const flags = [];
  if (inRange && /lead/i.test(e.goal) && (a.clicks || 0) >= cfg.tTraffic && (a.leads || 0) === 0) flags.push('Traffic cao, 0 lead');
  if (delta !== '' && delta <= -cfg.tRank) flags.push('Rớt hạng');
  if (delta !== '' && delta >= cfg.tRank) flags.push('Tăng hạng mạnh');
  return { cur: cur, before: before, delta: delta, flags: flags };
}

// =====================================================================
//  LƯU BẢN SAO RAW RA DRIVE
// =====================================================================
/**
 * Copy 5 tab RAW sang 1 file Google Sheet riêng, tên theo mã kỳ, trong thư mục ARCHIVE_FOLDER
 * (tạo cạnh file data). Chạy lại cùng kỳ → ghi đè vào đúng file đó. Trả về link file.
 */
function archiveRaw_(p, now) {
  const ss = SpreadsheetApp.getActive();
  const folder = archiveFolder_(ss);
  const name = 'RAW ' + p.code + ' — ' + p.label;
  const it = folder.getFilesByName(name);
  let dest;
  if (it.hasNext()) dest = SpreadsheetApp.open(it.next());
  else {
    dest = SpreadsheetApp.create(name);
    DriveApp.getFileById(dest.getId()).moveTo(folder);
  }
  // tab INFO đứng đầu, xóa các tab còn lại rồi copy RAW mới
  let info = dest.getSheetByName('INFO') || dest.insertSheet('INFO', 0);
  dest.getSheets().forEach((sh) => { if (sh.getName() !== 'INFO') dest.deleteSheet(sh); });
  info.clear();
  info.getRange(1, 1, 7, 2).setValues([
    ['Loại kỳ', p.type], ['Mã kỳ', p.code], ['Từ ngày', vn_(p.start)], ['Đến ngày', vn_(p.end)],
    ['Lưu lúc', now], ['File data', ss.getUrl()], ['Ghi chú', 'Bản sao các tab RAW dùng để chạy kỳ này. Không sửa.']
  ]);
  const gd = readGscDates_(), cfg = readCfg_();
  info.getRange(8, 1, 2, 2).setValues([['Khoảng ngày GSC', gd.from ? vn_(gd.from) + ' → ' + vn_(gd.to) : 'Không có (bỏ qua)'],
    ['Ngày export Ahrefs', cfg.ahDate ? vn_(cfg.ahDate) : 'Không có (bỏ qua)']]);
  info.getRange(1, 1, 9, 1).setFontWeight('bold');
  info.setColumnWidth(1, 120); info.setColumnWidth(2, 520);
  [SH.GSC, SH.LEADS, SH.GROSS, SH.ONLINE, SH.AHREFS, SH.SPIN].forEach((n) => {
    const src = ss.getSheetByName(n);
    if (src) src.copyTo(dest).setName(n);
  });
  return dest.getUrl();
}

function archiveFolder_(ss) {
  const file = DriveApp.getFileById(ss.getId());
  const parents = file.getParents();
  const parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  const it = parent.getFoldersByName(ARCHIVE_FOLDER);
  return it.hasNext() ? it.next() : parent.createFolder(ARCHIVE_FOLDER);
}

// =====================================================================
//  ĐỌC FILE PLAN
// =====================================================================
function readPlan_(cfg) {
  if (PLAN_CACHE) return PLAN_CACHE; // chạy lại nhiều kỳ: đọc file plan 1 lần
  let src;
  try { src = SpreadsheetApp.openById(cfg.planId); }
  catch (e) { throw new Error('Không mở được file plan (ID: ' + cfg.planId + '). Kiểm tra ID ở CONFIG và quyền truy cập của tài khoản đang chạy script.'); }
  const sh = src.getSheetByName(cfg.planTab);
  if (!sh) throw new Error('File plan không có tab "' + cfg.planTab + '".');
  const hr = cfg.planHead;
  const head = sh.getRange(hr, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(nh_);
  const need = {
    order: 'nhân sự order', pillar: 'pillar', goal: 'goal', nhom: 'nhóm', kw: 'keywords', type: 'type',
    pic: 'pic', url: 'url xuất bản', date: 'ngày xuất bản'
  };
  const idx = {}, miss = [];
  Object.keys(need).forEach((k) => { idx[k] = head.indexOf(need[k]); if (idx[k] < 0) miss.push(need[k]); });
  if (miss.length) throw new Error('Tab "' + cfg.planTab + '" dòng ' + hr + ' thiếu cột: ' + miss.join(', ') + '. Kiểm tra "Dòng tiêu đề tab plan" ở CONFIG.');
  const lastRow = sh.getLastRow();
  if (lastRow <= hr) return { events: [], missingDate: [] };
  const width = Math.max.apply(null, Object.keys(idx).map((k) => idx[k])) + 1;
  const v = sh.getRange(hr + 1, 1, lastRow - hr, width).getValues();
  // ô URL là chữ gắn link (vd "Link") → lấy link thật từ rich text
  const looksUrl = (x) => /^(https?:\/\/|www\.|fpt\.vn|\/)/i.test(x);
  let links = null;
  const needLink = v.some((r) => { const x = String(r[idx.url] || '').trim(); return x && !looksUrl(x); });
  if (needLink) {
    links = sh.getRange(hr + 1, idx.url + 1, lastRow - hr, 1).getRichTextValues().map((x) => {
      const rt = x[0];
      if (!rt) return '';
      const l = rt.getLinkUrl();
      if (l) return l;
      const run = rt.getRuns().find((u) => u.getLinkUrl());
      return run ? run.getLinkUrl() : '';
    });
  }
  const events = [], missingDate = [];
  for (let i = 0; i < v.length; i++) {
    const r = v[i];
    let url = String(r[idx.url] || '').trim();
    if (!url) continue;                                   // không có link → bỏ
    if (!looksUrl(url)) url = links && links[i] ? String(links[i]).trim() : url;
    if (url.charAt(0) === '/') url = 'https://fpt.vn' + url; // đường dẫn tương đối
    const date = ymdOf_(r[idx.date]);
    if (!date) { if (String(r[idx.date] || '').trim()) missingDate.push(hr + 1 + i); continue; } // ô ngày trống → chưa đăng, bỏ
    events.push({
      row: hr + 1 + i, url: url, key: keyOf_(url, cfg.news), date: date,
      name: String(r[idx.kw] || '').trim(), type: String(r[idx.type] || '').trim(),
      pillar: String(r[idx.pillar] || '').trim(), nhom: String(r[idx.nhom] || '').trim(),
      goal: String(r[idx.goal] || '').trim(), pic: String(r[idx.pic] || '').trim(), order: String(r[idx.order] || '').trim()
    });
  }
  return { events, missingDate };
}

// =====================================================================
//  ĐỌC TAB RAW
// =====================================================================
function rawValues_(name) {
  if (RAW_SRC) { // đang chạy lại từ bản lưu RAW
    const a = RAW_SRC.tabs[name];
    if (!a || !a.length || String(a[0][0]).indexOf('(Dán dữ liệu') === 0) return null;
    return a;
  }
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() === 0) return null;
  const v = sh.getDataRange().getValues();
  if (String(v[0][0]).indexOf('(Dán dữ liệu') === 0) return null;
  return v;
}

function parseGsc_() {
  const v = rawValues_(SH.GSC);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [] };
  let hr = -1, cU = -1, cC = -1, cI = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const u = row.findIndex((h) => /^(trang hàng đầu|trang|top pages|pages?|url|địa chỉ url)$/.test(h));
    const c = row.findIndex((h) => /^(lượt nhấp|số lượt nhấp|clicks)$/.test(h));
    if (u > -1 && c > -1) { hr = r; cU = u; cC = c; cI = row.findIndex((h) => /(hiển thị|impressions)/.test(h)); break; }
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Trang hàng đầu"/"Top pages" và "Lượt nhấp"/"Clicks". Có dán đúng sheet "Trang" không?', rows: [] };
  const rows = [];
  for (let r = hr + 1; r < v.length; r++) {
    const url = String(v[r][cU] || '').trim();
    if (!url) continue;
    rows.push({ url: url, clicks: num_(v[r][cC]), impr: cI > -1 ? num_(v[r][cI]) : 0 });
  }
  return { ok: true, rows: rows };
}

function parsePbi_(name) {
  const v = rawValues_(name);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [], total: 0 };
  // Đọc dòng bộ lọc (Order + ngày)
  let order = null, from = null, endIncl = null;
  for (let r = 0; r < Math.min(3, v.length); r++) {
    v[r].forEach((cell) => {
      const s = String(cell || '').normalize('NFC');
      const mo = s.match(/KPI\s*Tổng\s*Order\s*là\s*(\d+)/i);
      if (mo) order = Number(mo[1]);
      const md = s.match(/sau\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\s+và\s+trước\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
      if (md) { // Power BI ghi dạng tháng/ngày/năm
        from = iso_(Date.UTC(+md[3], +md[1] - 1, +md[2]));
        endIncl = iso_(Date.UTC(+md[6], +md[4] - 1, +md[5]) - 86400000);
      }
    });
  }
  let hr = -1, cU = -1, cT = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const u = row.indexOf('final url'), t = row.indexOf('tổng');
    if (u > -1 && t > -1) { hr = r; cU = u; cT = t; break; }
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Final Url" và "Tổng".', rows: [], total: 0 };
  const rows = []; let total = 0;
  for (let r = hr + 1; r < v.length; r++) {
    const url = String(v[r][cU] || '').trim();
    const val = num_(v[r][cT]);
    if (!url && !val) continue;
    if (/^(total|tổng)$/i.test(url)) continue; // dòng tổng (nếu có)
    total += val;
    if (url) rows.push({ url: url, val: val });
  }
  return { ok: true, rows: rows, total: total, order: order, from: from, endIncl: endIncl };
}

function parseAhrefs_() {
  const v = rawValues_(SH.AHREFS);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [] };
  let hr = -1, cK = -1, cP = -1, cU = -1, cT = -1, cV = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const k = row.indexOf('keyword');
    if (k < 0) continue;
    const notPrev = (h) => !/(previous|change|prev)/.test(h);
    cP = row.findIndex((h) => /position/.test(h) && notPrev(h));
    cU = row.findIndex((h) => /url/.test(h) && notPrev(h));
    cT = row.findIndex((h) => /traffic/.test(h) && notPrev(h) && !/value/.test(h));
    cV = row.findIndex((h) => /^volume/.test(h));
    hr = r; cK = k; break;
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Keyword".', rows: [] };
  if (cP < 0 || cU < 0) return { ok: false, error: 'thiếu cột Position hoặc URL trong file Ahrefs.', rows: [] };
  const rows = [];
  for (let r = hr + 1; r < v.length; r++) {
    const kw = String(v[r][cK] || '').trim();
    if (!kw) continue;
    rows.push({ kw: kw, pos: num_(v[r][cP]), url: String(v[r][cU] || '').trim(), traffic: cT > -1 ? num_(v[r][cT]) : 0, vol: cV > -1 ? num_(v[r][cV]) : 0 });
  }
  return { ok: true, rows: rows };
}

/** Spin editor: Từ khóa | Vị trí | Vị trí cũ | Ngày cập nhật | Liên kết hiển thị. Bỏ dòng nhóm (vd "Check KW"). */
function parseSpin_() {
  const v = rawValues_(SH.SPIN);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [], dates: [] };
  let hr = -1, cK = -1, cP = -1, cD = -1, cL = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const k = row.indexOf('từ khóa') > -1 ? row.indexOf('từ khóa') : row.indexOf('từ khoá');
    const pIdx = row.indexOf('vị trí');
    if (k > -1 && pIdx > -1) {
      hr = r; cK = k; cP = pIdx; cD = row.indexOf('ngày cập nhật'); cL = row.indexOf('liên kết hiển thị'); break;
    }
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Từ khóa" và "Vị trí"', rows: [], dates: [] };
  if (cD < 0) return { ok: false, error: 'thiếu cột "Ngày cập nhật"', rows: [], dates: [] };
  const rows = [], dset = {};
  for (let r = hr + 1; r < v.length; r++) {
    const kw = String(v[r][cK] || '').trim();
    const rawPos = String(v[r][cP] === null ? '' : v[r][cP]).trim();
    const date = ymdOf_(v[r][cD]);
    if (!kw || (!rawPos && !date)) continue; // dòng nhóm / dòng trống
    if (!date) continue;
    if (nh_(kw) === 'từ khóa') continue; // tiêu đề lặp lại khi dán nhiều lần
    const out = /^>|ngoài|không|n\/a/i.test(rawPos) || rawPos === '' || rawPos === '0';
    rows.push({ kw: kw, pos: out ? null : num_(rawPos), out: out, date: date, url: cL > -1 ? String(v[r][cL] || '').trim() : '' });
    dset[date] = 1;
  }
  return { ok: true, rows: rows, dates: Object.keys(dset).sort() };
}

/**
 * Khung ngày check Spin của 1 kỳ — mỗi ngày check chỉ thuộc đúng 1 kỳ:
 *  - Tuần (CN → T7): check từ T3 của tuần đó đến T2 tuần sau, lấy lần MUỘN nhất
 *  - Tháng: check đúng ngày cuối tháng; không có thì lần check GẦN nhất sau đó (tối đa SPIN_MONTH_MAX_DAYS ngày)
 */
function spinWindow_(p) {
  if (p.type === 'Tháng') return { from: p.end, to: addDays_(p.end, SPIN_MONTH_MAX_DAYS), mode: 'month' };
  return { from: addDays_(p.start, 2), to: addDays_(p.end, 2), mode: 'week' };
}

function spinWindowText_(w) {
  return vn_(w.from) + ' → ' + vn_(w.to) + (w.mode === 'week' ? ' (lấy lần muộn nhất)' : ' (lấy ngày cuối tháng hoặc lần gần nhất sau đó)');
}

function pickSpin_(rows, p) {
  const w = spinWindow_(p);
  const map = {}, used = {};
  rows.forEach((r) => {
    if (r.date < w.from || r.date > w.to) return;
    const k = nh_(r.kw), cur = map[k];
    if (!cur) { map[k] = r; return; }
    if (w.mode === 'week' ? r.date > cur.date : r.date < cur.date) map[k] = r;
  });
  Object.keys(map).forEach((k) => { used[map[k].date] = 1; });
  return { map: map, dates: Object.keys(used).sort(), window: w };
}

function addDays_(ymd, n) { return iso_(Date.parse(ymd + 'T00:00:00Z') + n * 86400000); }

function readKwList_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.KWL);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter((r) => String(r[0]).trim())
    .map((r) => ({ kw: String(r[0]).trim(), vol: r[1], target: String(r[2] || '').trim() }));
}

/** Lịch sử hạng theo khóa bài cho cùng loại kỳ, bỏ qua kỳ đang cập nhật. Sắp theo Đến ngày tăng dần. */
function readRankHistory_(type, code) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.LSBAI);
  const out = {};
  if (!sh || sh.getLastRow() < 2) return out;
  const v = sh.getRange(2, 1, sh.getLastRow() - 1, H_LSBAI.length).getValues();
  v.forEach((r) => {
    if (r[0] !== type || r[1] === code) return;
    const key = r[4];
    (out[key] = out[key] || []).push({ end: ymdOf_(r[3]), rank: r[12] });
  });
  Object.keys(out).forEach((k) => out[k].sort((a, b) => (a.end < b.end ? -1 : 1)));
  return out;
}

// =====================================================================
//  GHI DỮ LIỆU
// =====================================================================
/** Xóa các dòng cùng Loại kỳ + Mã kỳ rồi ghi dòng mới (ghi đè kỳ) */
function replacePeriod_(name, headers, p, newRows) {
  const sh = sheetWithHeader_(name, headers);
  const n = sh.getLastRow() - 1;
  let keep = [];
  if (n > 0) keep = sh.getRange(2, 1, n, headers.length).getValues().filter((r) => !(r[0] === p.type && r[1] === p.code));
  const tOrd = (t) => (t === 'Tuần' ? '0' : '1');
  const all = keep.concat(newRows)
    .map((r, i) => ({ r: r, k: tOrd(r[0]) + '|' + ymdOf_(r[2]), i: i }))
    .sort((a, b) => (a.k.slice(0, 1) !== b.k.slice(0, 1) ? (a.k < b.k ? -1 : 1) : (a.k > b.k ? -1 : a.k < b.k ? 1 : a.i - b.i)))
    .map((x) => x.r); // Tuần trước Tháng; trong mỗi loại kỳ mới nhất lên đầu
  if (n > 0) sh.getRange(2, 1, n, headers.length).clearContent();
  if (all.length) sh.getRange(2, 1, all.length, headers.length).setValues(all);
}

function writeAll_(name, headers, rows) {
  const sh = sheetWithHeader_(name, headers);
  const n = sh.getLastRow() - 1;
  if (n > 0) sh.getRange(2, 1, n, headers.length).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, headers.length).setValues(rows);
}

function appendRows_(name, headers, rows) {
  if (!rows.length) return;
  const sh = sheetWithHeader_(name, headers);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
}

function sheetWithHeader_(name, headers) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.setTabColor(COLOR.tabHist); }
  if (sh.getLastRow() === 0) { sh.getRange(1, 1, 1, headers.length).setValues([headers]); styleHeader_(sh, headers.length); }
  else if (sh.getLastColumn() < headers.length) { sh.getRange(1, 1, 1, headers.length).setValues([headers]); styleHeader_(sh, headers.length); }
  return sh;
}

// =====================================================================
//  CONFIG + KỲ
// =====================================================================
function readCfg_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  if (!sh) throw new Error('Chưa có tab CONFIG. Chạy menu ⚙️ Thiết lập file trước.');
  const m = readCfgMap_(sh);
  const type = String(m[K.TYPE] || 'Tuần').trim();
  const start = ymdOf_(m[K.START]);
  if (!start) throw new Error('CONFIG: "' + K.START + '" chưa đúng định dạng ngày.');
  const ov = (x) => (x === '' || x === null || x === undefined) ? '' : num_(x);
  return {
    type: type === 'Tháng' ? 'Tháng' : 'Tuần', start: start,
    planId: String(m[K.PLAN_ID] || '').trim(), planTab: String(m[K.PLAN_TAB] || 'PLAN CONTENT').trim(),
    planHead: Number(m[K.PLAN_HEAD]) || 8, status: String(m[K.STATUS] || 'Đã duyệt').trim(),
    tTraffic: num_(m[K.T_TRAFFIC]) || 500, tRank: num_(m[K.T_RANK]) || 5,
    news: String(m[K.NEWS] || '/tin-tuc/').trim().toLowerCase(),
    ovWeb: ov(m[K.OV_WEB]), ovNews: ov(m[K.OV_NEWS]),
    ahLag: num_(firstDef_(m[K.AH_LAG], m[K.SPIN_LAG], m[K.SPIN_LAG_OLD], 3)),
    ahDate: RAW_SRC ? RAW_SRC.ahDate : ymdOf_(m[K.AH_DATE])
  };
}

/** Tự nhận kỳ từ dòng bộ lọc ngày của 3 file Power BI. 3 file phải cùng khoảng ngày; khoảng ngày phải là tuần CN → T7 hoặc trọn 1 tháng. */
function detectPeriod_() {
  const got = [];
  for (const name of [SH.LEADS, SH.GROSS, SH.ONLINE]) {
    const r = parsePbi_(name);
    if (!r.ok) return { ok: false, error: name + ': ' + r.error };
    if (!r.from || !r.endIncl) return { ok: false, error: name + ': không đọc được dòng bộ lọc ngày ("Date vào hoặc sau … và trước …"). Dán nguyên file kể cả dòng "Bộ lọc được áp dụng".' };
    got.push({ name: name, from: r.from, to: r.endIncl });
  }
  const diff = got.filter((g) => g.from !== got[0].from || g.to !== got[0].to);
  if (diff.length) return { ok: false, error: '3 file Power BI không cùng khoảng ngày:\n' + got.map((g) => '• ' + g.name + ': ' + vn_(g.from) + ' → ' + vn_(g.to)).join('\n') };
  const from = got[0].from, to = got[0].to;
  const fd = new Date(from + 'T00:00:00Z'), td = new Date(to + 'T00:00:00Z');
  const days = Math.round((td - fd) / 86400000) + 1;
  if (days === 7 && fd.getUTCDay() === 0) return { ok: true, p: period_('Tuần', from) };
  const lastDay = iso_(Date.UTC(fd.getUTCFullYear(), fd.getUTCMonth() + 1, 0));
  if (from.slice(8) === '01' && to === lastDay) return { ok: true, p: period_('Tháng', from) };
  return { ok: false, error: 'Khoảng ngày trong file Power BI là ' + vn_(from) + ' → ' + vn_(to) + ' (' + days + ' ngày) — không phải 1 tuần CN → T7 hay trọn 1 tháng. Kiểm tra bộ lọc Date trên Power BI.' };
}

function setCfgPeriod_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  sh.getRange(cfgRow_(sh, K.TYPE), 2).setValue(p.type);
  const [y, m, d] = p.start.split('-').map(Number);
  sh.getRange(cfgRow_(sh, K.START), 2).setValue(new Date(y, m - 1, d));
  refreshPeriodCells_();
}

function readGscDates_() {
  if (RAW_SRC) return RAW_SRC.gsc;
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.GSC);
  if (!sh) return { from: '', to: '' };
  return { from: ymdOf_(sh.getRange(GSC_DATE.from).getValue()), to: ymdOf_(sh.getRange(GSC_DATE.to).getValue()) };
}

function clearRunDates_() {
  const ss = SpreadsheetApp.getActive();
  const g = ss.getSheetByName(SH.GSC);
  if (g) { g.getRange(GSC_DATE.from).clearContent(); g.getRange(GSC_DATE.to).clearContent(); }
  const c = ss.getSheetByName(SH.CONFIG);
  const r = cfgRow_(c, K.AH_DATE);
  if (r > 0) c.getRange(r, 2).clearContent();
}

function periodExists_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.LSTONG);
  if (!sh || sh.getLastRow() < 2) return false;
  return sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().some((r) => r[0] === p.type && r[1] === p.code);
}

function firstDef_() {
  for (let i = 0; i < arguments.length; i++) {
    const v = arguments[i];
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return '';
}

function readCfgMap_(sh) {
  const m = {};
  if (!sh || sh.getLastRow() < 1) return m;
  sh.getRange(1, 1, sh.getLastRow(), 2).getValues().forEach((r) => { const k = String(r[0]).trim(); if (k) m[k] = r[1]; });
  return m;
}

function cfgRow_(sh, label) {
  const v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() === label) return i + 1;
  return -1;
}

function refreshPeriodCells_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  const m = readCfgMap_(sh);
  const start = ymdOf_(m[K.START]);
  const rEnd = cfgRow_(sh, K.END), rCode = cfgRow_(sh, K.CODE);
  if (!start) { sh.getRange(rEnd, 2).setValue(''); sh.getRange(rCode, 2).setValue(''); return; }
  const p = period_(String(m[K.TYPE]).trim() === 'Tháng' ? 'Tháng' : 'Tuần', start);
  sh.getRange(rEnd, 2).setValue(vn_(p.end) + (p.adjusted ? '  (đã chỉnh ngày bắt đầu về ' + vn_(p.start) + ')' : ''));
  sh.getRange(rCode, 2).setValue(p.code);
}

/** Tuần: lùi về Chủ nhật, kết thúc Thứ 7. Tháng: 01 → ngày cuối tháng. Ngày dạng yyyy-MM-dd */
function period_(type, startYmd) {
  const [y, m, d] = startYmd.split('-').map(Number);
  let s, e;
  if (type === 'Tháng') {
    s = Date.UTC(y, m - 1, 1); e = Date.UTC(y, m, 0);
  } else {
    const t = new Date(Date.UTC(y, m - 1, d));
    s = t.getTime() - t.getUTCDay() * 86400000; e = s + 6 * 86400000;
  }
  const S = iso_(s), E = iso_(e);
  return {
    type: type, start: S, end: E, adjusted: S !== startYmd,
    code: type === 'Tháng' ? 'M' + S.slice(0, 7) : 'W' + S,
    label: (type === 'Tháng' ? 'Tháng ' + S.slice(5, 7) + '/' + S.slice(0, 4) : 'Tuần ' + vn_(S) + ' → ' + vn_(E))
  };
}

function lastSunday_() {
  const now = new Date();
  const ymd = Utilities.formatDate(now, tz_(), 'yyyy-MM-dd').split('-').map(Number);
  const t = new Date(Date.UTC(ymd[0], ymd[1] - 1, ymd[2]));
  const lastSun = t.getTime() - (t.getUTCDay() + 7) * 86400000;
  const s = iso_(lastSun).split('-').map(Number);
  return new Date(s[0], s[1] - 1, s[2]);
}

// =====================================================================
//  TIỆN ÍCH
// =====================================================================
function tz_() { return SpreadsheetApp.getActive().getSpreadsheetTimeZone() || 'Asia/Ho_Chi_Minh'; }
function iso_(ms) { return new Date(ms).toISOString().slice(0, 10); }
function pad_(n) { return ('0' + n).slice(-2); }
function vn_(ymd) { return ymd ? ymd.slice(8, 10) + '/' + ymd.slice(5, 7) + '/' + ymd.slice(0, 4) : ''; }
function round1_(x) { return Math.round(x * 10) / 10; }
function fmtN_(x) { return Number(x || 0).toLocaleString('vi-VN'); }

/** Chuẩn hóa tiêu đề cột: chữ thường, gộp khoảng trắng */
function nh_(h) { return String(h || '').normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Ngày → 'yyyy-MM-dd'. Nhận Date hoặc chuỗi dd/MM/yyyy, yyyy-MM-dd */
function ymdOf_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, tz_(), 'yyyy-MM-dd');
  const s = String(v || '').trim();
  let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if (m) return m[1] + '-' + pad_(m[2]) + '-' + pad_(m[3]);
  if (typeof v === 'number' && v > 30000 && v < 80000) return iso_(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000); // số ngày kiểu Sheets
  return '';
}

/** Số: nhận number hoặc chuỗi kiểu "3.510" / "1,75" / "-" */
function num_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  let s = String(v || '').replace(/\s/g, '');
  if (!s || s === '-') return 0;
  if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  else if (/^\d{1,3}(,\d{3})+$/.test(s)) s = s.replace(/,/g, '');
  else s = s.replace(',', '.');
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

/** URL chuẩn hóa: bỏ giao thức, www., tham số, #, dấu / cuối; chữ thường */
function normUrl_(u) {
  let s = String(u || '').trim().toLowerCase();
  if (!s) return '';
  s = s.replace(/^https?:\/\//, '').replace(/^www\./, '');
  s = s.split('#')[0].split('?')[0].replace(/\/+$/, '');
  return s;
}

/** Khóa bài: bài tin tức có đuôi -ID.html → "tin-tuc#ID" (gộp mọi slug cùng ID); còn lại = URL chuẩn hóa */
function keyOf_(u, newsDir) {
  const n = normUrl_(u);
  if (!n) return '';
  const dir = (newsDir || '/tin-tuc/').toLowerCase();
  if (n.indexOf(dir) > -1) {
    const m = n.match(/-(\d+)\.html?$/);
    if (m) return 'tin-tuc#' + m[1];
  }
  return n;
}

function getOrCreate_(ss, name, tabColor) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (tabColor) sh.setTabColor(tabColor);
  return sh;
}

function styleHeader_(sh, n) {
  sh.getRange(1, 1, 1, n).setFontWeight('bold').setBackground(COLOR.head).setFontColor(COLOR.ink)
    .setVerticalAlignment('middle').setWrap(true);
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 32);
}
