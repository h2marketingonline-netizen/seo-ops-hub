/**
 * ============================================================
 *  FILE DATA — BÁO CÁO CONTENT SEO FPT.VN
 *  Phiên bản 2.1 — 09/12/2026 (bản 2.0 viết lại toàn bộ, thay cho các bản 1.x)
 *
 *  Menu "📊 Báo cáo SEO":
 *   🔄 Cập nhật kỳ                  → tự nhận kỳ từ Power BI, đọc 6 tab RAW + file plan, ghi lịch sử, lưu bản sao RAW
 *   🧩 Cập nhật lẻ (chọn phần)      → chỉ ghi đè phần được tick (Spin / GSC / Leads / Gross / Đơn / Ahrefs) của 1 kỳ đã có
 *   ♻️ Chạy lại kỳ từ bản lưu RAW   → tick chọn kỳ, chạy lại bằng file RAW đã lưu trên Drive (không cần dán lại)
 *   🔁 Làm lại toàn bộ              → chạy lại MỌI kỳ có bản lưu RAW, cũ → mới; hết giờ thì bấm lại để chạy tiếp
 *   🔍 Kiểm tra RAW                 → báo tab RAW thiếu / sai kỳ / sai file
 *   📋 Dựng lại BAI_DANG            → đọc lại file plan, dựng BAI_DANG theo kỳ mới nhất (không cần RAW, vài giây)
 *   📈 Làm mới TONG_HOP             → dựng lại bảng ngang theo kỳ
 *   ⚙️ Thiết lập file               → tạo / chuẩn hóa tab, CONFIG, định dạng. Chạy lại an toàn: KHÔNG xóa dữ liệu
 *
 *  Mỗi kỳ: dán 3 file Power BI + GSC (nhập ngày I1:I2) + Ahrefs (nhập ngày export ở CONFIG) + Spin KW follow (RAW_SPIN)
 *          + Spin KW chính của bài đăng (RAW_SPIN_BAI) → 🔄 Cập nhật kỳ.
 *  Hạng từng bài: từ kỳ bắt đầu ≥ mốc ở CONFIG lấy từ Spin editor theo KW chính (cột Keywords của plan); kỳ trước mốc giữ Ahrefs.
 *  Chưa có GSC / hết lượt Ahrefs: xóa trắng tab RAW đó + để trống ô ngày → bỏ qua, bổ sung sau bằng 🧩 Cập nhật lẻ.
 *  Rule đầy đủ: docs/RULES.md trong repo seo-ops-hub.
 * ============================================================
 */

// =====================================================================
//  1. HẰNG SỐ
// =====================================================================
const VERSION = '2.1';

const SH = {
  CONFIG: 'CONFIG', KWL: 'KW_FOLLOW_LIST',
  GSC: 'RAW_GSC', LEADS: 'RAW_LEADS', GROSS: 'RAW_GROSS', ONLINE: 'RAW_ONLINE', AHREFS: 'RAW_AHREFS', SPIN: 'RAW_SPIN', SPINBAI: 'RAW_SPIN_BAI',
  TH: 'TONG_HOP', BAI: 'BAI_DANG', LSBAI: 'LS_BAI', LSKW: 'LS_KW', LSTONG: 'LS_TONG', LOG: 'LOG', HD: 'HUONG_DAN'
};
const RAW_TABS = [SH.GSC, SH.LEADS, SH.GROSS, SH.ONLINE, SH.AHREFS, SH.SPIN, SH.SPINBAI];
const ARCHIVE_FOLDER = 'RAW ARCHIVE - Báo cáo SEO';

const COLOR = {
  head: '#FFC700', ink: '#2B1B08', soft: '#FFF2CF', band: '#FFF8E9', muted: '#6B5636',
  up: '#1FAE6E', down: '#E8415A', alert: '#C62142', alertBg: '#FDE2E6', miss: '#FFD8A8',
  tabCfg: '#9C835A', tabRaw: '#BDBDBD', tabHist: '#1FAE6E', tabGuide: '#2E8FD9'
};

// Nhãn CONFIG (cột A)
const K = {
  TYPE: 'Loại kỳ', START: 'Ngày bắt đầu kỳ', END: 'Ngày kết thúc kỳ', CODE: 'Mã kỳ',
  PLAN_ID: 'ID file plan', PLAN_TAB: 'Tên tab plan', PLAN_HEAD: 'Dòng tiêu đề tab plan',
  T_TRAFFIC: 'Ngưỡng traffic cảnh báo "0 lead"', T_RANK: 'Ngưỡng đổi hạng (bậc)', NEWS: 'Thư mục tin tức',
  OV_WEB: 'Traffic toàn website (nhập tay, nếu có)', OV_NEWS: 'Traffic trang tin tức (nhập tay, nếu có)',
  AH_LAG: 'Ngày export Ahrefs được trễ tối đa (ngày)', AH_DATE: 'Ngày export Ahrefs',
  SPIN_BAI_FROM: 'Hạng bài lấy từ Spin từ kỳ bắt đầu ngày'
};
const DEFAULT_SPIN_BAI_FROM = '2026-11-29'; // kỳ bắt đầu trước ngày này giữ hạng bài từ Ahrefs
const DEFAULT_PLAN_ID = '1ufAfSmEtAm3p0hrgE9yoQEsQBBbAVpvI85-eWOun0W4';

// Cột cần đọc trong tab plan (tìm theo tên tiêu đề, không theo vị trí). url + date bắt buộc.
const PLAN_COLS = {
  url: 'url xuất bản', date: 'ngày xuất bản', kw: 'keywords', type: 'type', pillar: 'pillar',
  nhom: 'nhóm', goal: 'goal', pic: 'pic', giao: 'người giao'
};
const PLAN_REQUIRED = ['url', 'date'];

const GSC_DATE = { labelFrom: 'H1', from: 'I1', labelTo: 'H2', to: 'I2' }; // ô ngày trên RAW_GSC
const GSC_DATA_COLS = 6;          // dữ liệu GSC nằm ở cột A → F
const PBI_ORDER = { RAW_LEADS: 0, RAW_GROSS: 2, RAW_ONLINE: 3 };
const AHREFS_MIN_ROWS = 15000;    // fpt.vn ~20.9K KW — ít hơn thì cảnh báo
const SPIN_MONTH_MAX_DAYS = 7;    // kỳ tháng: lấy check ngày cuối tháng, không có thì lần gần nhất trong 7 ngày sau
const RAW_PLACEHOLDER = '(Dán dữ liệu vào đây — dán đè vào ô A1)';

const SCOPE_WEB = 'Toàn website', SCOPE_NEWS = 'Trang tin tức';
const SRC_NO_GSC = 'Chưa có GSC';
const NO_DATA = 'Chưa có dữ liệu';
const FLAGS = ['Traffic cao, 0 lead', 'Rớt hạng', 'Tăng hạng mạnh', 'Rớt khỏi top 100', 'Vào top 100', 'Sai URL'];
const RANK_SPIN = 'Spin editor', RANK_AHREFS = 'Ahrefs', RANK_NOT_CHECKED = 'Chưa check';
const MISS_NOTE = {
  gsc: 'Chưa có GSC kỳ này. Có dữ liệu: CONFIG đúng kỳ → dán RAW_GSC + nhập I1:I2 → 🧩 Cập nhật lẻ → GSC.',
  ah: 'Chưa có Ahrefs kỳ này. Có file: CONFIG đúng kỳ → dán RAW_AHREFS + nhập Ngày export Ahrefs → 🧩 Cập nhật lẻ → Ahrefs.'
};

const RUN_MAX_MS = 270000;        // chạy lại nhiều kỳ: dừng nhận kỳ mới sau 4,5 phút (Apps Script giới hạn 6 phút)
const REBUILD_KEY = 'LAM_LAI_TOAN_BO';

// Tiêu đề các tab script ghi — thêm cột mới thì chỉ thêm vào CUỐI mảng
const H_BAI = ['Mã đăng', 'Khóa bài', 'URL', 'Tên bài (Keywords)', 'Type', 'Pillar', 'Nhóm', 'Goal', 'PIC',
  'Người giao', 'Ngày xuất bản', 'Dòng plan', 'Kỳ tính', 'Hạng trước Audit', 'Hạng kỳ này', 'Δ hạng',
  'Top KW (Ahrefs)', 'Traffic kỳ', 'Leads kỳ', 'Gross kỳ', 'Đơn kỳ', 'Cảnh báo', 'Nguồn hạng', 'URL đang rank'];
const H_LSBAI = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Khóa bài', 'URL', 'Traffic', 'Impressions',
  'Leads', 'Gross', 'Đơn online', 'Top KW (Ahrefs)', 'Hạng', 'Ahrefs traffic', 'Số KW xếp hạng', 'Cập nhật lúc',
  'Hạng trước Audit', 'Δ hạng', 'Cảnh báo', 'Nguồn hạng', 'KW chính', 'Ngày check hạng', 'URL đang rank'];
const H_LSKW = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Từ khóa', 'Volume', 'URL mục tiêu', 'Hạng',
  'URL đang rank', 'Ngày check', 'Nguồn', 'Tình trạng URL', 'Cập nhật lúc'];
const H_LSTONG = ['Loại kỳ', 'Mã kỳ', 'Từ ngày', 'Đến ngày', 'Phạm vi', 'Traffic', 'Leads', 'Gross',
  'Đơn online', 'KW Top 3', 'KW Top 10', 'KW Top 100', 'Ahrefs traffic', 'Nguồn traffic', 'Cập nhật lúc',
  'File RAW gốc', 'Ngày export Ahrefs'];
const H_LOG = ['Thời gian', 'Loại kỳ', 'Mã kỳ', 'Hành động', 'Chi tiết'];
const H_KWL = ['Từ khóa', 'Volume', 'URL mục tiêu', 'Ghi chú'];

// Vị trí cột (0-based) — dùng tên để code dễ đọc
const B = idx_(H_BAI), LB = idx_(H_LSBAI), LK = idx_(H_LSKW), LT = idx_(H_LSTONG);
function idx_(h) { const o = {}; h.forEach((x, i) => { o[x] = i; }); return o; }

// Trạng thái chạy lại từ bản lưu RAW (đặt trong lúc chạy, null khi chạy bình thường)
let RAW_SRC = null;    // { tabs: {tên tab: values}, gsc: {from,to}, ahDate }
let PLAN_CACHE = null; // file plan đọc 1 lần cho cả lượt chạy lại

// =====================================================================
//  2. MENU + TRIGGER
// =====================================================================
function onOpen() {
  SpreadsheetApp.getUi().createMenu('📊 Báo cáo SEO')
    .addItem('🔄 Cập nhật kỳ', 'capNhatKy')
    .addItem('🧩 Cập nhật lẻ (chọn phần)', 'moCapNhatLe')
    .addSeparator()
    .addItem('♻️ Chạy lại kỳ từ bản lưu RAW', 'moChayLai')
    .addItem('🔁 Làm lại toàn bộ (mọi kỳ có bản lưu)', 'lamLaiToanBo')
    .addSeparator()
    .addItem('🔍 Kiểm tra RAW', 'kiemTraRaw')
    .addItem('📋 Dựng lại BAI_DANG', 'dungLaiBaiDang')
    .addItem('📈 Làm mới TONG_HOP', 'lamMoiTongHop')
    .addSeparator()
    .addItem('⚙️ Thiết lập file', 'thietLapFile')
    .addToUi();
}

/** Sửa Loại kỳ / Ngày bắt đầu trong CONFIG → tự tính Ngày kết thúc + Mã kỳ */
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() !== SH.CONFIG || e.range.getColumn() !== 2) return;
    const label = String(sh.getRange(e.range.getRow(), 1).getValue()).trim();
    if (label === K.TYPE || label === K.START) refreshPeriodCells_();
  } catch (err) { /* bỏ qua */ }
}

