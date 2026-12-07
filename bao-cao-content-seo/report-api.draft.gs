/**
 * ============================================================
 * DRAFT — Apps Script Web App cho trang "Báo cáo Content SEO"
 * (bao-cao-content-seo/index.html)
 * ============================================================
 * CHƯA DEPLOY. Đây là bản nháp để t review trước khi tự deploy.
 *
 * Mục đích: đọc trực tiếp Google Sheet "[DATA] BÁO CÁO CONTENT SEO -
 * FPT.VN" và trả JSON đúng y hệt format của data.mock.json (đã demo ở
 * trang bao-cao-content-seo/index.html) để trang web lấy dữ liệu qua
 * fetch(), không cần đổi gì ở frontend.
 *
 * ⚠️ QUAN TRỌNG — SHEET NÀY ĐÃ CÓ SẴN 1 APPS SCRIPT KHÁC (script đẩy
 * data qua Supabase cho trang "Báo cáo Content SEO" cũ). Nếu dán file
 * này vào CHUNG project với script đó, có thể trùng tên hàm/biến toàn
 * cục (Apps Script không có "module", mọi file .gs trong 1 project
 * dùng chung 1 namespace) -> code cũ bị đè/lỗi ngầm, rất khó phát
 * hiện. Để tránh hoàn toàn rủi ro này, t đã:
 *   (a) Đổi hết tên biến/hàm trong file này thành tiền tố riêng
 *       SEORPT_ / seoRpt... (xem danh sách bên dưới) — không còn
 *       trùng với tên generic như SHEET_ID, pad2_, readConfig_... nữa.
 *   (b) Khuyến nghị MẠNH: tạo một project Apps Script ĐỘC LẬP (không
 *       gắn vào Sheet) để dán code này, thay vì "Tiện ích mở rộng ->
 *       Apps Script" ngay trong Sheet (cách đó sẽ bỏ vào CHUNG project
 *       với script cũ). Code dưới đây dùng SpreadsheetApp.openById(),
 *       KHÔNG cần script phải gắn (bound) vào Sheet nên chạy độc lập
 *       vẫn đọc đúng dữ liệu — không mất gì khi tách riêng.
 *
 * Cách dùng (project ĐỘC LẬP — khuyến nghị):
 *  1. Vào https://script.google.com/ -> New project (KHÔNG mở từ trong
 *     Sheet) -> đặt tên vd "SEO Report API" -> xoá code mẫu, dán toàn
 *     bộ file này vào.
 *  2. Chạy thử hàm seoRptTestBuildPayload() (nút Run, chọn đúng hàm
 *     này) -> lần đầu sẽ xin cấp quyền đọc Google Sheet, chọn đúng tài
 *     khoản Google đang có quyền mở Sheet "[DATA] BÁO CÁO CONTENT SEO
 *     - FPT.VN" -> xem Logger (View > Logs) có ra JSON hợp lý không.
 *  3. Deploy -> New deployment -> Type: Web app.
 *       - Execute as: Me
 *       - Who has access: Anyone (để trang web fetch được) — quyền
 *         xem báo cáo vẫn được chặn ở FRONTEND bằng check role=admin
 *         qua Supabase, không phải ở tầng Apps Script này.
 *  4. Copy URL .../exec, dán vào biến DATA_URL trong index.html
 *     (thay './data.mock.json' bằng URL này).
 *  5. Mở lại trang (bỏ ?admin=1 khi đã có đăng nhập Supabase Admin
 *     thật) để kiểm tra số liệu khớp với TONG_HOP.
 *
 * (Nếu vẫn muốn gộp vào CHUNG project với script cũ cho tiện quản lý
 * 1 chỗ: mở script cũ trước, Ctrl+F tìm xem có hàm "doGet" nào chưa —
 * đây là tên BẮT BUỘC theo quy ước Web App của Apps Script nên KHÔNG
 * đổi tên được; nếu script cũ đã có doGet cho việc khác, 2 project
 * tách riêng là cách duy nhất an toàn, không gộp chung được.)
 *
 * LƯU Ý KHÁC trước khi deploy:
 *  - Tên cột ở CONFIG mình giả định là 2 cột (tên cấu hình / giá trị).
 *    Nếu sheet CONFIG của anh có layout khác, sửa lại hàm seoRptReadConfig_().
 *  - Nếu Người giao trong BAI_DANG có thêm người thứ 3/4 sau này,
 *    không cần sửa gì ở đây — code tự gom theo mọi giá trị thực tế có
 *    trong cột, không hard-code danh sách 2 người.
 *  - Nếu tốc độ chậm (sheet càng nhiều dòng), có thể thêm
 *    CacheService để cache JSON vài phút — code mẫu để ở cuối file.
 * ============================================================
 */