// =====================================================================
//  3. THIẾT LẬP FILE — chạy lại bao nhiêu lần cũng được, không xóa dữ liệu
// =====================================================================
function thietLapFile() {
  const ss = SpreadsheetApp.getActive();
  const ui = SpreadsheetApp.getUi();
  if (['Asia/Ho_Chi_Minh', 'Asia/Saigon'].indexOf(ss.getSpreadsheetTimeZone()) < 0) ss.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');

  // ---- CONFIG: dựng lại theo danh sách nhãn mới, giữ giá trị đang có ----
  const cfg = getOrCreate_(ss, SH.CONFIG, COLOR.tabCfg);
  const old = readCfgMap_(cfg);
  const keep = (k, d) => (old[k] === undefined || old[k] === '' ? d : old[k]);
  cfg.clear(); cfg.clearNotes(); cfg.getDataRange().clearDataValidations();
  const rows = [
    [K.TYPE, keep(K.TYPE, 'Tuần'), 'Tự điền theo bộ lọc ngày của file Power BI khi bấm Cập nhật kỳ. Cập nhật lẻ dùng kỳ ở đây'],
    [K.START, keep(K.START, lastSunday_()), 'Tuần = CN → T7, Tháng = 01 → cuối tháng'],
    [K.END, '', 'Tự tính'],
    [K.CODE, '', 'Tự tính. W = tuần, M = tháng'],
    [K.PLAN_ID, keep(K.PLAN_ID, DEFAULT_PLAN_ID), 'Đoạn giữa /d/ và /edit trong link file plan'],
    [K.PLAN_TAB, keep(K.PLAN_TAB, 'PLAN CONTENT'), 'Lấy bài khi cột "URL xuất bản" có link VÀ cột "Ngày xuất bản" có ngày'],
    [K.PLAN_HEAD, keep(K.PLAN_HEAD, 8), 'Dòng chứa tiêu đề cột trong tab plan'],
    [K.T_TRAFFIC, keep(K.T_TRAFFIC, 500), 'Cờ "Traffic cao, 0 lead": bài Goal có chữ Lead, traffic kỳ ≥ số này, leads = 0'],
    [K.T_RANK, keep(K.T_RANK, 5), 'Cờ Rớt hạng / Tăng hạng mạnh: bài Audit đổi hạng từ số bậc này trở lên so với trước Audit'],
    [K.NEWS, keep(K.NEWS, '/tin-tuc/'), 'URL chứa chuỗi này = trang tin tức'],
    [K.OV_WEB, keep(K.OV_WEB, ''), 'Để trống = cộng từ RAW_GSC. Chỉ nhập khi muốn ghi đè bằng số khác'],
    [K.OV_NEWS, keep(K.OV_NEWS, ''), 'Để trống = cộng các URL tin tức trong RAW_GSC'],
    [K.AH_LAG, keep(K.AH_LAG, 3), 'Ngày export Ahrefs phải nằm trong kỳ hoặc trễ tối đa số ngày này sau kỳ'],
    [K.AH_DATE, '', 'Ngày export file đang dán ở RAW_AHREFS. Chạy xong tự xóa. Không export được: để trống ô này + xóa trắng RAW_AHREFS = bỏ qua'],
    [K.SPIN_BAI_FROM, keep(K.SPIN_BAI_FROM, DEFAULT_SPIN_BAI_FROM), 'Kỳ bắt đầu từ ngày này: hạng từng bài lấy từ RAW_SPIN_BAI (KW chính = cột Keywords của plan). Kỳ trước đó giữ hạng Ahrefs']
  ];
  cfg.getRange(1, 1, 1, 3).setValues([['Cài đặt', 'Giá trị', 'Ghi chú']]);
  cfg.getRange(2, 1, rows.length, 3).setValues(rows);
  styleHeader_(cfg, 3);
  cfg.setColumnWidth(1, 290); cfg.setColumnWidth(2, 360); cfg.setColumnWidth(3, 600);
  cfg.getRange(2, 1, rows.length, 1).setFontWeight('bold');
  cfg.getRange(2, 3, rows.length, 1).setFontColor(COLOR.muted).setWrap(true);
  const dateRule = SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false).build();
  const rType = cfgRow_(cfg, K.TYPE), rStart = cfgRow_(cfg, K.START), rAh = cfgRow_(cfg, K.AH_DATE);
  cfg.getRange(rType, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Tuần', 'Tháng'], true).setAllowInvalid(false).build());
  cfg.getRange(rStart, 2).setNumberFormat('dd/MM/yyyy').setDataValidation(dateRule);
  [rType, rStart].forEach((r) => cfg.getRange(r, 2).setBackground(COLOR.soft));
  [cfgRow_(cfg, K.END), cfgRow_(cfg, K.CODE)].forEach((r) => cfg.getRange(r, 2).setFontColor(COLOR.tabCfg).setFontStyle('italic'));
  cfg.getRange(rAh, 2).setNumberFormat('dd/MM/yyyy').setBackground(COLOR.alertBg).setDataValidation(dateRule);
  cfg.getRange(rAh, 1).setFontColor(COLOR.alert);
  cfg.getRange(cfgRow_(cfg, K.SPIN_BAI_FROM), 2).setNumberFormat('dd/MM/yyyy').setDataValidation(dateRule);
  refreshPeriodCells_();

  // ---- KW_FOLLOW_LIST ----
  const kwl = getOrCreate_(ss, SH.KWL, COLOR.tabCfg);
  if (kwl.getLastRow() === 0) kwl.getRange(1, 1, 1, H_KWL.length).setValues([H_KWL]);
  styleHeader_(kwl, H_KWL.length);
  kwl.setColumnWidth(1, 300); kwl.setColumnWidth(2, 80); kwl.setColumnWidth(3, 520); kwl.setColumnWidth(4, 220);

  // ---- 6 tab RAW ----
  const notes = {};
  notes[SH.GSC] = 'Search Analytics for Sheets: Group by = Page, đúng khoảng ngày của kỳ. Xuất vào ô A1 (cột A → F).';
  notes[SH.LEADS] = 'Power BI — KPI Tổng Order = 0 (Leads). Dán đè nguyên file vào ô A1, kể cả dòng "Bộ lọc được áp dụng".';
  notes[SH.GROSS] = 'Power BI — KPI Tổng Order = 2 (Gross). Dán đè nguyên file vào ô A1.';
  notes[SH.ONLINE] = 'Power BI — KPI Tổng Order = 3 (Đơn online). Dán đè nguyên file vào ô A1.';
  notes[SH.AHREFS] = 'Ahrefs → Site Explorer fpt.vn → Organic keywords → Export toàn bộ. Dán đè vào ô A1.';
  notes[SH.SPIN] = 'Spin editor — bộ KW FOLLOW (Từ khóa | Vị trí | Vị trí cũ | Ngày cập nhật | Liên kết hiển thị). Dán được nhiều lần check nối tiếp.';
  notes[SH.SPINBAI] = 'Spin editor — KW CHÍNH của bài đăng (= cột Keywords trong file plan). Cùng định dạng RAW_SPIN. Dán được nhiều lần check nối tiếp.';
  RAW_TABS.forEach((name) => {
    const sh = getOrCreate_(ss, name, COLOR.tabRaw);
    if (sh.getLastRow() === 0) sh.getRange('A1').setValue(RAW_PLACEHOLDER).setFontColor(COLOR.tabCfg).setFontStyle('italic');
    sh.getRange('A1').setNote(notes[name]);
  });
  const g = ss.getSheetByName(SH.GSC);
  g.getRange(GSC_DATE.labelFrom).setValue('Từ ngày (GSC) →').setFontWeight('bold').setFontColor(COLOR.alert)
    .setNote('Nhập đúng khoảng ngày đã chọn trong Search Analytics for Sheets. Chạy xong tự xóa. Chưa có GSC: xóa trắng cột A → F + để trống I1:I2 = bỏ qua GSC.');
  g.getRange(GSC_DATE.labelTo).setValue('Đến ngày (GSC) →').setFontWeight('bold').setFontColor(COLOR.alert);
  [GSC_DATE.from, GSC_DATE.to].forEach((a) => g.getRange(a).setNumberFormat('dd/MM/yyyy').setBackground(COLOR.alertBg).setDataValidation(dateRule));
  g.setColumnWidth(8, 130); g.setColumnWidth(9, 110);

  // ---- Tab script ghi: chỉ chỉnh dòng tiêu đề, KHÔNG xóa dữ liệu ----
  [[SH.BAI, H_BAI], [SH.LSBAI, H_LSBAI], [SH.LSKW, H_LSKW], [SH.LSTONG, H_LSTONG], [SH.LOG, H_LOG]].forEach(([name, headers]) => {
    const sh = sheetWithHeader_(name, headers);
    sh.setTabColor(COLOR.tabHist);
    sh.getProtections(SpreadsheetApp.ProtectionType.SHEET).forEach((p) => p.remove());
    sh.protect().setDescription('Tab do script ghi — không sửa tay').setWarningOnly(true);
  });
  ss.getSheetByName(SH.BAI).setColumnWidth(3, 320);
  ss.getSheetByName(SH.BAI).setColumnWidth(4, 260);
  ss.getSheetByName(SH.LOG).setColumnWidth(5, 700);

  buildGuide_(ss);
  try { buildTongHop_(); } catch (e) { getOrCreate_(ss, SH.TH, COLOR.tabGuide); }

  const order = [SH.HD, SH.TH, SH.CONFIG, SH.KWL].concat(RAW_TABS, [SH.BAI, SH.LSBAI, SH.LSKW, SH.LSTONG, SH.LOG]);
  order.forEach((name, i) => { const sh = ss.getSheetByName(name); if (sh) { ss.setActiveSheet(sh); ss.moveActiveSheet(i + 1); } });
  ss.setActiveSheet(ss.getSheetByName(SH.CONFIG));

  ui.alert('✅ Thiết lập xong (bản ' + VERSION + ')',
    'Đã chuẩn hóa ' + order.length + ' tab. Dữ liệu các tab BAI_DANG, LS_*, LOG, KW_FOLLOW_LIST giữ nguyên.\n\n' +
    'Mỗi kỳ: dán 6 file vào 6 tab RAW + nhập ngày GSC (RAW_GSC I1:I2) + Ngày export Ahrefs (CONFIG) → 📊 Báo cáo SEO → 🔄 Cập nhật kỳ.',
    ui.ButtonSet.OK);
}

function buildGuide_(ss) {
  const sh = getOrCreate_(ss, SH.HD, COLOR.tabGuide);
  sh.clear();
  const lines = [
    ['HƯỚNG DẪN — BÁO CÁO CONTENT SEO FPT.VN (bản ' + VERSION + ')'],
    [''],
    ['MỖI KỲ (tuần CN → T7 hoặc tháng)'],
    ['1. Dán 3 file Power BI vào RAW_LEADS (Order 0), RAW_GROSS (Order 2), RAW_ONLINE (Order 3) — giữ nguyên dòng "Bộ lọc được áp dụng". Script tự nhận kỳ từ dòng này.'],
    ['2. GSC: Search Analytics for Sheets, Group by = Page → xuất vào RAW_GSC ô A1. Nhập Từ ngày / Đến ngày vào RAW_GSC ô I1, I2.'],
    ['3. Ahrefs: Organic keywords → Export toàn bộ → dán đè RAW_AHREFS. Nhập Ngày export Ahrefs ở CONFIG.'],
    ['4. Spin editor: dán kết quả check KW follow vào RAW_SPIN; check KW chính của bài đăng (cột Keywords trong plan) vào RAW_SPIN_BAI.'],
    ['5. Menu 📊 Báo cáo SEO → 🔄 Cập nhật kỳ. File nào lệch kỳ là CHẶN, không ghi gì. Chạy xong 2 ô ngày GSC / Ahrefs tự xóa.'],
    [''],
    ['CHƯA CÓ GSC / HẾT LƯỢT EXPORT AHREFS'],
    ['• Xóa trắng tab RAW đó (RAW_GSC chỉ cột A → F) + để trống ô ngày → script bỏ qua nguồn đó, ô tương ứng ở TONG_HOP tô CAM.'],
    ['• Có dữ liệu sau: CONFIG đúng kỳ (Loại kỳ + Ngày bắt đầu) → dán file + nhập ngày → 🧩 Cập nhật lẻ → tick GSC / Ahrefs. Ô cam tự hết.'],
    ['• Tab RAW còn dữ liệu kỳ trước mà ô ngày trống → CHẶN (tránh dùng nhầm số cũ).'],
    [''],
    ['RULE CHÍNH'],
    ['• Bài đăng: tab PLAN CONTENT của file plan — cột "URL xuất bản" có link VÀ cột "Ngày xuất bản" có ngày. Không xét Trạng thái.'],
    ['• Bài /tin-tuc/ khớp số liệu theo ID bài (số cuối URL) — mọi slug cùng ID là 1 bài. URL dạng /duong-dan tự thêm fpt.vn.'],
    ['• Spin: Tuần lấy lần check muộn nhất từ T3 → T2 tuần sau. Tháng: check ngày cuối tháng → không có thì lần gần nhất sau đó (≤ 7 ngày) → vẫn không có thì lần muộn nhất trong tháng. RAW_SPIN tháng không có thì lấy từ các lần check của kỳ tuần (LS_KW).'],
    ['• Hạng từng bài: Spin editor theo KW chính (RAW_SPIN_BAI), cùng khung ngày như KW follow; không có → "' + RANK_NOT_CHECKED + '". Kỳ trước mốc ở CONFIG giữ hạng Ahrefs.'],
    ['• Ranking website, tin tức (KW Top 3/10/100): Ahrefs. KW follow: Spin editor (RAW_SPIN).'],
    ['• Cảnh báo bài Audit: Rớt hạng / Tăng hạng mạnh (lệch ≥ ngưỡng), Rớt khỏi top 100, Vào top 100. Mọi bài: Sai URL (KW chính đang rank URL khác), Traffic cao 0 lead.'],
    [''],
    ['MENU KHÁC'],
    ['• 🧩 Cập nhật lẻ: sửa 1 hoặc vài phần của 1 kỳ đã có, kỳ lấy theo CONFIG. Phần khác giữ nguyên.'],
    ['• ♻️ Chạy lại kỳ từ bản lưu RAW: tick chọn kỳ, script dùng file RAW đã lưu trong thư mục "' + ARCHIVE_FOLDER + '". Không đụng tab RAW đang dán.'],
    ['• 🔁 Làm lại toàn bộ: tính lại mọi kỳ có bản lưu, cũ → mới. Quá 4,5 phút tự dừng — bấm lại menu để chạy tiếp từ kỳ đang dở.'],
    ['• Các tab màu xanh lá (BAI_DANG, LS_*, LOG) do script ghi — không sửa tay. ⚙️ Thiết lập file không xóa dữ liệu các tab này.']
  ];
  sh.getRange(1, 1, lines.length, 1).setValues(lines);
  sh.setColumnWidth(1, 1000);
  sh.getRange(1, 1).setFontSize(14).setFontWeight('bold').setBackground(COLOR.head).setFontColor(COLOR.ink);
  lines.forEach((l, i) => { if (i > 0 && l[0] && !/^[\d•\s]/.test(l[0])) sh.getRange(i + 1, 1).setFontWeight('bold').setBackground(COLOR.soft); }); // dòng tiêu đề mục
}

// =====================================================================
//  4. KIỂM TRA RAW
// =====================================================================
function kiemTraRaw() {
  const ui = SpreadsheetApp.getUi();
  const det = detectPeriod_();
  if (!det.ok) { ui.alert('❌ Chưa nhận được kỳ', det.error, ui.ButtonSet.OK); return; }
  const chk = checkRaw_(det.p);
  ui.alert(chk.errors.length ? '❌ RAW chưa sẵn sàng' : (chk.warns.length ? '⚠️ RAW có điểm cần xem' : '✅ RAW sẵn sàng'),
    'Kỳ: ' + det.p.label + '\n\n' + (buildCheckMsg_(chk) || 'Các tab RAW đều hợp lệ.'), ui.ButtonSet.OK);
}

/** Kiểm tra đủ 6 phần cho Cập nhật kỳ. Trả về errors / warns / info + src (dữ liệu đã đọc; null = bỏ qua) */
function checkRaw_(p) {
  const cfg = readCfg_();
  const out = { errors: [], warns: [], info: [], src: {} };
  ['leads', 'gross', 'online', 'gsc', 'ahrefs', 'spin', 'spinbai'].forEach((id) => {
    const r = checkPart_(id, p, cfg, true);
    out.errors = out.errors.concat(r.errors); out.warns = out.warns.concat(r.warns); out.info = out.info.concat(r.info);
    out.src[id] = r.data;
  });
  out.skipGsc = !out.src.gsc; out.skipAh = !out.src.ahrefs;
  return out;
}

/**
 * Kiểm tra + đọc 1 phần RAW.
 * allowSkip = true (Cập nhật kỳ): GSC / Ahrefs được bỏ qua khi tab trống VÀ ô ngày trống; Spin lỗi chỉ cảnh báo.
 * allowSkip = false (Cập nhật lẻ): phần đã tick thì phải có dữ liệu hợp lệ.
 */