var SEORPT_SHEET_ID = '1Cwkfwxd8MdljPtJ_YcW22rIBHW-wKT0t5Ez9lnZuhxM';

var SEORPT_SHEETS = {
  LS_TONG: 'LS_TONG',
  BAI_DANG: 'BAI_DANG',
  LS_BAI: 'LS_BAI',
  LS_KW: 'LS_KW',
  CONFIG: 'CONFIG'
};

function doGet(e) {
  var payload = seoRptBuildPayload_();
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Hàm chạy thử trong Apps Script editor (Run > seoRptTestBuildPayload) để
 *  xem log JSON trước khi deploy, không cần publish Web App. */
function seoRptTestBuildPayload() {
  var payload = seoRptBuildPayload_();
  Logger.log(JSON.stringify(payload, null, 1).slice(0, 4000));
}

function seoRptBuildPayload_() {
  var ss = SpreadsheetApp.openById(SEORPT_SHEET_ID);
  var config = seoRptReadConfig_(ss);

  var lsTongRows = seoRptSheetToObjects_(ss, SEORPT_SHEETS.LS_TONG);
  var periodInfo = seoRptPickPeriods_(lsTongRows);
  var current = periodInfo.current;
  var prev = periodInfo.prev;
  var newPeriods = periodInfo.newPeriods;

  var baiDangRows = seoRptSheetToObjects_(ss, SEORPT_SHEETS.BAI_DANG);
  var lsBaiRows = seoRptSheetToObjects_(ss, SEORPT_SHEETS.LS_BAI);
  var lsKwRows = seoRptSheetToObjects_(ss, SEORPT_SHEETS.LS_KW);

  var curAgg = seoRptBuildPosts_(baiDangRows, lsBaiRows, current.maKy, current.tuNgay, current.denNgay);
  var prevAgg = seoRptBuildPosts_(baiDangRows, lsBaiRows, prev.maKy, prev.tuNgay, prev.denNgay);

  var kwFollowCur = seoRptBuildKwFollow_(lsKwRows, current.maKy);
  var kwFollowPrev = seoRptBuildKwFollow_(lsKwRows, prev.maKy);

  var payload = {
    period: { code: current.maKy, label: current.label, from: current.from, to: current.to },
    prevPeriod: { code: prev.maKy, label: prev.label, from: prev.from, to: prev.to },
    website: { cur: current.website, prev: prev.website },
    news: { cur: current.news, prev: prev.news },
    posts: {
      cur: { count: curAgg.rawCount, new: curAgg.rawNew, audit: curAgg.rawAudit, traffic: curAgg.rawTraffic, leads: curAgg.rawLeads },
      prev: { count: prevAgg.rawCount, new: prevAgg.rawNew, audit: prevAgg.rawAudit, traffic: prevAgg.rawTraffic, leads: prevAgg.rawLeads }
    },
    kwFollow: { cur: kwFollowCur, prev: kwFollowPrev },
    postsByGroup: curAgg.byGroup,
    postsByManager: curAgg.byManager,
    postRankBucket: curAgg.rankBucket,
    config: config,
    newPeriods: newPeriods,
    posts92: curAgg.posts,
    kwFollow57: seoRptBuildKwFollowList_(lsKwRows, current.maKy),
    generatedAt: new Date().toISOString(),
    sheetId: SEORPT_SHEET_ID
  };

  return payload;
}

/* ============================================================
   Đọc sheet thành mảng object (row 1 = header, trim khoảng trắng)
   ============================================================ */
function seoRptSheetToObjects_(ss, sheetName) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error('Không tìm thấy sheet: ' + sheetName);
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var isEmpty = row.every(function (c) { return c === '' || c === null; });
    if (isEmpty) continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      if (headers[c]) obj[headers[c]] = row[c];
    }
    out.push(obj);
  }
  return out;
}