function checkPart_(id, p, cfg, allowSkip) {
  const r = { errors: [], warns: [], info: [], data: null };
  if (id === 'leads' || id === 'gross' || id === 'online') {
    const name = { leads: SH.LEADS, gross: SH.GROSS, online: SH.ONLINE }[id];
    const x = parsePbi_(name);
    if (!x.ok) { r.errors.push(name + ': ' + x.error); return r; }
    if (x.order !== null && x.order !== PBI_ORDER[name]) r.errors.push(name + ': file đang là "KPI Tổng Order = ' + x.order + '", tab này cần Order = ' + PBI_ORDER[name] + '. Dán nhầm file?');
    if (!x.from || !x.endIncl) r.errors.push(name + ': không đọc được dòng bộ lọc ngày — dán nguyên file kể cả dòng "Bộ lọc được áp dụng".');
    else if (x.from !== p.start || x.endIncl !== p.end) r.errors.push(name + ': file là ' + vn_(x.from) + ' → ' + vn_(x.endIncl) + ', khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
    if (!r.errors.length) { r.data = x; r.info.push(name + ': ' + x.rows.length + ' dòng, tổng ' + fmtN_(x.total)); }
    return r;
  }
  if (id === 'gsc') {
    const gd = readGscDates_(), empty = rawEmpty_(SH.GSC);
    if (empty && !gd.from && !gd.to && allowSkip) {
      r.warns.push('RAW_GSC trống → BỎ QUA GSC kỳ này (traffic để trống, ô ở TONG_HOP tô cam). Có dữ liệu thì 🧩 Cập nhật lẻ → GSC.');
      r.info.push('RAW_GSC: bỏ qua'); return r;
    }
    if (empty) { r.errors.push('RAW_GSC: chưa có dữ liệu' + (gd.from || gd.to ? ' nhưng đã nhập ngày ở I1:I2. Muốn bỏ qua GSC thì xóa luôn 2 ô ngày.' : '.')); return r; }
    if (!gd.from || !gd.to) r.errors.push('RAW_GSC: chưa nhập Từ ngày / Đến ngày ở ô I1, I2.' + (allowSkip ? ' Nếu kỳ này chưa có GSC: xóa trắng cột A → F để bỏ qua.' : ''));
    else if (gd.from !== p.start || gd.to !== p.end) r.errors.push('RAW_GSC: ngày ở I1:I2 là ' + vn_(gd.from) + ' → ' + vn_(gd.to) + ', khác kỳ ' + vn_(p.start) + ' → ' + vn_(p.end) + '.');
    const x = parseGsc_();
    if (!x.ok) r.errors.push('RAW_GSC: ' + x.error);
    if (!r.errors.length) { r.data = x; r.info.push('RAW_GSC: ' + x.rows.length + ' URL'); }
    return r;
  }
  if (id === 'ahrefs') {
    const empty = rawEmpty_(SH.AHREFS);
    if (empty && !cfg.ahDate && allowSkip) {
      r.warns.push('RAW_AHREFS trống → BỎ QUA Ahrefs kỳ này (hạng bài = "' + NO_DATA + '", KW Top để trống, ô ở TONG_HOP tô cam). Có file thì 🧩 Cập nhật lẻ → Ahrefs.');
      r.info.push('RAW_AHREFS: bỏ qua'); return r;
    }
    if (empty) { r.errors.push('RAW_AHREFS: chưa có dữ liệu' + (cfg.ahDate ? ' nhưng đã nhập "' + K.AH_DATE + '". Muốn bỏ qua Ahrefs thì xóa luôn ô ngày.' : '.')); return r; }
    const ahMax = addDays_(p.end, cfg.ahLag);
    if (!cfg.ahDate) r.errors.push('CONFIG: chưa nhập "' + K.AH_DATE + '".' + (allowSkip ? ' Nếu kỳ này không export được Ahrefs: xóa trắng RAW_AHREFS để bỏ qua.' : ''));
    else if (cfg.ahDate < p.start || cfg.ahDate > ahMax) r.errors.push('CONFIG: Ngày export Ahrefs ' + vn_(cfg.ahDate) + ' nằm ngoài ' + vn_(p.start) + ' → ' + vn_(ahMax) + ' (kỳ + ' + cfg.ahLag + ' ngày). File Ahrefs có phải của kỳ khác?');
    const x = parseAhrefs_();
    if (!x.ok) r.errors.push('RAW_AHREFS: ' + x.error);
    if (!r.errors.length) {
      r.data = x; r.info.push('RAW_AHREFS: ' + x.rows.length + ' từ khóa');
      if (x.rows.length < AHREFS_MIN_ROWS) r.warns.push('RAW_AHREFS chỉ có ' + x.rows.length + ' từ khóa (fpt.vn khoảng 20.9K) — kiểm tra file export có đủ dòng không.');
    }
    return r;
  }
  if (id === 'spinbai') {
    if (!usesSpinRank_(p, cfg)) { r.info.push('RAW_SPIN_BAI: không dùng (kỳ trước ' + vn_(cfg.spinBaiFrom) + ', hạng bài lấy Ahrefs)'); return r; }
    const x = parseSpin_(SH.SPINBAI);
    if (!x.ok) {
      (allowSkip ? r.warns : r.errors).push('RAW_SPIN_BAI: ' + x.error + (allowSkip ? ' — hạng bài đăng sẽ ghi "' + RANK_NOT_CHECKED + '"' + (p.type === 'Tháng' ? ' (trừ KW đã có check ở kỳ tuần)' : '') + '. Có dữ liệu thì 🧩 Cập nhật lẻ → Spin bài đăng.' : ''));
      r.data = x; return r;
    }
    const pick = pickSpin_(x.rows, p);
    r.data = x;
    r.info.push('RAW_SPIN_BAI: ' + x.rows.length + ' dòng · khung của kỳ: ' + spinWindowText_(pick.window) + (pick.dates.length ? ' → dùng ' + pick.dates.map(vn_).join(', ') : ''));
    if (!pick.dates.length) r.warns.push('RAW_SPIN_BAI không có lần check nào trong khung ' + spinWindowText_(pick.window) + ' — hạng bài đăng ghi "' + RANK_NOT_CHECKED + '".');
    return r;
  }
  if (id === 'spin') {
    const x = parseSpin_(SH.SPIN);
    if (!x.ok) { (allowSkip ? r.warns : r.errors).push('RAW_SPIN: ' + x.error + (allowSkip ? (p.type === 'Tháng' ? ' — KW follow lấy từ các lần check ở kỳ tuần (LS_KW).' : ' — KW follow sẽ ghi "Chưa check trong kỳ".') : '')); r.data = x; return r; }
    const pick = pickSpin_(x.rows, p);
    r.data = x;
    r.info.push('RAW_SPIN: ' + x.rows.length + ' dòng · khung của kỳ: ' + spinWindowText_(pick.window) + (pick.dates.length ? ' → dùng ' + pick.dates.map(vn_).join(', ') : ''));
    if (!pick.dates.length) r.warns.push('RAW_SPIN không có lần check nào trong khung ' + spinWindowText_(pick.window) + (p.type === 'Tháng' ? ' — KW follow lấy từ các lần check đã có ở kỳ tuần (LS_KW), không có thì ghi "Chưa check trong kỳ".' : ' — KW follow sẽ ghi "Chưa check trong kỳ".'));
    return r;
  }
  throw new Error('Phần không hợp lệ: ' + id);
}

function buildCheckMsg_(chk) {
  let s = '';
  if (chk.errors.length) s += 'LỖI (phải sửa):\n• ' + chk.errors.join('\n• ') + '\n\n';
  if (chk.warns.length) s += 'CẦN XEM:\n• ' + chk.warns.join('\n• ') + '\n\n';
  if (chk.info.length) s += 'ĐÃ ĐỌC:\n• ' + chk.info.join('\n• ');
  return s.trim();
}

// =====================================================================
//  5. CẬP NHẬT KỲ
// =====================================================================
function capNhatKy() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) { ui.alert('Script đang chạy ở nơi khác, thử lại sau ít phút.'); return; }
  try {
    const det = detectPeriod_();
    if (!det.ok) { ui.alert('❌ Chưa nhận được kỳ', det.error, ui.ButtonSet.OK); return; }
    const p = det.p;
    setCfgPeriod_(p);
    if (ui.alert('Cập nhật kỳ', 'File Power BI là ' + p.label + ' (mã ' + p.code + ').\nCập nhật kỳ này?' +
      (periodExists_(p) ? '\n\n⚠️ Kỳ này ĐÃ CÓ dữ liệu — sẽ bị ghi đè.' : ''), ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
    const chk = checkRaw_(p);
    if (chk.errors.length) { ui.alert('❌ Dừng lại — RAW chưa sẵn sàng', buildCheckMsg_(chk), ui.ButtonSet.OK); return; }
    if (chk.warns.length && ui.alert('⚠️ RAW có điểm cần xem', buildCheckMsg_(chk) + '\n\nVẫn tiếp tục cập nhật?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
    const res = doUpdate_(p, chk, {});
    ui.alert(res.title, res.text, ui.ButtonSet.OK);
  } catch (err) {
    logError_(err);
    ui.alert('❌ Lỗi khi cập nhật', String(err && err.message ? err.message : err), ui.ButtonSet.OK);
  } finally {
    lock.releaseLock();
  }
}

/**
 * Phần lõi: ghi BAI_DANG, LS_BAI, LS_KW, LS_TONG, (TONG_HOP), LOG cho kỳ p từ chk.src.
 * opts.archiveUrl: đang chạy lại từ bản lưu → không lưu RAW mới, không xóa ô ngày
 * opts.noTongHop:  không dựng TONG_HOP (chạy nhiều kỳ thì dựng 1 lần cuối)
 */
function doUpdate_(p, chk, opts) {
  opts = opts || {};
  const t0 = Date.now();
  const cfg = readCfg_();
  const now = nowText_();
  const src = chk.src;
  const has = { gsc: !!src.gsc, ah: !!src.ahrefs };

  toast_('Đang đọc file plan…');
  const plan = readPlan_(cfg);
  toast_('Đang khớp số liệu theo URL…');
  const agg = aggregate_(cfg, src);
  const view = (a) => ({ // số dùng để đánh giá cảnh báo — nguồn bị bỏ qua thì để trống
    clicks: has.gsc ? (a.clicks || 0) : '', leads: a.leads || 0, topPos: has.ah ? (a.topPos || null) : null
  });
  const history = readRankHistory_(p.type, p.code); // đọc TRƯỚC khi ghi kỳ này

  // ---- LS_BAI: mọi bài đã đăng tới cuối kỳ, theo lần đăng gần nhất ----
  const lastEv = {};
  plan.events.forEach((e) => { if (e.date <= p.end && (!lastEv[e.key] || lastEv[e.key].date < e.date)) lastEv[e.key] = e; });
  const spinRank = usesSpinRank_(p, cfg);
  const rankMap = spinRank ? postRankMap_(p, src.spinbai) : {};
  const rankStat = { spin: 0, notChecked: 0 };
  const lsBai = Object.keys(lastEv).map((k) => {
    const a = agg[k] || {};
    const rk = rankOf_(lastEv[k], a, spinRank, rankMap, has.ah);
    if (spinRank) { if (rk.pos === null) rankStat.notChecked++; else rankStat.spin++; }
    const x = evalEvent_(lastEv[k], Object.assign(view(a), { topPos: rk.pos, rankUrl: rk.url }), history, cfg, true);
    const row = new Array(H_LSBAI.length).fill('');
    row[LB['Loại kỳ']] = p.type; row[LB['Mã kỳ']] = p.code; row[LB['Từ ngày']] = p.start; row[LB['Đến ngày']] = p.end;
    row[LB['Khóa bài']] = k; row[LB['URL']] = lastEv[k].url;
    if (has.gsc) { row[LB['Traffic']] = a.clicks || 0; row[LB['Impressions']] = a.impr || 0; }
    row[LB['Leads']] = a.leads || 0; row[LB['Gross']] = a.gross || 0; row[LB['Đơn online']] = a.online || 0;
    if (has.ah) { row[LB['Top KW (Ahrefs)']] = a.topKw || ''; row[LB['Ahrefs traffic']] = a.ahTraffic || 0; row[LB['Số KW xếp hạng']] = a.kwCount || 0; }
    setRank_(row, rk);
    row[LB['Cập nhật lúc']] = now; row[LB['Hạng trước Audit']] = x.before; row[LB['Δ hạng']] = x.delta; row[LB['Cảnh báo']] = x.flags.join(', ');
    return row;
  });
  replacePeriod_(SH.LSBAI, H_LSBAI, p, lsBai);
  const flagCount = {}; FLAGS.forEach((f) => { flagCount[f] = 0; });
  lsBai.forEach((r) => { String(r[LB['Cảnh báo']]).split(', ').forEach((f) => { if (f in flagCount) flagCount[f]++; }); });

  // ---- LS_KW ----
  const kw = buildKwRows_(p, cfg, now, src.spin);
  replacePeriod_(SH.LSKW, H_LSKW, p, kw.rows);

  // ---- Bản sao RAW trên Drive ----
  let archiveUrl = opts.archiveUrl || '', archiveErr = '';
  if (!opts.archiveUrl) {
    toast_('Đang lưu bản sao RAW ra Drive…');
    try { archiveUrl = archiveRaw_(p, now, cfg); } catch (e) { archiveErr = String(e && e.message ? e.message : e); }
  }

  // ---- LS_TONG ----
  const tong = [SCOPE_WEB, SCOPE_NEWS].map((scope) => {
    const o = scopeVals_(scope, cfg, src);
    const row = new Array(H_LSTONG.length).fill('');
    row[LT['Loại kỳ']] = p.type; row[LT['Mã kỳ']] = p.code; row[LT['Từ ngày']] = p.start; row[LT['Đến ngày']] = p.end; row[LT['Phạm vi']] = scope;
    row[LT['Traffic']] = o.traffic; row[LT['Nguồn traffic']] = o.nguon;
    row[LT['Leads']] = o.leads; row[LT['Gross']] = o.gross; row[LT['Đơn online']] = o.online;
    if (o.ah) { row[LT['KW Top 3']] = o.ah.t3; row[LT['KW Top 10']] = o.ah.t10; row[LT['KW Top 100']] = o.ah.t100; row[LT['Ahrefs traffic']] = o.ah.traffic; row[LT['Ngày export Ahrefs']] = cfg.ahDate; }
    row[LT['Cập nhật lúc']] = now; row[LT['File RAW gốc']] = archiveUrl;
    return row;
  });
  replacePeriod_(SH.LSTONG, H_LSTONG, p, tong);

  // ---- BAI_DANG: luôn dựng lại cho kỳ mới nhất (chạy nhiều kỳ thì dựng 1 lần cuối) ----
  let thErr = '', bai = null;
  if (!opts.noTongHop) {
    try { bai = buildBaiDang_(plan, cfg); } catch (e) { thErr = 'BAI_DANG: ' + (e.message || e); }
    try { buildTongHop_(); } catch (e) { thErr += (thErr ? ' · ' : '') + 'TONG_HOP: ' + (e.message || e); }
  }

  // ---- LOG ----
  const inPeriod = plan.events.filter((e) => e.date >= p.start && e.date <= p.end);
  const nNew = inPeriod.filter((e) => !isAudit_(e.type)).length;
  const noData = (has.gsc && has.ah) ? inPeriod.filter((e) => { const a = agg[e.key]; return !a || (!a.clicks && !a.leads && !a.gross && !a.online && !a.kwCount); }) : [];
  const skipped = [has.gsc ? '' : 'GSC', has.ah ? '' : 'Ahrefs'].filter(String);
  const secs = Math.round((Date.now() - t0) / 1000);
  const rankText = spinRank ? 'Hạng bài (Spin): có hạng ' + rankStat.spin + ', chưa check ' + rankStat.notChecked : 'Hạng bài: Ahrefs (kỳ trước ' + vn_(cfg.spinBaiFrom) + ')';
  const logs = [[now, p.type, p.code, opts.archiveUrl ? 'Chạy lại từ bản lưu RAW' : 'Cập nhật kỳ',
    'Bài đăng trong kỳ: ' + inPeriod.length + ' (New ' + nNew + ', Audit ' + (inPeriod.length - nNew) + ') · Bài theo dõi lũy kế: ' + lsBai.length +
    ' · ' + rankText + ' · KW follow: ' + kw.rows.length + ' (Sai URL ' + kw.wrongUrl + ', Ngoài Top 100 ' + kw.notRank + ', Chưa check ' + kw.notChecked + ') · ' + secs + ' giây'],
  [now, p.type, p.code, 'Cảnh báo', FLAGS.map((f) => f + ': ' + flagCount[f]).join(' · ')]];
  if (skipped.length) logs.push([now, p.type, p.code, 'Bỏ qua nguồn', skipped.join(' + ') + ' — chờ bổ sung bằng 🧩 Cập nhật lẻ']);
  if (plan.missingCols.length) logs.push([now, p.type, p.code, 'File plan thiếu cột (để trống)', plan.missingCols.join(', ')]);
  if (plan.badDate.length) logs.push([now, p.type, p.code, 'Ngày xuất bản không đọc được (bỏ qua)', plan.badDate.length + ' dòng plan: ' + plan.badDate.slice(0, 80).join(', ')]);
  if (noData.length) logs.push([now, p.type, p.code, 'Bài đăng trong kỳ chưa có số liệu', noData.length + ' bài: ' + noData.slice(0, 50).map((e) => e.url).join(' | ')]);
  chk.warns.forEach((w) => logs.push([now, p.type, p.code, 'Cảnh báo RAW', w]));
  logs.push([now, p.type, p.code, archiveUrl ? 'File RAW gốc' : 'LỖI lưu RAW gốc', archiveUrl || archiveErr]);
  if (bai) logs.push([now, p.type, p.code, 'BAI_DANG', bai.rows + ' dòng, số theo kỳ mới nhất ' + bai.p.code]);
  if (thErr) logs.push([now, p.type, p.code, 'LỖI', thErr]);
  appendRows_(SH.LOG, H_LOG, logs);
  if (!opts.archiveUrl) clearRunDates_();

  const web = tong[0];
  return {
    title: '✅ Đã cập nhật ' + p.label,
    text:
      (skipped.length ? '• ⚠️ BỎ QUA ' + skipped.join(' + ') + ' — ô tô cam ở TONG_HOP. Có dữ liệu thì 🧩 Cập nhật lẻ để bổ sung.\n' : '') +
      '• Bài đăng trong kỳ: ' + inPeriod.length + ' (New ' + nNew + ', Audit ' + (inPeriod.length - nNew) + ')' + (noData.length ? ' — chưa có số liệu: ' + noData.length : '') + '\n' +
      '• Bài theo dõi lũy kế: ' + lsBai.length + ' — ' + rankText + '\n' +
      '• Traffic website: ' + (web[LT['Traffic']] === '' ? 'chưa có GSC' : fmtN_(web[LT['Traffic']]) + ' · tin tức: ' + fmtN_(tong[1][LT['Traffic']])) + '\n' +
      '• Leads / Gross / Đơn website: ' + fmtN_(web[LT['Leads']]) + ' / ' + fmtN_(web[LT['Gross']]) + ' / ' + fmtN_(web[LT['Đơn online']]) + '\n' +
      '• KW follow (Spin ' + (kw.pick.dates.length ? kw.pick.dates.map(vn_).join(', ') : 'không có lần check') + '): ' + kw.rows.length +
      ' — Sai URL ' + kw.wrongUrl + ', Ngoài Top 100 ' + kw.notRank + ', Chưa check ' + kw.notChecked + (kw.fromWeek ? ', lấy từ kỳ tuần ' + kw.fromWeek : '') + '\n' +
      '• Cảnh báo (bài theo dõi): ' + FLAGS.map((f) => f + ' ' + flagCount[f]).join(', ') + '\n' +
      (plan.badDate.length ? '• ' + plan.badDate.length + ' dòng plan có Ngày xuất bản không đọc được — xem LOG\n' : '') +
      (plan.missingCols.length ? '• File plan thiếu cột: ' + plan.missingCols.join(', ') + ' (để trống)\n' : '') +
      (bai ? '• BAI_DANG: ' + bai.rows + ' dòng' + (bai.p.code !== p.code ? ' (giữ số kỳ mới nhất ' + bai.p.label + ')' : '') + '\n' : '') +
      (thErr ? '• ⚠️ ' + thErr + '\n' : '') +
      (archiveUrl ? '' : '• ⚠️ Chưa lưu được bản sao RAW: ' + archiveErr + '\n') +
      (opts.archiveUrl ? '' : '\nĐã xóa ô ngày GSC (I1:I2) và Ngày export Ahrefs — kỳ sau nhập lại.') +
      '\nThời gian chạy: ' + secs + ' giây.'
  };
}

// =====================================================================
//  6. CẬP NHẬT LẺ — ghi đè phần được tick của 1 kỳ đã có (kỳ theo CONFIG)
// =====================================================================
const PARTS = [
  { id: 'spin', label: 'KW follow — Spin editor (RAW_SPIN)', tab: SH.SPIN },
  { id: 'gsc', label: 'Traffic — GSC (RAW_GSC)', tab: SH.GSC },
  { id: 'leads', label: 'Leads — Power BI (RAW_LEADS)', tab: SH.LEADS },
  { id: 'gross', label: 'Gross — Power BI (RAW_GROSS)', tab: SH.GROSS },
  { id: 'online', label: 'Đơn online — Power BI (RAW_ONLINE)', tab: SH.ONLINE },
  { id: 'ahrefs', label: 'Ahrefs — KW Top website / tin tức (RAW_AHREFS)', tab: SH.AHREFS },
  { id: 'spinbai', label: 'Hạng bài đăng — Spin editor (RAW_SPIN_BAI)', tab: SH.SPINBAI }
];

function moCapNhatLe() {
  const ui = SpreadsheetApp.getUi();
  let p;
  try { const cfg = readCfg_(); p = period_(cfg.type, cfg.start); } catch (e) { ui.alert('❌ ' + (e.message || e)); return; }
  const exists = periodExists_(p);
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:13px;color:#2B1B08">' +
    '<div style="padding:10px 12px;border-radius:10px;background:' + (exists ? '#DCF5E6' : COLOR.alertBg) + ';margin-bottom:12px">' +
    '<b>Kỳ (theo CONFIG):</b> ' + esc_(p.label) + ' — mã ' + esc_(p.code) +
    (exists ? '' : '<br><b style="color:' + COLOR.alert + '">Kỳ này chưa có dữ liệu.</b> Cập nhật lẻ chỉ sửa kỳ đã có — chạy 🔄 Cập nhật kỳ trước, hoặc sửa Loại kỳ / Ngày bắt đầu ở CONFIG.') +
    '</div><div style="margin-bottom:6px"><b>Chọn phần cần cập nhật</b> (chỉ đọc tab RAW được chọn, phần khác giữ nguyên):</div>' +
    PARTS.map((x) => '<label style="display:block;padding:5px 0"><input type="checkbox" name="pt" value="' + x.id + '"> ' + esc_(x.label) + '</label>').join('') +
    '<div style="font-size:12px;color:' + COLOR.muted + ';margin:8px 0 12px">GSC: nhập ngày ở RAW_GSC I1:I2 · Ahrefs: nhập Ngày export Ahrefs ở CONFIG · Power BI: dòng bộ lọc ngày phải khớp kỳ.</div>' +
    btn_('go', 'Chạy cập nhật', !exists) + ' ' + btnClose_() +
    '<pre id="out" style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px;margin-top:12px"></pre>' +
    '<script>document.getElementById("go").onclick=function(){' +
    'var v=[].slice.call(document.querySelectorAll("input[name=pt]:checked")).map(function(x){return x.value;});' +
    'var out=document.getElementById("out");if(!v.length){out.textContent="Chưa chọn phần nào.";return;}' +
    'var b=this;b.disabled=true;out.textContent="Đang chạy…";' +
    'google.script.run.withSuccessHandler(function(m){out.textContent=m;b.disabled=false;})' +
    '.withFailureHandler(function(e){out.textContent="❌ "+(e&&e.message?e.message:e);b.disabled=false;}).capNhatLe(v);};</script></div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(520).setHeight(480), '🧩 Cập nhật lẻ');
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
    const spinRank = usesSpinRank_(p, cfg);
    if (has('spinbai') && !spinRank) throw new Error('Kỳ ' + p.label + ' bắt đầu trước ' + vn_(cfg.spinBaiFrom) + ' nên hạng bài lấy từ Ahrefs. Muốn dùng Spin cho kỳ này thì sửa "' + K.SPIN_BAI_FROM + '" ở CONFIG.');
    const now = nowText_();

    // ---- Kiểm tra phần được chọn ----
    const src = {}; let errors = [];
    parts.forEach((id) => { const r = checkPart_(id, p, cfg, false); errors = errors.concat(r.errors); src[id] = r.data; });
    if (errors.length) throw new Error('Dừng lại, chưa ghi gì:\n• ' + errors.join('\n• '));
    const agg = aggregate_(cfg, src);
    const done = [];

    // ---- LS_BAI: thay cột của phần được chọn, tính lại cảnh báo ----
    const shB = ss.getSheetByName(SH.LSBAI);
    if (shB && shB.getLastRow() > 1 && (src.gsc || src.leads || src.gross || src.online || src.ahrefs || src.spinbai)) {
      const all = shB.getRange(2, 1, shB.getLastRow() - 1, H_LSBAI.length).getValues();
      const ev = latestEvents_(p.end);
      const history = readRankHistory_(p.type, p.code);
      const rankMap = src.spinbai ? postRankMap_(p, src.spinbai) : null;
      let n = 0;
      all.forEach((r) => {
        if (r[LB['Loại kỳ']] !== p.type || r[LB['Mã kỳ']] !== p.code) return;
        const a = agg[r[LB['Khóa bài']]] || {};
        if (src.gsc) { r[LB['Traffic']] = a.clicks || 0; r[LB['Impressions']] = a.impr || 0; }
        if (src.leads) r[LB['Leads']] = a.leads || 0;
        if (src.gross) r[LB['Gross']] = a.gross || 0;
        if (src.online) r[LB['Đơn online']] = a.online || 0;
        const e = ev[r[LB['Khóa bài']]];
        if (src.ahrefs) {
          r[LB['Top KW (Ahrefs)']] = a.topKw || ''; r[LB['Ahrefs traffic']] = a.ahTraffic || 0; r[LB['Số KW xếp hạng']] = a.kwCount || 0;
          if (!spinRank) setRank_(r, rankOf_(e || {}, a, false, {}, true));
        }
        if (rankMap && e) setRank_(r, rankOf_(e, a, true, rankMap, true));
        if (e) {
          const x = evalEvent_(e, lsView_(r), history, cfg, true); // cờ tính lại theo số mới
          r[LB['Hạng trước Audit']] = x.before; r[LB['Δ hạng']] = x.delta; r[LB['Cảnh báo']] = x.flags.join(', ');
        }
        r[LB['Cập nhật lúc']] = now; n++;
      });
      shB.getRange(2, 1, all.length, H_LSBAI.length).setValues(all);
      done.push('LS_BAI: ' + n + ' bài');
    }

    // ---- LS_TONG ----
    const shT = ss.getSheetByName(SH.LSTONG);
    if (shT && shT.getLastRow() > 1 && (src.gsc || src.leads || src.gross || src.online || src.ahrefs)) {
      const all = shT.getRange(2, 1, shT.getLastRow() - 1, H_LSTONG.length).getValues();
      all.forEach((r) => {
        if (r[LT['Loại kỳ']] !== p.type || r[LT['Mã kỳ']] !== p.code) return;
        const o = scopeVals_(r[LT['Phạm vi']], cfg, src);
        if (src.gsc) { r[LT['Traffic']] = o.traffic; r[LT['Nguồn traffic']] = o.nguon; }
        if (src.leads) r[LT['Leads']] = o.leads;
        if (src.gross) r[LT['Gross']] = o.gross;
        if (src.online) r[LT['Đơn online']] = o.online;
        if (src.ahrefs) { r[LT['KW Top 3']] = o.ah.t3; r[LT['KW Top 10']] = o.ah.t10; r[LT['KW Top 100']] = o.ah.t100; r[LT['Ahrefs traffic']] = o.ah.traffic; r[LT['Ngày export Ahrefs']] = cfg.ahDate; }
        r[LT['Cập nhật lúc']] = now;
      });
      shT.getRange(2, 1, all.length, H_LSTONG.length).setValues(all);
      done.push('LS_TONG');
    }

    // ---- LS_KW ----
    if (src.spin) {
      const k = buildKwRows_(p, cfg, now, src.spin);
      replacePeriod_(SH.LSKW, H_LSKW, p, k.rows);
      done.push('LS_KW: ' + k.rows.length + ' KW (Sai URL ' + k.wrongUrl + ', Ngoài Top 100 ' + k.notRank + ', Chưa check ' + k.notChecked + ')');
    }

    try { const bd = buildBaiDang_(readPlan_(cfg), cfg); done.push('BAI_DANG: ' + bd.rows + ' dòng (kỳ ' + bd.p.code + ')'); }
    catch (e) { done.push('LỖI BAI_DANG: ' + (e.message || e)); }

    // ---- File lưu trữ: chỉ thay tab vừa cập nhật ----
    const tabs = PARTS.filter((x) => has(x.id)).map((x) => x.tab);
    const info = { 'Cập nhật lẻ gần nhất': now + ' — ' + tabs.join(', ') };
    if (src.gsc) { const gd = readGscDates_(); info['Khoảng ngày GSC'] = vn_(gd.from) + ' → ' + vn_(gd.to); }
    if (src.ahrefs) info['Ngày export Ahrefs'] = vn_(cfg.ahDate);
    let arch = '';
    try { arch = archiveTabs_(p, tabs, info); } catch (e) { arch = 'LỖI lưu RAW: ' + (e.message || e); }

    try { buildTongHop_(); } catch (e) { done.push('LỖI TONG_HOP: ' + (e.message || e)); }
    if (src.gsc) clearGscDates_();
    if (src.ahrefs) clearAhDate_();

    const secs = Math.round((Date.now() - t0) / 1000);
    appendRows_(SH.LOG, H_LOG, [[now, p.type, p.code, 'Cập nhật lẻ: ' + parts.join(', '), done.join(' · ') + ' · ' + arch + ' · ' + secs + ' giây']]);
    return '✅ Đã cập nhật lẻ ' + p.label + '\n• ' + done.join('\n• ') + '\n• ' + (arch.indexOf('LỖI') === 0 ? arch : 'Đã thay tab trong file RAW lưu trữ') +
      '\nCác phần khác của kỳ giữ nguyên. Thời gian: ' + secs + ' giây.';
  } catch (err) {
    logError_(err); throw err;
  } finally {
    lock.releaseLock();
  }
}

// =====================================================================
//  7. CHẠY LẠI TỪ BẢN LƯU RAW
// =====================================================================
function moChayLai() {
  const ui = SpreadsheetApp.getUi();
  let list;
  try { list = listArchives_(); } catch (e) { ui.alert('❌ Không đọc được thư mục "' + ARCHIVE_FOLDER + '": ' + (e.message || e)); return; }
  if (!list.length) { ui.alert('Chưa có file RAW nào trong thư mục "' + ARCHIVE_FOLDER + '".'); return; }
  let lastType = '';
  const items = list.map((x) => {
    const head = x.type !== lastType ? '<div style="font-weight:bold;margin:10px 0 4px">' + (x.type === 'Tuần' ? 'THEO TUẦN' : 'THEO THÁNG') + '</div>' : '';
    lastType = x.type;
    return head + '<label style="display:block;padding:3px 0"><input type="checkbox" name="pc" value="' + esc_(x.code) + '" checked> ' +
      esc_(x.label) + (x.exists ? '' : ' <span style="color:' + COLOR.alert + '">(chưa có trong LS_TONG)</span>') + '</label>';
  }).join('');
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:13px;color:#2B1B08">' +
    '<div style="padding:10px 12px;border-radius:10px;background:#FFF3CC;margin-bottom:10px">Chạy lại các kỳ được tick bằng file RAW đã lưu, thứ tự <b>cũ → mới</b>. ' +
    'Tab RAW đang dán trong file này <b>không bị đụng tới</b>. Quá 4,5 phút tự dừng và báo kỳ còn lại.</div>' +
    '<div style="margin-bottom:6px"><a href="#" id="all">Chọn hết</a> · <a href="#" id="none">Bỏ chọn hết</a></div>' +
    '<div style="max-height:260px;overflow:auto;border:1px solid #EAD6A0;border-radius:8px;padding:4px 10px">' + items + '</div>' +
    '<div style="margin-top:12px">' + btn_('go', 'Chạy lại', false) + ' ' + btnClose_() + '</div>' +
    '<pre id="out" style="white-space:pre-wrap;font-family:Arial,sans-serif;font-size:12px;margin-top:12px"></pre>' +
    '<script>function setAll(v){[].slice.call(document.querySelectorAll("input[name=pc]")).forEach(function(x){x.checked=v;});}' +
    'document.getElementById("all").onclick=function(e){e.preventDefault();setAll(true);};' +
    'document.getElementById("none").onclick=function(e){e.preventDefault();setAll(false);};' +
    'document.getElementById("go").onclick=function(){' +
    'var v=[].slice.call(document.querySelectorAll("input[name=pc]:checked")).map(function(x){return x.value;});' +
    'var out=document.getElementById("out");if(!v.length){out.textContent="Chưa chọn kỳ nào.";return;}' +
    'var b=this;b.disabled=true;out.textContent="Đang chạy lại "+v.length+" kỳ… (đừng đóng hộp thoại)";' +
    'google.script.run.withSuccessHandler(function(m){out.textContent=m;b.disabled=false;})' +
    '.withFailureHandler(function(e){out.textContent="❌ "+(e&&e.message?e.message:e);b.disabled=false;}).chayLaiTuLuu(v);};</script></div>';
  ui.showModalDialog(HtmlService.createHtmlOutput(html).setWidth(560).setHeight(580), '♻️ Chạy lại kỳ từ bản lưu RAW');
}

/** Chạy lại các kỳ được chọn (gọi từ hộp thoại). codes = ['W2026-11-22', 'M2026-11', …] */
function chayLaiTuLuu(codes) {
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) throw new Error('Script đang chạy ở nơi khác, thử lại sau ít phút.');
  try {
    const r = runArchives_(codes, Date.now());
    return summaryText_(r, 'bấm Chạy lại lần nữa, chỉ tick các kỳ này');
  } finally {
    lock.releaseLock();
  }
}

/** 🔁 Làm lại toàn bộ: chạy lại mọi kỳ có bản lưu, cũ → mới. Hết giờ thì lưu hàng đợi, bấm lại để chạy tiếp. */
function lamLaiToanBo() {
  const ui = SpreadsheetApp.getUi();
  const lock = LockService.getDocumentLock();
  if (!lock.tryLock(5000)) { ui.alert('Script đang chạy ở nơi khác, thử lại sau ít phút.'); return; }
  const props = PropertiesService.getDocumentProperties();
  try {
    let st = null;
    try { st = JSON.parse(props.getProperty(REBUILD_KEY) || 'null'); } catch (e) { st = null; }
    if (st && st.queue && st.queue.length) {
      const a = ui.alert('🔁 Làm lại toàn bộ', 'Lượt trước còn ' + st.queue.length + ' kỳ chưa chạy (đã xong ' + st.done.length + ').\n\n' +
        'YES = chạy tiếp từ kỳ đang dở\nNO = bắt đầu lại từ đầu\nCANCEL = thoát', ui.ButtonSet.YES_NO_CANCEL);
      if (a === ui.Button.CANCEL || a === ui.Button.CLOSE) return;
      if (a === ui.Button.NO) st = null;
    } else st = null;
    if (!st) {
      const list = listArchives_();
      if (!list.length) { ui.alert('Chưa có file RAW nào trong thư mục "' + ARCHIVE_FOLDER + '".'); return; }
      const have = {}; list.forEach((x) => { have[x.code] = 1; });
      const noArch = periodCodes_().filter((c) => !have[c]);
      if (ui.alert('🔁 Làm lại toàn bộ',
        'Script sẽ tính lại ' + list.length + ' kỳ có bản lưu RAW theo rule hiện tại, thứ tự cũ → mới (tuần trước, tháng sau). ' +
        'Mỗi kỳ được xóa và ghi lại hoàn toàn trong BAI_DANG, LS_BAI, LS_KW, LS_TONG; TONG_HOP dựng lại ở cuối.\n\n' +
        (noArch.length ? 'Kỳ KHÔNG có bản lưu (giữ nguyên số cũ): ' + noArch.join(', ') + '\n\n' : '') +
        'Mỗi kỳ mất khoảng 20–60 giây. Quá 4,5 phút script tự dừng — bấm lại menu này để chạy tiếp.\n\nBắt đầu?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
      st = { queue: list.map((x) => x.code), done: [], failed: [] };
    }
    const r = runArchives_(st.queue, Date.now());
    st.done = st.done.concat(r.done); st.failed = st.failed.concat(r.failed);
    st.queue = r.leftCodes;
    if (st.queue.length) props.setProperty(REBUILD_KEY, JSON.stringify(st)); else props.deleteProperty(REBUILD_KEY);
    ui.alert(st.queue.length ? '⏸ Làm lại toàn bộ — chưa xong' : (st.failed.length ? '⚠️ Làm lại toàn bộ — xong, có lỗi' : '✅ Làm lại toàn bộ — xong'),
      'Lượt này: ' + summaryText_(r, 'bấm lại menu 🔁 Làm lại toàn bộ → YES để chạy tiếp') +
      '\n\nTổng cộng: xong ' + st.done.length + ' kỳ · lỗi ' + st.failed.length + ' · còn ' + st.queue.length + '.', ui.ButtonSet.OK);
  } catch (err) {
    logError_(err);
    ui.alert('❌ Lỗi', String(err && err.message ? err.message : err), ui.ButtonSet.OK);
  } finally {
    RAW_SRC = null; PLAN_CACHE = null;
    lock.releaseLock();
  }
}

/** Chạy lại danh sách kỳ từ bản lưu. Trả về { done, failed, left, leftCodes, total, secs, thErr } */
function runArchives_(codes, t0) {
  const want = {}; codes.forEach((c) => { want[c] = 1; });
  const list = listArchives_().filter((x) => want[x.code]); // Tuần trước Tháng, cũ → mới
  const res = { done: [], failed: [], left: [], leftCodes: [], total: list.length, secs: 0, thErr: '' };
  try {
    PLAN_CACHE = readPlan_(readCfg_());
    list.forEach((x) => {
      if (Date.now() - t0 > RUN_MAX_MS) { res.left.push(x.label); res.leftCodes.push(x.code); return; }
      try {
        toast_('Đang chạy lại ' + x.label + '…');
        RAW_SRC = loadArchive_(x, readAhDatesFromLsTong_());
        const det = detectPeriod_();
        if (!det.ok) throw new Error(det.error);
        if (det.p.code !== x.code) throw new Error('file Power BI trong bản lưu là ' + det.p.label + ', khác tên file.');
        const chk = checkRaw_(det.p);
        if (chk.errors.length) throw new Error(chk.errors.join(' | '));
        doUpdate_(det.p, chk, { archiveUrl: x.url, noTongHop: true });
        const sk = [chk.skipGsc ? 'GSC' : '', chk.skipAh ? 'Ahrefs' : ''].filter(String);
        res.done.push(x.label + (sk.length ? ' (bỏ qua ' + sk.join(' + ') + ')' : ''));
      } catch (e) {
        res.failed.push(x.label + ': ' + (e && e.message ? e.message : e));
      } finally {
        RAW_SRC = null;
      }
    });
    try { res.bai = buildBaiDang_(PLAN_CACHE, readCfg_()); } catch (e) { res.thErr = 'BAI_DANG: ' + (e.message || e); }
  } finally {
    RAW_SRC = null; PLAN_CACHE = null;
  }
  try { buildTongHop_(); } catch (e) { res.thErr += (res.thErr ? ' · ' : '') + 'TONG_HOP: ' + (e.message || e); }
  res.secs = Math.round((Date.now() - t0) / 1000);
  appendRows_(SH.LOG, H_LOG, [[nowText_(), '', '', '♻️ Chạy lại từ bản lưu RAW',
    'Xong ' + res.done.length + ' · Lỗi ' + res.failed.length + ' · Chưa chạy ' + res.left.length + ' · ' + res.secs + ' giây' +
    (res.failed.length ? ' · ' + res.failed.join(' || ') : '')]]);
  return res;
}

function summaryText_(r, nextHint) {
  return (r.failed.length || r.left.length ? '⚠️' : '✅') + ' Chạy lại xong ' + r.done.length + '/' + r.total + ' kỳ (' + r.secs + ' giây)\n' +
    (r.done.length ? '\nĐÃ CHẠY LẠI:\n• ' + r.done.join('\n• ') + '\n' : '') +
    (r.failed.length ? '\nLỖI (kỳ này giữ nguyên số cũ):\n• ' + r.failed.join('\n• ') + '\n' : '') +
    (r.left.length ? '\nCHƯA CHẠY (hết giờ) — ' + nextHint + ':\n• ' + r.left.join('\n• ') + '\n' : '') +
    (r.bai ? '\nBAI_DANG: ' + r.bai.rows + ' dòng, số theo kỳ mới nhất ' + r.bai.p.label + '.' : '') +
    (r.thErr ? '\nLỖI ' + r.thErr : '\nTONG_HOP đã làm mới.');
}

/** File lưu trữ trong ARCHIVE_FOLDER, sắp Tuần trước Tháng, cũ → mới */
function listArchives_() {
  const it = archiveFolder_().getFiles();
  const out = [], seen = {};
  while (it.hasNext()) {
    const f = it.next();
    const m = f.getName().match(/^RAW ((W)(\d{4}-\d{2}-\d{2})|(M)(\d{4}-\d{2})) — /);
    if (!m || seen[m[1]] || f.getMimeType() !== MimeType.GOOGLE_SHEETS) continue;
    const p = m[2] ? period_('Tuần', m[3]) : period_('Tháng', m[5] + '-01');
    if (p.code !== m[1]) continue;
    seen[m[1]] = 1;
    out.push({ code: p.code, type: p.type, start: p.start, label: p.label, id: f.getId(), url: f.getUrl(), exists: periodExists_(p) });
  }
  return out.sort((a, b) => (a.type !== b.type ? (a.type === 'Tuần' ? -1 : 1) : (a.start < b.start ? -1 : 1)));
}

/** Đọc file lưu trữ của 1 kỳ → { tabs, gsc, ahDate } */
function loadArchive_(x, ahFromLs) {
  const src = SpreadsheetApp.openById(x.id);
  const tabs = {};
  RAW_TABS.forEach((n) => { const sh = src.getSheetByName(n); tabs[n] = sh && sh.getLastRow() > 0 ? sh.getDataRange().getValues() : null; });
  const info = readInfo_(src);
  // Ngày GSC: ô I1:I2 trong tab RAW_GSC đã lưu → INFO
  let gsc = { from: '', to: '' };
  const g = tabs[SH.GSC];
  if (g && g.length >= 2) gsc = { from: ymdOf_((g[0] || [])[8]), to: ymdOf_((g[1] || [])[8]) };
  if (!gsc.from) {
    const m = String(info['Khoảng ngày GSC'] || '').match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*→\s*(\d{1,2}\/\d{1,2}\/\d{4})/);
    if (m) gsc = { from: ymdOf_(m[1]), to: ymdOf_(m[2]) };
  }
  // Ngày Ahrefs: LS_TONG của kỳ → INFO → (bản lưu có dữ liệu Ahrefs mà không ghi ngày) ngày cuối kỳ
  let ahDate = ahFromLs[x.code] || ymdOf_(info['Ngày export Ahrefs']) || '';
  const ahHasData = (tabs[SH.AHREFS] || []).some((r) => r.some((c) => String(c).trim() !== ''));
  if (ahHasData && !ahDate) ahDate = period_(x.type, x.start).end;
  return { tabs: tabs, gsc: gsc, ahDate: ahDate };
}

/** Mã kỳ → Ngày export Ahrefs (dòng Toàn website của LS_TONG) */
function readAhDatesFromLsTong_() {
  const out = {};
  readRows_(SH.LSTONG, H_LSTONG).forEach((r) => {
    if (r[LT['Phạm vi']] === SCOPE_WEB && r[LT['Ngày export Ahrefs']] !== '') out[r[LT['Mã kỳ']]] = ymdOf_(r[LT['Ngày export Ahrefs']]);
  });
  return out;
}

// =====================================================================
//  8. TONG_HOP — bảng ngang theo kỳ
// =====================================================================
function lamMoiTongHop() {
  buildTongHop_();
  toast_('Đã làm mới TONG_HOP', 5);
}

function buildTongHop_() {
  const ss = SpreadsheetApp.getActive();
  const tong = readRows_(SH.LSTONG, H_LSTONG);
  const bai = readRows_(SH.LSBAI, H_LSBAI);
  const kw = readRows_(SH.LSKW, H_LSKW);
  const ev = readRows_(SH.BAI, H_BAI).map((r) => ({ key: r[B['Khóa bài']], type: String(r[B['Type']]), date: ymdOf_(r[B['Ngày xuất bản']]) })).filter((e) => e.date);

  const sh = getOrCreate_(ss, SH.TH, COLOR.tabGuide);
  sh.clear(); sh.clearNotes();
  sh.getRange(1, 1).setValue('TỔNG HỢP THEO KỲ — tự làm mới sau mỗi lần cập nhật (tối đa 12 kỳ gần nhất mỗi loại). Ô cam = kỳ đó chưa có GSC / Ahrefs.')
    .setFontWeight('bold').setFontSize(13);
  let row = 3;

  ['Tuần', 'Tháng'].forEach((type) => {
    const per = {};
    tong.forEach((r) => { if (r[LT['Loại kỳ']] === type) per[r[LT['Mã kỳ']]] = { code: r[LT['Mã kỳ']], start: ymdOf_(r[LT['Từ ngày']]), end: ymdOf_(r[LT['Đến ngày']]) }; });
    const ps = Object.keys(per).map((k) => per[k]).sort((a, b) => (a.start < b.start ? -1 : 1)).slice(-12);
    if (!ps.length) return;
    const T = {}, Bk = {}, W = {};
    tong.forEach((r) => { if (r[LT['Loại kỳ']] === type) (T[r[LT['Mã kỳ']]] = T[r[LT['Mã kỳ']]] || {})[r[LT['Phạm vi']]] = r; });
    bai.forEach((r) => { if (r[LB['Loại kỳ']] === type) (Bk[r[LB['Mã kỳ']]] = Bk[r[LB['Mã kỳ']]] || []).push(r); });
    kw.forEach((r) => { if (r[LK['Loại kỳ']] === type) (W[r[LK['Mã kỳ']]] = W[r[LK['Mã kỳ']]] || []).push(r); });

    const miss = (p, kind) => {
      const r = T[p.code] && T[p.code][SCOPE_WEB];
      if (!r) return false;
      return kind === 'gsc' ? r[LT['Nguồn traffic']] === SRC_NO_GSC : (r[LT['KW Top 3']] === '' && r[LT['KW Top 100']] === '');
    };
    const metrics = []; // [nhóm, chỉ số, fn(p), nguồn có thể thiếu]
    [[SCOPE_WEB, 'TỔNG WEBSITE'], [SCOPE_NEWS, 'TRANG TIN TỨC']].forEach(([scope, g]) => {
      [['Traffic', 'gsc'], ['Leads'], ['Gross'], ['Đơn online'], ['KW Top 3', 'ah'], ['KW Top 10', 'ah'], ['KW Top 100', 'ah']].forEach(([col, kind]) => {
        metrics.push([g, col + (kind === 'ah' ? ' (Ahrefs)' : ''), (p) => {
          const r = T[p.code] && T[p.code][scope];
          return r && r[LT[col]] !== '' ? num_(r[LT[col]]) : '';
        }, kind || null]);
      });
    });
    const inP = (p) => ev.filter((e) => e.date >= p.start && e.date <= p.end);
    const sumKeys = (p, col) => {
      const keys = {}; inP(p).forEach((e) => { keys[e.key] = 1; });
      return (Bk[p.code] || []).reduce((t, r) => t + (keys[r[LB['Khóa bài']]] ? num_(r[LB[col]]) : 0), 0);
    };
    const G = 'BÀI ĐĂNG';
    metrics.push([G, 'Số bài đăng trong kỳ', (p) => inP(p).length]);
    metrics.push([G, '— New', (p) => inP(p).filter((e) => !isAudit_(e.type)).length]);
    metrics.push([G, '— Audit', (p) => inP(p).filter((e) => isAudit_(e.type)).length]);
    metrics.push([G, 'Traffic của bài đăng trong kỳ', (p) => (Bk[p.code] ? sumKeys(p, 'Traffic') : ''), 'gsc']);
    metrics.push([G, 'Leads của bài đăng trong kỳ', (p) => (Bk[p.code] ? sumKeys(p, 'Leads') : '')]);
    metrics.push([G, 'Gross của bài đăng trong kỳ', (p) => (Bk[p.code] ? sumKeys(p, 'Gross') : '')]);
    metrics.push([G, 'Đơn của bài đăng trong kỳ', (p) => (Bk[p.code] ? sumKeys(p, 'Đơn online') : '')]);
    const G2 = 'KW FOLLOW (Spin)';
    const kwCount = (p, f) => (W[p.code] ? W[p.code].filter(f).length : '');
    const rk = (r) => { const v = r[LK['Hạng']]; return v === '' || String(v) === '>100' ? 999 : num_(v); };
    metrics.push([G2, 'Số KW follow', (p) => kwCount(p, () => true)]);
    metrics.push([G2, 'KW Top 3', (p) => kwCount(p, (r) => rk(r) <= 3)]);
    metrics.push([G2, 'KW Top 10', (p) => kwCount(p, (r) => rk(r) <= 10)]);
    metrics.push([G2, 'Sai URL', (p) => kwCount(p, (r) => r[LK['Tình trạng URL']] === 'Sai URL')]);
    metrics.push([G2, 'Ngoài Top 100', (p) => kwCount(p, (r) => r[LK['Tình trạng URL']] === 'Ngoài Top 100')]);
    metrics.push([G2, 'Chưa check trong kỳ', (p) => kwCount(p, (r) => r[LK['Tình trạng URL']] === 'Chưa check trong kỳ')]);

    const labels = ps.map((p) => (type === 'Tháng' ? 'T' + p.start.slice(5, 7) + '/' + p.start.slice(0, 4)
      : p.start.slice(8, 10) + '/' + p.start.slice(5, 7) + '–' + p.end.slice(8, 10) + '/' + p.end.slice(5, 7)));
    const width = 2 + ps.length + 1;
    const out = [], colors = [], missCells = [];
    let lastG = '';
    metrics.forEach(([g, label, fn, kind], mi) => {
      const vals = ps.map((p, pi) => {
        if (kind && miss(p, kind)) { missCells.push([mi, pi, kind]); return ''; }
        return fn(p);
      });
      const a = vals[vals.length - 1], b = vals.length > 1 ? vals[vals.length - 2] : '';
      const pct = (typeof a === 'number' && typeof b === 'number' && b !== 0) ? (a - b) / b : '';
      out.push([g === lastG ? '' : g, label].concat(vals, [pct]));
      colors.push([pct === '' ? COLOR.ink : (pct > 0 ? COLOR.up : pct < 0 ? COLOR.down : COLOR.ink)]);
      lastG = g;
    });

    sh.getRange(row, 1).setValue(type === 'Tuần' ? 'THEO TUẦN (CN → T7)' : 'THEO THÁNG').setFontWeight('bold').setBackground(COLOR.soft);
    row++;
    sh.getRange(row, 1, 1, width).setValues([['Nhóm', 'Chỉ số'].concat(labels, ['% so kỳ trước'])])
      .setFontWeight('bold').setBackground(COLOR.head).setFontColor(COLOR.ink).setHorizontalAlignment('center');
    sh.getRange(row + 1, 1, out.length, width).setValues(out);
    sh.getRange(row + 1, 3, out.length, ps.length).setNumberFormat('#,##0');
    sh.getRange(row + 1, width, out.length, 1).setNumberFormat('+0.0%;-0.0%;0.0%').setFontColors(colors).setFontWeight('bold');
    sh.getRange(row + 1, 1, out.length, 1).setFontWeight('bold');
    let shade = false, prev = null;
    out.forEach((r, i) => {
      if (r[0] !== '' && r[0] !== prev) { shade = !shade; prev = r[0]; }
      if (shade) sh.getRange(row + 1 + i, 1, 1, width).setBackground(COLOR.band);
    });
    missCells.forEach(([mi, pi, kind]) => sh.getRange(row + 1 + mi, 3 + pi).setBackground(COLOR.miss).setNote(MISS_NOTE[kind]));
    const missP = {}; missCells.forEach(([, pi, kind]) => { (missP[pi] = missP[pi] || {})[kind] = 1; });
    Object.keys(missP).forEach((pi) => sh.getRange(row, 3 + Number(pi)).setBackground(COLOR.miss)
      .setNote('Kỳ này còn thiếu: ' + Object.keys(missP[pi]).map((k) => (k === 'gsc' ? 'GSC' : 'Ahrefs')).join(' + ')));
    row += out.length + 3;
  });

  if (row === 3) sh.getRange(3, 1).setValue('Chưa có kỳ nào. Chạy menu 📊 Báo cáo SEO → 🔄 Cập nhật kỳ.');
  sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 260);
  sh.setFrozenColumns(2);
}

// =====================================================================
//  9. TÍNH TOÁN
// =====================================================================
/** Gộp số liệu theo khóa bài từ các nguồn có trong src (gsc, leads, gross, online, ahrefs) */
function aggregate_(cfg, src) {
  const agg = {};
  const A = (url) => {
    const k = keyOf_(url, cfg.news);
    if (!k) return null;
    return agg[k] || (agg[k] = { clicks: 0, impr: 0, leads: 0, gross: 0, online: 0, ahTraffic: 0, kwCount: 0, topKw: '', topPos: null, topTraf: -1 });
  };
  if (src.gsc) src.gsc.rows.forEach((r) => { const a = A(r.url); if (a) { a.clicks += r.clicks; a.impr += r.impr; } });
  ['leads', 'gross', 'online'].forEach((id) => { if (src[id]) src[id].rows.forEach((r) => { const a = A(r.url); if (a) a[id] += r.val; }); });
  if (src.ahrefs) src.ahrefs.rows.forEach((r) => {
    const a = A(r.url); if (!a) return;
    a.kwCount++; a.ahTraffic += r.traffic;
    // Top KW = KW mang nhiều traffic nhất; bằng nhau thì lấy hạng tốt hơn
    if (r.traffic > a.topTraf || (r.traffic === a.topTraf && r.pos > 0 && (a.topPos === null || r.pos < a.topPos))) {
      a.topTraf = r.traffic; a.topKw = r.kw; a.topPos = r.pos > 0 ? r.pos : null;
    }
  });
  return agg;
}

/** Số tổng của 1 phạm vi (Toàn website / Trang tin tức) từ các nguồn có trong src */
function scopeVals_(scope, cfg, src) {
  const news = scope === SCOPE_NEWS;
  const f = news ? (u) => isNews_(u, cfg) : () => true;
  const sum = (rows, fld) => rows.reduce((t, r) => t + (f(r.url) ? r[fld] : 0), 0);
  const ov = news ? cfg.ovNews : cfg.ovWeb;
  const o = {
    traffic: ov !== '' ? ov : (src.gsc ? sum(src.gsc.rows, 'clicks') : ''),
    nguon: ov !== '' ? 'Nhập tay' : (src.gsc ? 'Cộng RAW_GSC' : SRC_NO_GSC)
  };
  // Leads / Gross / Đơn toàn website = cột Tổng của Power BI, kể cả dòng không có URL
  ['leads', 'gross', 'online'].forEach((id) => { if (src[id]) o[id] = news ? sum(src[id].rows, 'val') : src[id].total; });
  if (src.ahrefs) {
    const c = (n) => src.ahrefs.rows.filter((r) => f(r.url) && r.pos > 0 && r.pos <= n).length;
    o.ah = { t3: c(3), t10: c(10), t100: c(100), traffic: sum(src.ahrefs.rows, 'traffic') };
  }
  return o;
}

/**
 * Hạng trước Audit, hạng hiện tại, Δ hạng và cảnh báo của 1 lần đăng bài.
 * a = { clicks ('' = chưa có GSC), leads, topPos (số / '>100' / null = chưa có), rankUrl (URL đang rank theo Spin) }
 */
function evalEvent_(e, a, history, cfg, inRange) {
  const has = (x) => x !== null && x !== undefined && x !== '';
  const isNum = (x) => typeof x === 'number' && x > 0;
  const cur = inRange && has(a.topPos) ? a.topPos : null;
  let before = '';
  if (isAudit_(e.type)) {
    const hs = (history[e.key] || []).filter((h) => h.end < e.date && has(h.rank));
    if (hs.length) before = hs[hs.length - 1].rank;
  }
  const delta = isNum(before) && isNum(cur) ? round1_(before - cur) : ''; // dương = tăng hạng; có '>100' thì để trống
  const flags = [];
  if (inRange && /lead/i.test(e.goal) && a.clicks !== '' && a.clicks !== undefined && a.clicks >= cfg.tTraffic && (a.leads || 0) === 0) flags.push(FLAGS[0]);
  if (delta !== '' && delta <= -cfg.tRank) flags.push(FLAGS[1]);
  if (delta !== '' && delta >= cfg.tRank) flags.push(FLAGS[2]);
  if (isNum(before) && cur === '>100') flags.push(FLAGS[3]);
  if (before === '>100' && isNum(cur)) flags.push(FLAGS[4]);
  if (inRange && isNum(cur) && a.rankUrl && keyOf_(a.rankUrl, cfg.news) !== e.key) flags.push(FLAGS[5]);
  return { cur: cur, before: before, delta: delta, flags: flags };
}

/** Số của 1 dòng LS_BAI để đánh giá cảnh báo */
function lsView_(r) {
  const h = r[LB['Hạng']];
  return {
    clicks: r[LB['Traffic']] === '' ? '' : num_(r[LB['Traffic']]),
    leads: num_(r[LB['Leads']]),
    topPos: h === '' ? null : (String(h) === '>100' ? '>100' : num_(h)),
    rankUrl: String(r[LB['URL đang rank']] || '')
  };
}

/** Kỳ có dùng Spin cho hạng từng bài không (kỳ bắt đầu từ mốc ở CONFIG) */
function usesSpinRank_(p, cfg) { return p.start >= cfg.spinBaiFrom; }

/**
 * Bảng KW chính → lần check Spin của kỳ (cùng rule khung ngày như KW follow).
 * Kỳ tháng: KW không có trong RAW_SPIN_BAI thì lấy từ các lần check đã ghi ở LS_BAI kỳ tuần.
 */
function postRankMap_(p, spin) {
  const map = spin && spin.ok ? Object.assign({}, pickSpin_(spin.rows, p).map) : {};
  if (p.type === 'Tháng') {
    const wk = pickSpin_(weekPostChecks_(), p).map;
    Object.keys(wk).forEach((k) => { if (!map[k]) map[k] = wk[k]; });
  }
  return map;
}

/** Các lần check Spin hạng bài đã ghi ở LS_BAI kỳ tuần → dạng dòng parseSpin_ */
function weekPostChecks_() {
  return readRows_(SH.LSBAI, H_LSBAI).filter((r) => r[LB['Loại kỳ']] === 'Tuần' && String(r[LB['Nguồn hạng']]).indexOf(RANK_SPIN) === 0 &&
    r[LB['KW chính']] !== '' && r[LB['Ngày check hạng']] !== '' && r[LB['Hạng']] !== '')
    .map((r) => {
      const out = String(r[LB['Hạng']]) === '>100';
      return { kw: String(r[LB['KW chính']]), pos: out ? null : num_(r[LB['Hạng']]), out: out, date: ymdOf_(r[LB['Ngày check hạng']]), url: String(r[LB['URL đang rank']] || ''), week: r[LB['Mã kỳ']] };
    }).filter((r) => r.date);
}

/** Hạng của 1 bài: Spin theo KW chính (kỳ từ mốc) hoặc Ahrefs (kỳ trước mốc) → { pos, src, kw, date, url } */
function rankOf_(e, a, spinRank, rankMap, hasAh) {
  if (!spinRank) return { pos: hasAh && a.topPos ? a.topPos : null, src: hasAh && a.topPos ? RANK_AHREFS : '', kw: '', date: '', url: '' };
  const kw = String(e.name || '').trim();
  const r = kw ? rankMap[nh_(kw)] : null;
  if (!r) return { pos: null, src: RANK_NOT_CHECKED, kw: kw, date: '', url: '' };
  const out = r.out || !(r.pos > 0);
  return { pos: out ? '>100' : r.pos, src: r.week ? RANK_SPIN + ' (từ tuần ' + r.week + ')' : RANK_SPIN, kw: kw, date: r.date, url: out ? '' : r.url };
}

/** Ghi hạng vào 1 dòng LS_BAI */
function setRank_(row, rk) {
  row[LB['Hạng']] = rk.pos === null ? '' : rk.pos;
  row[LB['Nguồn hạng']] = rk.src; row[LB['KW chính']] = rk.kw; row[LB['Ngày check hạng']] = rk.date; row[LB['URL đang rank']] = rk.url;
}

/** Dòng LS_KW của 1 kỳ từ RAW_SPIN + KW_FOLLOW_LIST */
function buildKwRows_(p, cfg, now, spin) {
  const pick = spin && spin.ok ? pickSpin_(spin.rows, p) : { map: {}, dates: [], window: spinWindow_(p) };
  // Kỳ tháng: KW không có lần check phù hợp trong RAW_SPIN → lấy từ các lần check đã ghi ở LS_KW kỳ tuần (cùng rule tháng)
  const weekPick = p.type === 'Tháng' ? pickSpin_(weekChecks_(), p).map : {};
  let wrongUrl = 0, notRank = 0, notChecked = 0, fromWeek = 0;
  const rows = readKwList_().map((kw) => {
    let r = pick.map[nh_(kw.kw)];
    if (!r && weekPick[nh_(kw.kw)]) { r = weekPick[nh_(kw.kw)]; fromWeek++; }
    let st;
    if (!r) { st = 'Chưa check trong kỳ'; notChecked++; }
    else if (r.out || !(r.pos > 0)) { st = 'Ngoài Top 100'; notRank++; }
    else if (!kw.target) st = 'Chưa có URL mục tiêu';
    else if (keyOf_(kw.target, cfg.news) === keyOf_(r.url, cfg.news)) st = 'Đúng URL';
    else { st = 'Sai URL'; wrongUrl++; }
    const row = new Array(H_LSKW.length).fill('');
    row[LK['Loại kỳ']] = p.type; row[LK['Mã kỳ']] = p.code; row[LK['Từ ngày']] = p.start; row[LK['Đến ngày']] = p.end;
    row[LK['Từ khóa']] = kw.kw; row[LK['Volume']] = kw.vol; row[LK['URL mục tiêu']] = kw.target;
    if (r) { row[LK['Hạng']] = r.out || !(r.pos > 0) ? '>100' : r.pos; row[LK['URL đang rank']] = r.out ? '' : r.url; row[LK['Ngày check']] = r.date; row[LK['Nguồn']] = r.week ? 'Spin editor (từ tuần ' + r.week + ')' : 'Spin editor'; }
    row[LK['Tình trạng URL']] = st; row[LK['Cập nhật lúc']] = now;
    return row;
  });
  return { rows: rows, pick: pick, wrongUrl: wrongUrl, notRank: notRank, notChecked: notChecked, fromWeek: fromWeek };
}

/** Các lần check Spin đã ghi trong LS_KW của kỳ tuần → cùng dạng dòng parseSpin_ (kèm mã tuần nguồn) */
function weekChecks_() {
  return readRows_(SH.LSKW, H_LSKW).filter((r) => r[LK['Loại kỳ']] === 'Tuần' && r[LK['Ngày check']] !== '' && r[LK['Hạng']] !== '')
    .map((r) => {
      const out = String(r[LK['Hạng']]) === '>100';
      return { kw: String(r[LK['Từ khóa']]), pos: out ? null : num_(r[LK['Hạng']]), out: out, date: ymdOf_(r[LK['Ngày check']]), url: String(r[LK['URL đang rank']] || ''), week: r[LK['Mã kỳ']] };
    }).filter((r) => r.date);
}

/** Lịch sử hạng theo khóa bài (cùng loại kỳ, bỏ kỳ đang chạy), sắp theo Đến ngày tăng dần */
function readRankHistory_(type, code) {
  const out = {};
  readRows_(SH.LSBAI, H_LSBAI).forEach((r) => {
    if (r[LB['Loại kỳ']] !== type || r[LB['Mã kỳ']] === code) return;
    (out[r[LB['Khóa bài']]] = out[r[LB['Khóa bài']]] || []).push({ end: ymdOf_(r[LB['Đến ngày']]), rank: r[LB['Hạng']] });
  });
  Object.keys(out).forEach((k) => out[k].sort((a, b) => (a.end < b.end ? -1 : 1)));
  return out;
}

/** Lần đăng gần nhất (tới ngày end) của mỗi khóa bài, từ BAI_DANG */
function latestEvents_(end) {
  const out = {};
  readRows_(SH.BAI, H_BAI).forEach((r) => {
    const d = ymdOf_(r[B['Ngày xuất bản']]), k = r[B['Khóa bài']];
    if (!d || d > end) return;
    if (!out[k] || out[k].date < d) out[k] = { key: k, type: String(r[B['Type']]), goal: String(r[B['Goal']]), name: String(r[B['Tên bài (Keywords)']]), date: d };
  });
  return out;
}

/**
 * Dựng lại BAI_DANG: mỗi lần đăng bài trong file plan 1 dòng, số liệu lấy từ LS_BAI của KỲ MỚI NHẤT
 * (kỳ có Đến ngày lớn nhất trong LS_TONG; bằng nhau ưu tiên Tuần). Không cần RAW → chạy nhanh, gọi sau mọi lần ghi.
 */
function buildBaiDang_(plan, cfg) {
  const tong = readRows_(SH.LSTONG, H_LSTONG);
  let lt = null;
  tong.forEach((r) => {
    const e = ymdOf_(r[LT['Đến ngày']]);
    if (!e) return;
    if (!lt || e > lt.end || (e === lt.end && r[LT['Loại kỳ']] === 'Tuần' && lt.type !== 'Tuần')) lt = { end: e, type: r[LT['Loại kỳ']], start: ymdOf_(r[LT['Từ ngày']]) };
  });
  if (!lt) { writeAll_(SH.BAI, H_BAI, []); return { rows: 0, p: { code: '', label: 'chưa có kỳ' }, inPeriod: 0 }; }
  const p = period_(lt.type, lt.start);
  const web = tong.find((r) => r[LT['Mã kỳ']] === p.code && r[LT['Phạm vi']] === SCOPE_WEB) || [];
  const hasGsc = web[LT['Nguồn traffic']] !== SRC_NO_GSC;
  const hasAh = !(web[LT['KW Top 3']] === '' && web[LT['KW Top 100']] === '');
  const ls = {};
  readRows_(SH.LSBAI, H_LSBAI).forEach((r) => { if (r[LB['Loại kỳ']] === p.type && r[LB['Mã kỳ']] === p.code) ls[r[LB['Khóa bài']]] = r; });
  const history = readRankHistory_(p.type, p.code);
  const rows = plan.events.map((e) => {
    const inRange = e.date <= p.end;
    const l = ls[e.key];
    const a = l ? lsView_(l) : { clicks: hasGsc ? 0 : '', leads: 0, topPos: null };
    const x = evalEvent_(e, a, history, cfg, inRange);
    const row = new Array(H_BAI.length).fill('');
    row[B['Mã đăng']] = e.key + '|' + e.date + '|' + e.type; row[B['Khóa bài']] = e.key; row[B['URL']] = e.url;
    row[B['Tên bài (Keywords)']] = e.name; row[B['Type']] = e.type; row[B['Pillar']] = e.pillar; row[B['Nhóm']] = e.nhom;
    row[B['Goal']] = e.goal; row[B['PIC']] = e.pic; row[B['Người giao']] = e.giao; row[B['Ngày xuất bản']] = e.date;
    row[B['Dòng plan']] = e.row; row[B['Kỳ tính']] = p.code;
    const rsrc = l ? String(l[LB['Nguồn hạng']] || '') : '';
    row[B['Hạng trước Audit']] = x.before; row[B['Hạng kỳ này']] = x.cur === null ? (inRange ? (rsrc === RANK_NOT_CHECKED ? RANK_NOT_CHECKED : NO_DATA) : '') : x.cur;
    row[B['Δ hạng']] = x.delta; row[B['Cảnh báo']] = x.flags.join(', ');
    if (inRange) {
      row[B['Nguồn hạng']] = rsrc; row[B['URL đang rank']] = l ? l[LB['URL đang rank']] : '';
      row[B['Top KW (Ahrefs)']] = l && hasAh ? l[LB['Top KW (Ahrefs)']] : '';
      row[B['Traffic kỳ']] = !hasGsc ? '' : (l ? num_(l[LB['Traffic']]) : 0);
      row[B['Leads kỳ']] = l ? num_(l[LB['Leads']]) : 0; row[B['Gross kỳ']] = l ? num_(l[LB['Gross']]) : 0; row[B['Đơn kỳ']] = l ? num_(l[LB['Đơn online']]) : 0;
    }
    return row;
  }).sort((x, y) => (x[B['Ngày xuất bản']] < y[B['Ngày xuất bản']] ? 1 : x[B['Ngày xuất bản']] > y[B['Ngày xuất bản']] ? -1 : 0));
  writeAll_(SH.BAI, H_BAI, rows);
  return { rows: rows.length, p: p, inPeriod: plan.events.filter((e) => e.date >= p.start && e.date <= p.end).length };
}

/** Menu 📋 Dựng lại BAI_DANG — đọc file plan + LS_BAI, không cần RAW. Báo số dòng đọc được để soát. */
function dungLaiBaiDang() {
  const ui = SpreadsheetApp.getUi();
  try {
    const cfg = readCfg_();
    const plan = readPlan_(cfg);
    const r = buildBaiDang_(plan, cfg);
    try { buildTongHop_(); } catch (e) { /* bỏ qua */ }
    appendRows_(SH.LOG, H_LOG, [[nowText_(), '', r.p.code, '📋 Dựng lại BAI_DANG', r.rows + ' dòng · bài trong kỳ ' + r.inPeriod + ' · dòng plan có URL: ' + plan.urlRows +
      (plan.badDate.length ? ' · ngày không đọc được: ' + plan.badDate.length : '') + (plan.missingCols.length ? ' · thiếu cột: ' + plan.missingCols.join(', ') : '')]]);
    ui.alert('📋 Đã dựng lại BAI_DANG',
      '• File plan, tab "' + cfg.planTab + '": ' + plan.urlRows + ' dòng có URL xuất bản → ' + plan.events.length + ' lần đăng có Ngày xuất bản\n' +
      (plan.badDate.length ? '• ' + plan.badDate.length + ' dòng Ngày xuất bản không đọc được (dòng plan: ' + plan.badDate.slice(0, 20).join(', ') + ')\n' : '') +
      (plan.missingCols.length ? '• Không thấy cột: ' + plan.missingCols.join(', ') + ' (để trống)\n' : '• Đủ cột, gồm "Người giao"\n') +
      '• Số liệu theo kỳ mới nhất: ' + r.p.label + ' — bài đăng trong kỳ: ' + r.inPeriod + '\n' +
      '• BAI_DANG: ' + r.rows + ' dòng', ui.ButtonSet.OK);
  } catch (err) {
    logError_(err);
    ui.alert('❌ Lỗi', String(err && err.message ? err.message : err), ui.ButtonSet.OK);
  }
}

// =====================================================================
//  10. BẢN SAO RAW TRÊN DRIVE
// =====================================================================
/** Copy 6 tab RAW sang file "RAW <mã kỳ> — <nhãn>" trong ARCHIVE_FOLDER (chạy lại cùng kỳ → ghi đè). Trả về link. */
function archiveRaw_(p, now, cfg) {
  const ss = SpreadsheetApp.getActive();
  const dest = archiveFile_(p);
  const info = dest.getSheetByName('INFO') || dest.insertSheet('INFO', 0);
  dest.getSheets().forEach((sh) => { if (sh.getName() !== 'INFO') dest.deleteSheet(sh); });
  info.clear();
  const gd = readGscDates_();
  writeInfo_(dest, {
    'Loại kỳ': p.type, 'Mã kỳ': p.code, 'Từ ngày': vn_(p.start), 'Đến ngày': vn_(p.end), 'Lưu lúc': now, 'File data': ss.getUrl(),
    'Khoảng ngày GSC': gd.from ? vn_(gd.from) + ' → ' + vn_(gd.to) : 'Không có (bỏ qua)',
    'Ngày export Ahrefs': cfg.ahDate ? vn_(cfg.ahDate) : 'Không có (bỏ qua)',
    'Ghi chú': 'Bản sao các tab RAW dùng để chạy kỳ này. Không sửa.'
  });
  RAW_TABS.forEach((n) => { const s = ss.getSheetByName(n); if (s) s.copyTo(dest).setName(n); });
  return dest.getUrl();
}

/** Chỉ thay các tab RAW được chọn trong file lưu trữ của kỳ + cập nhật INFO */
function archiveTabs_(p, tabs, info) {
  const ss = SpreadsheetApp.getActive();
  const dest = archiveFile_(p);
  if (!dest.getSheetByName('INFO')) dest.insertSheet('INFO', 0);
  tabs.forEach((n) => {
    const old = dest.getSheetByName(n);
    if (old) dest.deleteSheet(old);
    const s = ss.getSheetByName(n);
    if (s) s.copyTo(dest).setName(n);
  });
  dest.getSheets().forEach((sh) => { if (sh.getName() !== 'INFO' && RAW_TABS.indexOf(sh.getName()) < 0) dest.deleteSheet(sh); });
  writeInfo_(dest, info);
  return dest.getUrl();
}

function archiveFile_(p) {
  const folder = archiveFolder_();
  const name = 'RAW ' + p.code + ' — ' + p.label;
  const it = folder.getFilesByName(name);
  if (it.hasNext()) return SpreadsheetApp.open(it.next());
  const dest = SpreadsheetApp.create(name);
  DriveApp.getFileById(dest.getId()).moveTo(folder);
  return dest;
}

function archiveFolder_() {
  const file = DriveApp.getFileById(SpreadsheetApp.getActive().getId());
  const parents = file.getParents();
  const parent = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  const it = parent.getFoldersByName(ARCHIVE_FOLDER);
  return it.hasNext() ? it.next() : parent.createFolder(ARCHIVE_FOLDER);
}

/** Ghi / cập nhật cặp khóa – giá trị vào tab INFO của file lưu trữ */
function writeInfo_(dest, kv) {
  const sh = dest.getSheetByName('INFO');
  const n = sh.getLastRow();
  const cur = n ? sh.getRange(1, 1, n, 2).getValues() : [];
  Object.keys(kv).forEach((k) => {
    const i = cur.findIndex((r) => String(r[0]).trim() === k);
    if (i > -1) cur[i][1] = kv[k]; else cur.push([k, kv[k]]);
  });
  if (cur.length) sh.getRange(1, 1, cur.length, 2).setValues(cur);
  sh.getRange(1, 1, Math.max(cur.length, 1), 1).setFontWeight('bold');
  sh.setColumnWidth(1, 170); sh.setColumnWidth(2, 520);
}

function readInfo_(dest) {
  const sh = dest.getSheetByName('INFO');
  const out = {};
  if (sh && sh.getLastRow() > 0) sh.getRange(1, 1, sh.getLastRow(), 2).getValues().forEach((r) => { out[String(r[0]).trim()] = r[1]; });
  return out;
}

// =====================================================================
//  11. ĐỌC FILE PLAN
// =====================================================================
/**
 * Lấy bài khi cột "URL xuất bản" có link VÀ cột "Ngày xuất bản" có ngày. Không xét Trạng thái.
 * Ô URL là chữ gắn link → lấy link thật; URL dạng /duong-dan → thêm https://fpt.vn.
 * Ô ngày trống → bỏ qua (chưa đăng); có giá trị mà không đọc được → badDate (ghi LOG).
 */
function readPlan_(cfg) {
  if (PLAN_CACHE) return PLAN_CACHE;
  let src;
  try { src = SpreadsheetApp.openById(cfg.planId); }
  catch (e) { throw new Error('Không mở được file plan (ID: ' + cfg.planId + '). Kiểm tra ID ở CONFIG và quyền truy cập của tài khoản đang chạy script.'); }
  const sh = src.getSheetByName(cfg.planTab);
  if (!sh) throw new Error('File plan không có tab "' + cfg.planTab + '".');
  const hr = cfg.planHead;
  const head = sh.getRange(hr, 1, 1, sh.getLastColumn()).getDisplayValues()[0].map(nh_);
  const idx = {}, missingCols = [];
  Object.keys(PLAN_COLS).forEach((k) => { idx[k] = head.indexOf(PLAN_COLS[k]); if (idx[k] < 0) missingCols.push(PLAN_COLS[k]); });
  const missReq = PLAN_REQUIRED.filter((k) => idx[k] < 0).map((k) => PLAN_COLS[k]);
  if (missReq.length) throw new Error('Tab "' + cfg.planTab + '" dòng ' + hr + ' thiếu cột: ' + missReq.join(', ') + '. Kiểm tra "' + K.PLAN_HEAD + '" ở CONFIG.');
  const lastRow = sh.getLastRow();
  if (lastRow <= hr) return { events: [], badDate: [], missingCols: missingCols, urlRows: 0 };
  const width = Math.max.apply(null, Object.keys(idx).map((k) => idx[k])) + 1;
  const v = sh.getRange(hr + 1, 1, lastRow - hr, width).getValues();
  const get = (r, k) => (idx[k] < 0 ? '' : String(r[idx[k]] === null ? '' : r[idx[k]]).trim());

  const looksUrl = (x) => /^(https?:\/\/|www\.|fpt\.vn|\/)/i.test(x);
  let links = null;
  if (v.some((r) => { const x = get(r, 'url'); return x && !looksUrl(x); })) {
    links = sh.getRange(hr + 1, idx.url + 1, lastRow - hr, 1).getRichTextValues().map((x) => {
      const rt = x[0];
      if (!rt) return '';
      if (rt.getLinkUrl()) return rt.getLinkUrl();
      const run = rt.getRuns().find((u) => u.getLinkUrl());
      return run ? run.getLinkUrl() : '';
    });
  }
  const events = [], badDate = [];
  let urlRows = 0;
  v.forEach((r, i) => {
    let url = get(r, 'url');
    if (!url) return;
    urlRows++;
    if (!looksUrl(url) && links && links[i]) url = String(links[i]).trim();
    if (url.charAt(0) === '/') url = 'https://fpt.vn' + url;
    const rawDate = r[idx.date];
    const date = ymdOf_(rawDate);
    if (!date) { if (String(rawDate === null ? '' : rawDate).trim()) badDate.push(hr + 1 + i); return; }
    events.push({
      row: hr + 1 + i, url: url, key: keyOf_(url, cfg.news), date: date,
      name: get(r, 'kw'), type: get(r, 'type'), pillar: get(r, 'pillar'), nhom: get(r, 'nhom'),
      goal: get(r, 'goal'), pic: get(r, 'pic'), giao: get(r, 'giao')
    });
  });
  return { events: events, badDate: badDate, missingCols: missingCols, urlRows: urlRows };
}

// =====================================================================
//  12. ĐỌC TAB RAW
// =====================================================================
/** Giá trị 1 tab RAW (hoặc từ bản lưu khi đang chạy lại). null = chưa dán */
function rawValues_(name) {
  let v;
  if (RAW_SRC) v = RAW_SRC.tabs[name];
  else {
    const sh = SpreadsheetApp.getActive().getSheetByName(name);
    v = sh && sh.getLastRow() > 0 ? sh.getDataRange().getValues() : null;
  }
  if (!v || !v.length || String(v[0][0]).indexOf('(Dán dữ liệu') === 0) return null;
  return v;
}

/** Tab RAW không có dữ liệu (RAW_GSC chỉ xét cột A → F, cột H:I là ô ngày) */
function rawEmpty_(name) {
  const v = rawValues_(name);
  if (!v) return true;
  const maxC = name === SH.GSC ? GSC_DATA_COLS : Infinity;
  return !v.some((r) => r.some((c, i) => i < maxC && String(c).trim() !== ''));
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
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Trang"/"Page" và "Lượt nhấp"/"Clicks".', rows: [] };
  const rows = [];
  for (let r = hr + 1; r < v.length; r++) {
    const url = String(v[r][cU] || '').trim();
    if (url) rows.push({ url: url, clicks: num_(v[r][cC]), impr: cI > -1 ? num_(v[r][cI]) : 0 });
  }
  return { ok: true, rows: rows };
}

/** File Power BI: dòng bộ lọc (Order + khoảng ngày tháng/ngày/năm), bảng Final Url | Tổng */
function parsePbi_(name) {
  const v = rawValues_(name);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [], total: 0 };
  let order = null, from = null, endIncl = null;
  for (let r = 0; r < Math.min(3, v.length); r++) {
    v[r].forEach((cell) => {
      const s = String(cell || '').normalize('NFC');
      const mo = s.match(/KPI\s*Tổng\s*Order\s*là\s*(\d+)/i);
      if (mo) order = Number(mo[1]);
      const md = s.match(/sau\s+(\d{1,2})\/(\d{1,2})\/(\d{4})\s+và\s+trước\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/i);
      if (md) {
        from = iso_(Date.UTC(+md[3], +md[1] - 1, +md[2]));
        endIncl = iso_(Date.UTC(+md[6], +md[4] - 1, +md[5]) - 86400000); // "trước" ngày này → lùi 1 ngày
      }
    });
  }
  let hr = -1, cU = -1, cT = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    if (row.indexOf('final url') > -1 && row.indexOf('tổng') > -1) { hr = r; cU = row.indexOf('final url'); cT = row.indexOf('tổng'); break; }
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Final Url" và "Tổng".', rows: [], total: 0 };
  const rows = []; let total = 0;
  for (let r = hr + 1; r < v.length; r++) {
    const url = String(v[r][cU] || '').trim();
    const val = num_(v[r][cT]);
    if ((!url && !val) || /^(total|tổng)$/i.test(url)) continue;
    total += val;
    if (url) rows.push({ url: url, val: val });
  }
  return { ok: true, rows: rows, total: total, order: order, from: from, endIncl: endIncl };
}

function parseAhrefs_() {
  const v = rawValues_(SH.AHREFS);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [] };
  let hr = -1, cK = -1, cP = -1, cU = -1, cT = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const k = row.indexOf('keyword');
    if (k < 0) continue;
    const cur = (h) => !/(previous|change|prev)/.test(h);
    cP = row.findIndex((h) => /position/.test(h) && cur(h));
    cU = row.findIndex((h) => /url/.test(h) && cur(h));
    cT = row.findIndex((h) => /traffic/.test(h) && cur(h) && !/value/.test(h));
    hr = r; cK = k; break;
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Keyword".', rows: [] };
  if (cP < 0 || cU < 0) return { ok: false, error: 'thiếu cột Position hoặc URL.', rows: [] };
  const rows = [];
  for (let r = hr + 1; r < v.length; r++) {
    const kw = String(v[r][cK] || '').trim();
    if (kw) rows.push({ kw: kw, pos: num_(v[r][cP]), url: String(v[r][cU] || '').trim(), traffic: cT > -1 ? num_(v[r][cT]) : 0 });
  }
  return { ok: true, rows: rows };
}

/** Spin editor: Từ khóa | Vị trí (">100" = ngoài top 100) | … | Ngày cập nhật | Liên kết hiển thị */
function parseSpin_(name) {
  const v = rawValues_(name || SH.SPIN);
  if (!v) return { ok: false, error: 'chưa dán dữ liệu', rows: [], dates: [] };
  let hr = -1, cK = -1, cP = -1, cD = -1, cL = -1;
  for (let r = 0; r < Math.min(15, v.length); r++) {
    const row = v[r].map(nh_);
    const k = row.indexOf('từ khóa') > -1 ? row.indexOf('từ khóa') : row.indexOf('từ khoá');
    if (k > -1 && row.indexOf('vị trí') > -1) { hr = r; cK = k; cP = row.indexOf('vị trí'); cD = row.indexOf('ngày cập nhật'); cL = row.indexOf('liên kết hiển thị'); break; }
  }
  if (hr < 0) return { ok: false, error: 'không thấy dòng tiêu đề có cột "Từ khóa" và "Vị trí"', rows: [], dates: [] };
  if (cD < 0) return { ok: false, error: 'thiếu cột "Ngày cập nhật"', rows: [], dates: [] };
  const rows = [], dset = {};
  for (let r = hr + 1; r < v.length; r++) {
    const kw = String(v[r][cK] || '').trim();
    const date = ymdOf_(v[r][cD]);
    if (!kw || !date || nh_(kw) === 'từ khóa') continue; // dòng nhóm / trống / tiêu đề lặp khi dán nhiều lần
    const rawPos = String(v[r][cP] === null ? '' : v[r][cP]).trim();
    const out = /^>|ngoài|không|n\/a/i.test(rawPos) || rawPos === '' || rawPos === '0';
    rows.push({ kw: kw, pos: out ? null : num_(rawPos), out: out, date: date, url: cL > -1 ? String(v[r][cL] || '').trim() : '' });
    dset[date] = 1;
  }
  return { ok: true, rows: rows, dates: Object.keys(dset).sort() };
}