/* ============================================================
   CONFIG: giả định 2 cột đầu là (tên cấu hình, giá trị).
   Sửa lại nếu layout thật khác.
   ============================================================ */
function seoRptReadConfig_(ss) {
  var sheet = ss.getSheetByName(SEORPT_SHEETS.CONFIG);
  var cfg = { trafficAlertThreshold: 500, rankDeltaThreshold: 5, newsFolder: '/tin-tuc/' };
  if (!sheet) return cfg;
  var values = sheet.getDataRange().getValues();
  for (var r = 0; r < values.length; r++) {
    var key = String(values[r][0] || '').toLowerCase();
    var val = values[r][1];
    if (!key) continue;
    if (key.indexOf('ngưỡng traffic') !== -1 || key.indexOf('nguong traffic') !== -1) {
      cfg.trafficAlertThreshold = Number(val) || cfg.trafficAlertThreshold;
    } else if (key.indexOf('đổi hạng') !== -1 || key.indexOf('doi hang') !== -1 || key.indexOf('bậc') !== -1) {
      cfg.rankDeltaThreshold = Number(val) || cfg.rankDeltaThreshold;
    } else if (key.indexOf('thư mục tin tức') !== -1 || key.indexOf('thu muc tin tuc') !== -1) {
      cfg.newsFolder = String(val || cfg.newsFolder);
    }
  }
  return cfg;
}

/* ============================================================
   LS_TONG -> xác định kỳ hiện tại (có đủ dữ liệu Ahrefs) + kỳ trước
   + các kỳ mới chưa đủ Ahrefs (newPeriods, chỉ overview)
   ============================================================ */
function seoRptPickPeriods_(lsTongRows) {
  // Gom theo Mã kỳ -> { website: row, news: row }
  var byCode = {};
  lsTongRows.forEach(function (row) {
    var code = String(row['Mã kỳ'] || '').trim();
    if (!code) return;
    if (!byCode[code]) byCode[code] = { maKy: code, loaiKy: row['Loại kỳ'], tuNgay: row['Từ ngày'], denNgay: row['Đến ngày'] };
    var scope = String(row['Phạm vi'] || '').trim();
    var vals = {
      traffic: Number(row['Traffic']) || 0,
      leads: Number(row['Leads']) || 0,
      gross: Number(row['Gross']) || 0,
      don: Number(row['Đơn online']) || 0,
      kwTop3: row['KW Top 3'],
      kwTop10: row['KW Top 10'],
      kwTop100: row['KW Top 100']
    };
    if (scope === 'Toàn website') byCode[code].website = vals;
    else if (scope === 'Trang tin tức') byCode[code].news = vals;
  });

  var periods = Object.keys(byCode).map(function (k) { return byCode[k]; });
  // Sắp xếp theo Đến ngày giảm dần (kỳ mới nhất lên đầu)
  periods.sort(function (a, b) { return seoRptToDateVal_(b.denNgay) - seoRptToDateVal_(a.denNgay); });

  function hasAhrefs(p) {
    return p.website && p.website.kwTop3 !== '' && p.website.kwTop3 != null;
  }

  var currentIdx = -1;
  for (var i = 0; i < periods.length; i++) {
    if (hasAhrefs(periods[i])) { currentIdx = i; break; }
  }
  if (currentIdx === -1) throw new Error('Không tìm thấy kỳ nào có đủ dữ liệu Ahrefs trong LS_TONG');
  var current = periods[currentIdx];

  var prevIdx = -1;
  for (var j = currentIdx + 1; j < periods.length; j++) {
    if (periods[j].loaiKy === current.loaiKy) { prevIdx = j; break; }
  }
  if (prevIdx === -1) throw new Error('Không tìm thấy kỳ trước (cùng Loại kỳ) để so sánh');
  var prev = periods[prevIdx];

  function toLabel(p) {
    var from = seoRptFormatDM_(p.tuNgay), to = seoRptFormatDM_(p.denNgay);
    var label = p.loaiKy === 'Tháng'
      ? 'Tháng ' + seoRptFormatMY_(p.tuNgay)
      : (from + ' – ' + to + '/' + seoRptYearOf_(p.denNgay));
    return { code: p.maKy, maKy: p.maKy, label: label, from: from, to: to, loaiKy: p.loaiKy, tuNgay: p.tuNgay, denNgay: p.denNgay,
      website: p.website || {traffic:0,leads:0,gross:0,don:0,kwTop3:0,kwTop10:0,kwTop100:0},
      news: p.news || {traffic:0,leads:0,gross:0,don:0,kwTop3:0,kwTop10:0,kwTop100:0} };
  }

  var currentOut = toLabel(current);
  var prevOut = toLabel(prev);

  // newPeriods: mọi kỳ khác current/prev -> chỉ lấy overview (không có Ahrefs)
  var newPeriods = {};
  periods.forEach(function (p) {
    if (p.maKy === current.maKy || p.maKy === prev.maKy) return;
    var from = seoRptFormatDM_(p.tuNgay), to = seoRptFormatDM_(p.denNgay);
    var label = p.loaiKy === 'Tháng' ? 'Tháng ' + seoRptFormatMY_(p.tuNgay) : (from + ' – ' + to + '/' + seoRptYearOf_(p.denNgay));
    newPeriods[p.maKy] = {
      label: label, from: from, to: to,
      website: { traffic: (p.website||{}).traffic||0, leads: (p.website||{}).leads||0, gross: (p.website||{}).gross||0, don: (p.website||{}).don||0 },
      news: { traffic: (p.news||{}).traffic||0, leads: (p.news||{}).leads||0, gross: (p.news||{}).gross||0, don: (p.news||{}).don||0 }
    };
  });

  return { current: currentOut, prev: prevOut, newPeriods: newPeriods };
}

/* ============================================================
   BAI_DANG (roster) + LS_BAI (số liệu lịch sử đúng theo từng kỳ)
   -> posts92 (đã dedup theo Khóa bài) + các tổng hợp group/manager/
   rank + tổng RAW (chưa dedup, dùng cho thẻ "Số bài đăng" khớp
   TONG_HOP — xem ghi chú methodology ở đầu file)
   ============================================================ */