/**
 * Khung ngày check Spin của 1 kỳ (chọn riêng cho từng từ khóa):
 *  Tuần (CN → T7): check từ T3 tuần đó → T2 tuần sau, lấy lần MUỘN nhất
 *  Tháng: 1) đúng ngày cuối tháng → 2) lần GẦN nhất sau đó (≤ SPIN_MONTH_MAX_DAYS ngày)
 *         → 3) không có thì lần MUỘN nhất trong tháng
 */
function spinWindow_(p) {
  if (p.type === 'Tháng') return { from: p.start, to: addDays_(p.end, SPIN_MONTH_MAX_DAYS), end: p.end, mode: 'month' };
  return { from: addDays_(p.start, 2), to: addDays_(p.end, 2), mode: 'week' };
}
function spinWindowText_(w) {
  return w.mode === 'week' ? vn_(w.from) + ' → ' + vn_(w.to) + ' (lấy lần muộn nhất)'
    : 'ngày cuối tháng ' + vn_(w.end) + ' → lần gần nhất tới ' + vn_(w.to) + ' → lần muộn nhất trong tháng từ ' + vn_(w.from);
}
function pickSpin_(rows, p) {
  const w = spinWindow_(p);
  const map = {}, used = {};
  // Tháng: lần từ cuối tháng trở đi luôn thắng lần trong tháng; cùng nhóm thì sau cuối tháng lấy sớm nhất, trong tháng lấy muộn nhất
  const better = (r, cur) => {
    if (w.mode === 'week') return r.date > cur.date;
    const ra = r.date >= w.end, ca = cur.date >= w.end;
    if (ra !== ca) return ra;
    return ra ? r.date < cur.date : r.date > cur.date;
  };
  rows.forEach((r) => {
    if (r.date < w.from || r.date > w.to) return;
    const k = nh_(r.kw), cur = map[k];
    if (!cur || better(r, cur)) map[k] = r;
  });
  Object.keys(map).forEach((k) => { used[map[k].date] = 1; });
  return { map: map, dates: Object.keys(used).sort(), window: w };
}