function seoRptBuildPosts_(baiDangRows, lsBaiRows, maKy, tuNgay, denNgay) {
  var tFrom = seoRptToDateVal_(tuNgay), tTo = seoRptToDateVal_(denNgay);

  // LS_BAI index theo (Mã kỳ + Khóa bài) để tra cứu số liệu đúng-kỳ
  var lsBaiIndex = {};
  lsBaiRows.forEach(function (row) {
    if (String(row['Mã kỳ']) !== String(maKy)) return;
    var key = String(row['Khóa bài'] || '').trim();
    if (key) lsBaiIndex[key] = row;
  });

  // Roster RAW: mọi dòng BAI_DANG có Ngày xuất bản nằm trong kỳ (chưa dedup)
  var rawRows = baiDangRows.filter(function (row) {
    var d = seoRptToDateVal_(row['Ngày xuất bản']);
    return d >= tFrom && d <= tTo;
  });

  // Đếm count/new/audit trên TOÀN BỘ dòng raw (94 dòng, kể cả Khóa bài trùng
  // nếu có xuất bản lại trong kỳ) — khớp cách TONG_HOP đếm "Số bài đăng".
  var rawCount = rawRows.length, rawNew = 0, rawAudit = 0;
  rawRows.forEach(function (row) {
    if (row['Type'] === 'New') rawNew++; else if (row['Type'] === 'Audit') rawAudit++;
  });
  // Traffic/leads/gross/don thì phải cộng trên danh sách ĐÃ DEDUP theo Khóa bài
  // (tính ở dưới, biến `posts`) — vì LS_BAI chỉ có 1 dòng số liệu cho mỗi
  // (Khóa bài, Mã kỳ), nếu cộng trên rawRows mà 1 Khóa bài xuất hiện 2 dòng thì
  // traffic/leads của dòng đó bị CỘNG TRÙNG 2 LẦN -> sai số so với TONG_HOP.

  // Dedup theo Khóa bài -> dùng cho bảng chi tiết + breakdown nhóm/quản lý/rank
  var seen = {};
  var dedupRows = [];
  rawRows.forEach(function (row) {
    var key = String(row['Khóa bài'] || '').trim();
    if (!key) { dedupRows.push(row); return; }
    if (!seen[key]) { seen[key] = true; dedupRows.push(row); }
  });

  var posts = dedupRows.map(function (row) {
    var key = String(row['Khóa bài'] || '').trim();
    var ls = lsBaiIndex[key];
    return {
      title: row['Tên bài (Keywords)'] || row['Tên bài'] || '',
      url: row['URL'] || '',
      group: row['Nhóm'] || '',
      type: row['Type'] || '',
      pic: row['PIC'] || '',
      nhanSu: row['Người giao'] || '',
      traffic: ls ? (Number(ls['Traffic']) || 0) : 0,
      leads: ls ? (Number(ls['Leads']) || 0) : 0,
      gross: ls ? (Number(ls['Gross']) || 0) : 0,
      don: ls ? (Number(ls['Đơn online']) || 0) : 0,
      rank: ls && ls['Hạng'] !== '' && ls['Hạng'] != null ? Number(ls['Hạng']) : null,
      rankBefore: ls && ls['Hạng trước Audit'] !== '' && ls['Hạng trước Audit'] != null ? Number(ls['Hạng trước Audit']) : null,
      goal: row['Goal'] || ''
    };
  });

  // Aggregate theo nhóm
  var groupMap = {};
  posts.forEach(function (p) {
    var k = p.group || '—';
    if (!groupMap[k]) groupMap[k] = { group: k, count: 0, traffic: 0, leads: 0, gross: 0, don: 0 };
    groupMap[k].count++; groupMap[k].traffic += p.traffic; groupMap[k].leads += p.leads; groupMap[k].gross += p.gross; groupMap[k].don += p.don;
  });
  var byGroup = Object.keys(groupMap).map(function (k) { return groupMap[k]; }).sort(function (a, b) { return b.traffic - a.traffic; });

  // Aggregate theo quản lý (Người giao) — tự động theo giá trị thực tế có trong data
  var mgrMap = {};
  posts.forEach(function (p) {
    var k = p.nhanSu || '—';
    if (!mgrMap[k]) mgrMap[k] = { nhanSu: k, count: 0, traffic: 0, leads: 0, gross: 0, don: 0 };
    mgrMap[k].count++; mgrMap[k].traffic += p.traffic; mgrMap[k].leads += p.leads; mgrMap[k].gross += p.gross; mgrMap[k].don += p.don;
  });
  var byManager = Object.keys(mgrMap).map(function (k) { return mgrMap[k]; }).sort(function (a, b) { return b.traffic - a.traffic; });

  // Rank bucket
  var rankBucket = { top3: 0, top10: 0, unranked: 0 };
  posts.forEach(function (p) {
    if (p.rank == null) rankBucket.unranked++;
    else if (p.rank <= 3) rankBucket.top3++;
    else if (p.rank <= 10) rankBucket.top10++;
    else rankBucket.unranked++;
  });

  // Traffic/leads tổng của posts.cur/posts.prev = cộng trên danh sách ĐÃ DEDUP
  // (biến `posts`), không phải trên rawRows — xem ghi chú ở trên.
  var rawTraffic = 0, rawLeads = 0;
  posts.forEach(function (p) { rawTraffic += p.traffic; rawLeads += p.leads; });

  return {
    posts: posts, byGroup: byGroup, byManager: byManager, rankBucket: rankBucket,
    rawCount: rawCount, rawNew: rawNew, rawAudit: rawAudit, rawTraffic: rawTraffic, rawLeads: rawLeads
  };
}

/* ============================================================
   LS_KW -> kwFollow tổng hợp (cur/prev) + danh sách 57 từ khoá
   ============================================================ */
function seoRptBuildKwFollow_(lsKwRows, maKy) {
  var rows = lsKwRows.filter(function (row) { return String(row['Mã kỳ']) === String(maKy); });
  var total = rows.length, top3 = 0, top10 = 0, saiUrl = 0;
  rows.forEach(function (row) {
    var rank = row['Hạng'];
    if (rank !== '' && rank != null) {
      if (Number(rank) <= 3) top3++;
      if (Number(rank) <= 10) top10++;
    }
    if (String(row['Tình trạng URL'] || '').toLowerCase().indexOf('sai') !== -1) saiUrl++;
  });
  return { total: total, top3: top3, top10: top10, saiUrl: saiUrl };
}

function seoRptBuildKwFollowList_(lsKwRows, maKy) {
  return lsKwRows.filter(function (row) { return String(row['Mã kỳ']) === String(maKy); })
    .map(function (row) {
      return {
        kw: row['Từ khóa'] || '',
        vol: Number(row['Volume']) || 0,
        rank: row['Hạng'] !== '' && row['Hạng'] != null ? Number(row['Hạng']) : null,
        rankPrev: null, // TODO: nếu cần rankPrev thật, tra thêm kỳ liền trước trong LS_KW theo Từ khóa
        status: row['Tình trạng URL'] || ''
      };
    });
}

/* ============================================================
   Helpers ngày tháng
   ============================================================ */
function seoRptToDateVal_(v) {
  if (v instanceof Date) return v.getTime();
  var d = new Date(v);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}
function seoRptFormatDM_(v) {
  var d = (v instanceof Date) ? v : new Date(v);
  if (isNaN(d.getTime())) return '';
  return seoRptPad2_(d.getDate()) + '/' + seoRptPad2_(d.getMonth() + 1);
}
function seoRptFormatMY_(v) {
  var d = (v instanceof Date) ? v : new Date(v);
  if (isNaN(d.getTime())) return '';
  return seoRptPad2_(d.getMonth() + 1) + '/' + d.getFullYear();
}
function seoRptYearOf_(v) {
  var d = (v instanceof Date) ? v : new Date(v);
  return isNaN(d.getTime()) ? '' : d.getFullYear();
}
function seoRptPad2_(n) { return (n < 10 ? '0' : '') + n; }

/* ============================================================
   (Tuỳ chọn) Cache JSON 5 phút để đỡ phải đọc lại sheet mỗi lần
   trang web mở — chỉ bật nếu thấy tải chậm. Để bật: thay TOÀN BỘ
   hàm doGet() ở trên bằng đúng bản này (seoRptDoGetCached_ trả sẵn
   chuỗi JSON, không bọc JSON.stringify thêm lần nữa):

   function doGet(e) {
     return ContentService.createTextOutput(seoRptDoGetCached_())
       .setMimeType(ContentService.MimeType.JSON);
   }
   ============================================================ */
function seoRptDoGetCached_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('seo_report_payload');
  if (cached) return cached;
  var payload = JSON.stringify(seoRptBuildPayload_());
  cache.put('seo_report_payload', payload, 300); // 5 phút
  return payload;
}