function readKwList_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.KWL);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues()
    .filter((r) => String(r[0]).trim())
    .map((r) => ({ kw: String(r[0]).trim(), vol: r[1], target: String(r[2] || '').trim() }));
}

// =====================================================================
//  13. GHI DỮ LIỆU
// =====================================================================
/** Tab có dòng tiêu đề đúng bản hiện tại. Tiêu đề khác thì chỉ ghi lại dòng 1 — KHÔNG xóa dữ liệu */
function sheetWithHeader_(name, headers) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.setTabColor(COLOR.tabHist); }
  const cur = sh.getLastRow() ? sh.getRange(1, 1, 1, headers.length).getValues()[0].map(String) : [];
  if (cur.join('|') !== headers.join('|')) sh.getRange(1, 1, 1, headers.length).setValues([headers]);
  styleHeader_(sh, headers.length);
  return sh;
}

function readRows_(name, headers) {
  const sh = SpreadsheetApp.getActive().getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, headers.length).getValues();
}

/** Xóa các dòng cùng Loại kỳ + Mã kỳ rồi ghi dòng mới. Sắp: Tuần trước Tháng, mới nhất lên đầu */
function replacePeriod_(name, headers, p, newRows) {
  const sh = sheetWithHeader_(name, headers);
  const n = sh.getLastRow() - 1;
  const keep = n > 0 ? sh.getRange(2, 1, n, headers.length).getValues().filter((r) => !(r[0] === p.type && r[1] === p.code)) : [];
  const all = keep.concat(newRows)
    .map((r, i) => ({ r: r, t: r[0] === 'Tuần' ? 0 : 1, d: ymdOf_(r[2]), i: i }))
    .sort((a, b) => (a.t !== b.t ? a.t - b.t : (a.d > b.d ? -1 : a.d < b.d ? 1 : a.i - b.i)))
    .map((x) => x.r);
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

function logError_(err) {
  try { appendRows_(SH.LOG, H_LOG, [[nowText_(), '', '', 'LỖI', String(err && err.stack ? err.stack : err)]]); } catch (e) { /* bỏ qua */ }
}

// =====================================================================
//  14. CONFIG + KỲ
// =====================================================================
function readCfg_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  if (!sh) throw new Error('Chưa có tab CONFIG. Chạy menu ⚙️ Thiết lập file trước.');
  const m = readCfgMap_(sh);
  const start = ymdOf_(m[K.START]);
  if (!start) throw new Error('CONFIG: "' + K.START + '" chưa đúng định dạng ngày.');
  const ov = (x) => (x === '' || x === null || x === undefined ? '' : num_(x));
  return {
    type: String(m[K.TYPE] || '').trim() === 'Tháng' ? 'Tháng' : 'Tuần', start: start,
    planId: String(m[K.PLAN_ID] || DEFAULT_PLAN_ID).trim(), planTab: String(m[K.PLAN_TAB] || 'PLAN CONTENT').trim(),
    planHead: Number(m[K.PLAN_HEAD]) || 8,
    tTraffic: num_(m[K.T_TRAFFIC]) || 500, tRank: num_(m[K.T_RANK]) || 5,
    news: String(m[K.NEWS] || '/tin-tuc/').trim().toLowerCase(),
    ovWeb: ov(m[K.OV_WEB]), ovNews: ov(m[K.OV_NEWS]),
    ahLag: m[K.AH_LAG] === '' || m[K.AH_LAG] === undefined ? 3 : num_(m[K.AH_LAG]),
    ahDate: RAW_SRC ? RAW_SRC.ahDate : ymdOf_(m[K.AH_DATE]),
    spinBaiFrom: ymdOf_(m[K.SPIN_BAI_FROM]) || DEFAULT_SPIN_BAI_FROM
  };
}

function readCfgMap_(sh) {
  const m = {};
  if (!sh || sh.getLastRow() < 1) return m;
  sh.getRange(1, 1, sh.getLastRow(), 2).getValues().forEach((r) => { const k = String(r[0]).trim(); if (k) m[k] = r[1]; });
  return m;
}

function cfgRow_(sh, label) {
  const v = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]).trim() === label) return i + 1;
  return -1;
}

/** Tự nhận kỳ từ bộ lọc ngày của 3 file Power BI: phải cùng khoảng ngày, đúng 1 tuần CN → T7 hoặc trọn 1 tháng */
function detectPeriod_() {
  const got = [];
  for (const name of [SH.LEADS, SH.GROSS, SH.ONLINE]) {
    const r = parsePbi_(name);
    if (!r.ok) return { ok: false, error: name + ': ' + r.error };
    if (!r.from || !r.endIncl) return { ok: false, error: name + ': không đọc được dòng bộ lọc ngày ("Date vào hoặc sau … và trước …"). Dán nguyên file kể cả dòng "Bộ lọc được áp dụng".' };
    got.push({ name: name, from: r.from, to: r.endIncl });
  }
  if (got.some((g) => g.from !== got[0].from || g.to !== got[0].to)) {
    return { ok: false, error: '3 file Power BI không cùng khoảng ngày:\n' + got.map((g) => '• ' + g.name + ': ' + vn_(g.from) + ' → ' + vn_(g.to)).join('\n') };
  }
  const from = got[0].from, to = got[0].to;
  const fd = new Date(from + 'T00:00:00Z'), td = new Date(to + 'T00:00:00Z');
  const days = Math.round((td - fd) / 86400000) + 1;
  if (days === 7 && fd.getUTCDay() === 0) return { ok: true, p: period_('Tuần', from) };
  if (from.slice(8) === '01' && to === iso_(Date.UTC(fd.getUTCFullYear(), fd.getUTCMonth() + 1, 0))) return { ok: true, p: period_('Tháng', from) };
  return { ok: false, error: 'Khoảng ngày trong file Power BI là ' + vn_(from) + ' → ' + vn_(to) + ' (' + days + ' ngày) — không phải 1 tuần CN → T7 hay trọn 1 tháng.' };
}

/** Tuần: lùi về Chủ nhật, kết thúc Thứ 7. Tháng: 01 → cuối tháng. Ngày dạng yyyy-MM-dd */
function period_(type, startYmd) {
  const [y, m, d] = startYmd.split('-').map(Number);
  let s, e;
  if (type === 'Tháng') { s = Date.UTC(y, m - 1, 1); e = Date.UTC(y, m, 0); }
  else { const t = new Date(Date.UTC(y, m - 1, d)); s = t.getTime() - t.getUTCDay() * 86400000; e = s + 6 * 86400000; }
  const S = iso_(s), E = iso_(e);
  return {
    type: type, start: S, end: E, adjusted: S !== startYmd,
    code: type === 'Tháng' ? 'M' + S.slice(0, 7) : 'W' + S,
    label: type === 'Tháng' ? 'Tháng ' + S.slice(5, 7) + '/' + S.slice(0, 4) : 'Tuần ' + vn_(S) + ' → ' + vn_(E)
  };
}

function setCfgPeriod_(p) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  sh.getRange(cfgRow_(sh, K.TYPE), 2).setValue(p.type);
  const [y, m, d] = p.start.split('-').map(Number);
  sh.getRange(cfgRow_(sh, K.START), 2).setValue(new Date(y, m - 1, d));
  refreshPeriodCells_();
}

function refreshPeriodCells_() {
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  const m = readCfgMap_(sh);
  const start = ymdOf_(m[K.START]);
  const rEnd = cfgRow_(sh, K.END), rCode = cfgRow_(sh, K.CODE);
  if (rEnd < 0 || rCode < 0) return;
  if (!start) { sh.getRange(rEnd, 2).setValue(''); sh.getRange(rCode, 2).setValue(''); return; }
  const p = period_(String(m[K.TYPE]).trim() === 'Tháng' ? 'Tháng' : 'Tuần', start);
  sh.getRange(rEnd, 2).setValue(vn_(p.end) + (p.adjusted ? '  (đã chỉnh ngày bắt đầu về ' + vn_(p.start) + ')' : ''));
  sh.getRange(rCode, 2).setValue(p.code);
}

function periodExists_(p) {
  return readRows_(SH.LSTONG, H_LSTONG).some((r) => r[LT['Loại kỳ']] === p.type && r[LT['Mã kỳ']] === p.code);
}

function periodCodes_() {
  const s = {};
  readRows_(SH.LSTONG, H_LSTONG).forEach((r) => { if (r[LT['Mã kỳ']]) s[r[LT['Mã kỳ']]] = 1; });
  return Object.keys(s).sort();
}

function readGscDates_() {
  if (RAW_SRC) return RAW_SRC.gsc;
  const sh = SpreadsheetApp.getActive().getSheetByName(SH.GSC);
  if (!sh) return { from: '', to: '' };
  return { from: ymdOf_(sh.getRange(GSC_DATE.from).getValue()), to: ymdOf_(sh.getRange(GSC_DATE.to).getValue()) };
}

/** Chạy xong xóa ô ngày GSC + Ahrefs để kỳ sau không dùng nhầm */
function clearRunDates_() { clearGscDates_(); clearAhDate_(); }
function clearGscDates_() {
  const g = SpreadsheetApp.getActive().getSheetByName(SH.GSC);
  if (g) { g.getRange(GSC_DATE.from).clearContent(); g.getRange(GSC_DATE.to).clearContent(); }
}
function clearAhDate_() {
  const c = SpreadsheetApp.getActive().getSheetByName(SH.CONFIG);
  const r = c ? cfgRow_(c, K.AH_DATE) : -1;
  if (r > 0) c.getRange(r, 2).clearContent();
}

function lastSunday_() {
  const ymd = Utilities.formatDate(new Date(), tz_(), 'yyyy-MM-dd').split('-').map(Number);
  const t = new Date(Date.UTC(ymd[0], ymd[1] - 1, ymd[2]));
  const s = iso_(t.getTime() - (t.getUTCDay() + 7) * 86400000).split('-').map(Number);
  return new Date(s[0], s[1] - 1, s[2]);
}

// =====================================================================
//  15. TIỆN ÍCH
// =====================================================================
function tz_() { return SpreadsheetApp.getActive().getSpreadsheetTimeZone() || 'Asia/Ho_Chi_Minh'; }
function nowText_() { return Utilities.formatDate(new Date(), tz_(), 'dd/MM/yyyy HH:mm'); }
function toast_(msg, sec) { try { SpreadsheetApp.getActive().toast(msg, 'Báo cáo SEO', sec || 30); } catch (e) { /* bỏ qua */ } }
function iso_(ms) { return new Date(ms).toISOString().slice(0, 10); }
function addDays_(ymd, n) { return iso_(Date.parse(ymd + 'T00:00:00Z') + n * 86400000); }
function pad_(n) { return ('0' + n).slice(-2); }
function vn_(ymd) { return ymd ? ymd.slice(8, 10) + '/' + ymd.slice(5, 7) + '/' + ymd.slice(0, 4) : ''; }
function round1_(x) { return Math.round(x * 10) / 10; }
function fmtN_(x) { return Number(x || 0).toLocaleString('vi-VN'); }
function isAudit_(type) { return /audit/i.test(String(type || '')); }
function isNews_(u, cfg) { return normUrl_(u).indexOf(cfg.news) > -1; }
function esc_(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function btn_(id, text, disabled) {
  return '<button id="' + id + '" style="background:#FFC700;border:1px solid #C98600;border-radius:999px;padding:8px 18px;font-weight:bold;cursor:pointer"' + (disabled ? ' disabled' : '') + '>' + text + '</button>';
}
function btnClose_() {
  return '<button onclick="google.script.host.close()" style="background:#fff;border:1px solid #EAD6A0;border-radius:999px;padding:8px 14px;cursor:pointer">Đóng</button>';
}

/** Chuỗi tiêu đề: chuẩn Unicode NFC (file export hay ở dạng NFD), gộp khoảng trắng, chữ thường */
function nh_(h) { return String(h === null || h === undefined ? '' : h).normalize('NFC').replace(/\s+/g, ' ').trim().toLowerCase(); }

/** Ngày → yyyy-MM-dd. Nhận: ô ngày, dd/MM/yyyy, yyyy-MM-dd, yyyy/MM/dd, số ngày kiểu Sheets */
function ymdOf_(v) {
  if (v instanceof Date && !isNaN(v)) return Utilities.formatDate(v, tz_(), 'yyyy-MM-dd');
  if (typeof v === 'number') return v > 30000 && v < 80000 ? iso_(Date.UTC(1899, 11, 30) + Math.round(v) * 86400000) : '';
  const s = String(v || '').trim();
  let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
  if (m) return m[3] + '-' + pad_(m[2]) + '-' + pad_(m[1]);
  m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if (m) return m[1] + '-' + pad_(m[2]) + '-' + pad_(m[3]);
  return '';
}

/** Số từ ô: hiểu "3.510", "3,510", "1,75", "-" */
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
  return s.replace(/^https?:\/\//, '').replace(/^www\./, '').split('#')[0].split('?')[0].replace(/\/+$/, '');
}

/** Khóa bài: URL tin tức có đuôi -<ID>.html → "tin-tuc#<ID>"; còn lại = URL chuẩn hóa */
function keyOf_(u, newsDir) {
  const n = normUrl_(u);
  if (!n) return '';
  if (n.indexOf((newsDir || '/tin-tuc/').toLowerCase()) > -1) {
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
  sh.getRange(1, 1, 1, n).setFontWeight('bold').setBackground(COLOR.head).setFontColor(COLOR.ink).setVerticalAlignment('middle').setWrap(true);
  sh.setFrozenRows(1);
  sh.setRowHeight(1, 32);
}
