/* ============================================================
   DEMO v13 — Báo cáo Content SEO fpt.vn
   100% số liệu THẬT. Dùng ĐÚNG hệ component thật của app:
   .stat-row.stat-row-pipeline/.stat-card/.stat-icon (card màu phẳng + gloss),
   .donut/.mini-donut (conic-gradient) — không tự chế màu/kiểu card mới.

   v13: TOÀN BỘ trang giờ đi theo đúng 1 kỳ đang chọn ở bộ lọc trên
   cùng (selectedPeriodCode) — kể cả "Theo quản lý" và mục 1-5, trước
   đây cố định ở 1 kỳ duy nhất vì backend chỉ tính roster chi tiết cho
   kỳ đó. Giờ backend (report-api.draft.gs bản mới) tính roster/
   ranking/KW follow chi tiết cho MỌI kỳ có trong LS_TONG, nên không
   còn khái niệm "kỳ cố định" nữa — đổi "Kỳ xem" là đổi toàn bộ trang.
   ============================================================ */

function fmtN(n){ return (n==null) ? '—' : Number(n).toLocaleString('vi-VN'); }
function pct(a,b){ return b ? (a/b*100) : 0; }
function deltaPct(cur,prev){ return prev ? ((cur-prev)/prev*100) : 0; }
function absPct(p){ return Math.abs(p).toFixed(1) + '%'; }
function fmtPct(p){ return (p>=0?'+':'') + p.toFixed(1) + '%'; }

// y hệt hàm deltaHtml thật của app (giữ nguyên format câu chữ/class)
function deltaHtml(cur, prev, unit){
  if(prev===0 && cur===0) return `<div class="delta">Không đổi so với kỳ trước</div>`;
  if(prev===0) return `<div class="delta up">▲ mới so với kỳ trước</div>`;
  const p = Math.round(((cur-prev)/prev)*100);
  const cls = p>0?'up':p<0?'down':'';
  const arrow = p>0?'▲':p<0?'▼':'—';
  return `<div class="delta ${cls}">${arrow} ${Math.abs(p)}% so với kỳ trước${unit?` (${fmtN(prev)}${unit})`:` (${fmtN(prev)})`}</div>`;
}

const R = REAL;

// Danh sách kỳ (mới nhất trước) + dữ liệu chi tiết từng kỳ — tất cả lấy
// thẳng từ payload, không hard-code mã kỳ/nhãn kỳ ở frontend nữa.
const PERIODS = R.periods || [];
const PERIOD_DATA = R.periodsDetail || {};
const MANAGERS = R.managers || [];
let selectedPeriodCode = R.currentPeriodCode;
let selectedManager = ''; // '' = tất cả quản lý

function pd(code){ return PERIOD_DATA[code]; }

function newsShareOf(news, website){
  return {
    traffic: pct(news.traffic, website.traffic),
    leads: pct(news.leads, website.leads),
    gross: pct(news.gross, website.gross),
    don: pct(news.don, website.don),
    kwTop3: pct(news.kwTop3, website.kwTop3),
    kwTop10: pct(news.kwTop10, website.kwTop10),
  };
}
function newsShareForCode(code){
  const d = pd(code);
  return {
    cur: newsShareOf(d.news, d.website),
    prev: d.prevNews ? newsShareOf(d.prevNews, d.prevWebsite) : null
  };
}

/* ---------- icon set: ưu tiên tái dùng icon thật của app, thêm vài icon
   chỉ-số riêng cho SEO (traffic/leads/gross/đơn online...) theo đúng style
   (line icon, stroke=currentColor, stroke-width 2, viewBox 24) ---------- */
function iconTasks(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="15" width="7" height="7" rx="1.5"/><rect x="14" y="15" width="7" height="7" rx="1.5"/></svg>`; }
function iconWarningSmall(){ return `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>`; }
function iconSend(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg>`; }
function iconEye(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`; }
function iconCheckCircle(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/></svg>`; }
function iconTraffic(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>`; }
function iconLeads(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 7a3 3 0 1 1 0 6"/><path d="M21 20c0-2.6-1.7-4.8-4-5.6"/></svg>`; }
function iconCart(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1.3"/><circle cx="18" cy="21" r="1.3"/><path d="M2.5 3h2l2.8 12.6a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 2-1.5L21 8H6"/></svg>`; }
function iconDoc(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>`; }
function iconGlobe(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/></svg>`; }

/* ============================================================
   Stat card — ĐÚNG class thật: .stat-row.stat-row-pipeline > .stat-card
   (nền màu phẳng theo các token --st-x và --accent qua :has(.value.xxx), icon vuông bo
   góc trắng, lớp gloss chéo) — không phải card trắng tự chế.
   ============================================================ */
function statCard(o){
  const deltaBlock = o.noCompare ? '' : ((o.prev==null) ? `<div class="delta">Chưa có dữ liệu kỳ trước để so sánh</div>` : deltaHtml(o.cur, o.prev, o.unit));
  return `<div class="stat-card">
    <div class="stat-icon">${o.icon}</div>
    <div class="stat-body">
      <div class="label">${escapeHtml(o.label)}</div>
      <div class="value ${o.cls} num">${fmtN(o.value)}</div>
      ${deltaBlock}
      ${o.caption?`<div class="stat-caption">${o.caption}</div>`:''}
    </div>
  </div>`;
}
function statRow(cardsHtml){ return `<div class="stat-row stat-row-pipeline">${cardsHtml}</div>`; }

/* ============================================================
   Donut — ĐÚNG kỹ thuật conic-gradient thật của app (.donut/.mini-donut),
   không phải SVG tự vẽ.
   ============================================================ */
function conicStops(segments){
  const total = Math.max(1, segments.reduce((s,x)=>s+x.val,0));
  let acc = 0;
  const parts = segments.filter(s=>s.val>0).map(s=>{
    const from = acc/total*100; acc += s.val; const to = acc/total*100;
    return `${s.color} ${from.toFixed(2)}% ${to.toFixed(2)}%`;
  });
  return parts.join(', ') || 'var(--border) 0% 100%';
}
function donutBig(segments, legendItems){
  return `<div class="donut-row">
    <div class="donut" style="background:conic-gradient(${conicStops(segments)});"></div>
    <div class="donut-legend">${legendItems.map(it=>`<div class="donut-legend-item"><i style="background:${it.color}"></i>${escapeHtml(it.label)}<b class="num">${it.val}</b></div>`).join('')}</div>
  </div>`;
}
function donutMini(segments, legendItems){
  return `<div class="mini-donut-panel">
    <div class="mini-donut" style="background:conic-gradient(${conicStops(segments)});"></div>
    <div class="mini-donut-legend">${legendItems.map(it=>`<div class="mini-donut-legend-item"><i style="background:${it.color}"></i>${escapeHtml(it.label)}<b class="num">${it.val}</b></div>`).join('')}</div>
  </div>`;
}

// danh sách xếp hạng gọn — không track/gridline, nhãn không in đậm
// item.pct (tuỳ chọn): hiện thêm % bên dưới giá trị (vd % trên tổng traffic)
function rankList(items, opts){
  opts = opts||{};
  const cls = 'rank-list' + (opts.scroll ? ' scroll' : '');
  return `<div class="${cls}">${items.map((it,i)=>`
    <div class="rank-row">
      <div class="rank-idx">${i+1}</div>
      <div class="rank-label" title="${escapeHtml(it.label)}">${escapeHtml(it.label)}</div>
      ${it.sub?`<div class="rank-sub">${escapeHtml(it.sub)}</div>`:''}
      <div class="rank-val">${fmtN(it.val)}${opts.suffix||''}${it.pct!=null?`<span class="rank-val-note">${it.pct.toFixed(1)}%</span>`:''}</div>
    </div>`).join('')}</div>`;
}

// danh sách "điểm nổi bật" — thay box bullet
function insightList(items){
  return `<div class="insight-list">${items.map(it=>`
    <div class="insight-row ${it.type}">
      <div class="insight-icon">${it.type==='good'?'✓':(it.type==='bad'?'!':'i')}</div>
      <div class="insight-body"><span class="insight-tag">${escapeHtml(it.tag)}</span>${it.text}</div>
    </div>`).join('')}</div>`;
}

/* ============================================================
   postAlertTags — CONFIG thật: ngưỡng traffic=500, chỉ Goal=Lead;
   ngưỡng đổi hạng = 5
   ============================================================ */
const SEO_HIGH_TRAFFIC_THRESHOLD = R.config.trafficAlertThreshold;
const SEO_RANK_DELTA_THRESHOLD = R.config.rankDeltaThreshold;
function postAlertTags(p){
  // v2.1: ưu tiên "Cảnh báo" do chính sheet tính sẵn (docs/RULES.md mục 8) —
  // gồm cả "Sai URL", "Rớt khỏi top 100", "Vào top 100" mà report không tự
  // suy ra được nếu chỉ có số Hạng (những trường hợp này Δ hạng để trống).
  // Chỉ tự tính lại (như trước) cho data CŨ chưa có cột "Cảnh báo" (kỳ chưa
  // chạy lại theo rule 2.1).
  if(p.serverWarnings && p.serverWarnings.length) return p.serverWarnings.slice();
  const tags = [];
  if((p.traffic||0) >= SEO_HIGH_TRAFFIC_THRESHOLD && (p.leads||0) === 0 && p.goal === 'Lead'){
    tags.push('Traffic cao, 0 lead');
  }
  if(p.rank!=null && p.rankBefore!=null){
    const d = p.rankBefore - p.rank;
    if(d <= -SEO_RANK_DELTA_THRESHOLD) tags.push('Rớt hạng');
    if(d >= SEO_RANK_DELTA_THRESHOLD) tags.push('Tăng hạng mạnh');
  }
  return tags;
}
// Danh sách bài (đã gắn tags cảnh báo) của 1 kỳ bất kỳ — tính lại mỗi lần
// gọi (dữ liệu chỉ vài chục-trăm bài/kỳ nên không cần cache).
function postsOfCode(code){
  const d = pd(code);
  const list = (d && d.postsList) || [];
  return list.map(p=>({...p, tags: postAlertTags(p)}));
}

/* ============================================================
   v13: mục "Theo quản lý" + mục 1-5 đi theo CẢ filter "Chọn kỳ" lẫn
   "Chọn quản lý" ở trên cùng (selectedPeriodCode + selectedManager).
   Các hàm dưới đây tính lại tổng/nhóm/rank-bucket trực tiếp từ danh
   sách bài của kỳ đang chọn cho đúng tập con đang chọn — không bịa,
   chỉ cộng dồn lại từ dữ liệu thật của kỳ đó.
   ============================================================ */
function scopedPosts(code, manager){
  const posts = postsOfCode(code);
  return manager ? posts.filter(p=>p.nhanSu===manager) : posts;
}
function aggByGroup(posts){
  const map = {};
  posts.forEach(p=>{
    const k = p.group || '—';
    if(!map[k]) map[k] = {group:k, count:0, traffic:0, leads:0, gross:0, don:0};
    map[k].count++; map[k].traffic += p.traffic||0; map[k].leads += p.leads||0; map[k].gross += p.gross||0; map[k].don += p.don||0;
  });
  return Object.values(map).sort((a,b)=>b.traffic-a.traffic);
}
function aggTotals(posts){
  const t = {count:posts.length, new:0, audit:0, traffic:0, leads:0, gross:0, don:0};
  posts.forEach(p=>{
    if(p.type==='New') t.new++; else if(p.type==='Audit') t.audit++;
    t.traffic += p.traffic||0; t.leads += p.leads||0; t.gross += p.gross||0; t.don += p.don||0;
  });
  return t;
}
function aggRankBucket(posts){
  const b = {top3:0, top10:0, unranked:0};
  posts.forEach(p=>{
    if(p.rank==null) b.unranked++;
    else if(p.rank<=3) b.top3++;
    else if(p.rank<=10) b.top10++;
    else b.unranked++;
  });
  return b;
}

/* ---------- Filter bar: chọn kỳ xem + chọn quản lý ---------- */
function renderFilterBar(){
  const weekOpts = PERIODS.filter(p=>p.type==='week').map(p=>
    `<option value="${p.code}" ${p.code===selectedPeriodCode?'selected':''}>${p.label}</option>`
  ).join('');
  const monthOpts = PERIODS.filter(p=>p.type==='month').map(p=>
    `<option value="${p.code}" ${p.code===selectedPeriodCode?'selected':''}>${p.label}</option>`
  ).join('');
  const managerOpts = MANAGERS.map(m=>`<option value="${escapeHtml(m)}" ${m===selectedManager?'selected':''}>${escapeHtml(m)}</option>`).join('');
  return `<div class="section-block" style="margin-top:0;">
    <div class="filter-row" style="align-items:flex-end;">
      <div class="field" style="flex:0 0 auto;min-width:190px;">
        <label>Kỳ xem — áp dụng cho toàn bộ báo cáo</label>
        <select class="seo-filter" id="f-topperiod" onchange="onPeriodChange(this)">
          <optgroup label="Tuần">${weekOpts}</optgroup>
          <optgroup label="Tháng">${monthOpts}</optgroup>
        </select>
      </div>
      <div class="field" style="flex:0 0 auto;min-width:190px;">
        <label>Quản lý — áp dụng mục "Theo quản lý" &amp; 1-5</label>
        <select class="seo-filter" id="f-topmanager" onchange="onManagerChange(this)">
          <option value="">Tất cả quản lý</option>
          ${managerOpts}
        </select>
      </div>
    </div>
    <div class="hint">Đổi "Kỳ xem" sẽ cập nhật toàn bộ báo cáo bên dưới theo đúng kỳ đó — kể cả danh sách bài, ranking, KW follow chi tiết.</div>
  </div>`;
}

/* ---------- Hero: Trang tin tức (theo kỳ đang chọn) ---------- */
function renderHeroNews(code){
  const d = pd(code);
  const share = newsShareOf(d.news, d.website);
  const sharePrev = d.prevNews ? newsShareOf(d.prevNews, d.prevWebsite) : null;
  const insights = d.prevNews ? [
    {type:'good', tag:'Điểm tốt·', text:`Traffic trang tin tức ${deltaPct(d.news.traffic,d.prevNews.traffic)>=0?'tăng':'giảm'} <b>${absPct(deltaPct(d.news.traffic,d.prevNews.traffic))}</b> so kỳ trước và đang chiếm <b>${share.traffic.toFixed(1)}%</b> traffic toàn website (kỳ trước: ${sharePrev.traffic.toFixed(1)}%).`},
    {type:'bad', tag:'Điểm nghẽn·', text:`Gross &amp; Đơn online từ tin tức gần như bằng 0 (${d.news.gross}/${d.news.don}) dù traffic chiếm ${share.traffic.toFixed(0)}% toàn site — chuyển đổi cuối chủ yếu đến từ trang khác, không phải content.`},
    {type:'info', tag:'Thông tin·', text:`Leads tin tức chỉ chiếm <b>${share.leads.toFixed(1)}%</b> leads toàn website, thấp hơn nhiều so với tỷ trọng traffic.`},
  ] : [
    {type:'info', tag:'Thông tin·', text:`Đây là kỳ sớm nhất file có số liệu nên chưa có kỳ trước đó để so sánh. Trang tin tức đang chiếm <b>${share.traffic.toFixed(1)}%</b> traffic và <b>${share.leads.toFixed(1)}%</b> leads toàn website trong kỳ này.`},
  ];
  return `
  <div class="hero-news-badge">★ TRỌNG TÂM BÁO CÁO</div>
  <div class="hero-news-title">Trang tin tức (/tin-tuc/) <span class="hint">— kỳ ${d.label}</span></div>
  ${statRow(
    statCard({label:'TRAFFIC', value:d.news.traffic, cur:d.news.traffic, prev:d.prevNews&&d.prevNews.traffic, cls:'accent', icon:iconTraffic(), caption:`${share.traffic.toFixed(1)}% toàn website`}) +
    statCard({label:'LEADS', value:d.news.leads, cur:d.news.leads, prev:d.prevNews&&d.prevNews.leads, cls:'st-assigned', icon:iconLeads(), caption:`${share.leads.toFixed(1)}% toàn website`}) +
    statCard({label:'GROSS', value:d.news.gross, cur:d.news.gross, prev:d.prevNews&&d.prevNews.gross, cls:'st-review', icon:iconCart(), caption:`${share.gross.toFixed(1)}% toàn website`}) +
    statCard({label:'ĐƠN ONLINE', value:d.news.don, cur:d.news.don, prev:d.prevNews&&d.prevNews.don, cls:'st-fixed', icon:iconCheckCircle(), caption:`${share.don.toFixed(1)}% toàn website`})
  )}
  <div class="hero-split">
    <div>${insightList(insights)}</div>
    ${donutBig(
      [{val:d.news.traffic, color:'var(--accent-strong)'}, {val:Math.max(0,d.website.traffic-d.news.traffic), color:'var(--border)'}],
      [{color:'var(--accent-strong)', label:'Trang tin tức', val: fmtN(d.news.traffic)}, {color:'var(--border)', label:'Phần còn lại', val: fmtN(Math.max(0,d.website.traffic-d.news.traffic))}]
    )}
  </div>`;
}

/* ---------- Tổng quan toàn website (theo kỳ đang chọn) ---------- */
function renderOverviewWebsite(code){
  const d = pd(code);
  return `<h3>Tổng quan — Toàn website <span class="hint">(kỳ ${d.label})</span></h3>
  ${statRow(
    statCard({label:'Traffic', value:d.website.traffic, cur:d.website.traffic, prev:d.prevWebsite&&d.prevWebsite.traffic, cls:'st-progress', icon:iconTraffic()}) +
    statCard({label:'Leads', value:d.website.leads, cur:d.website.leads, prev:d.prevWebsite&&d.prevWebsite.leads, cls:'st-assigned', icon:iconLeads()}) +
    statCard({label:'Gross', value:d.website.gross, cur:d.website.gross, prev:d.prevWebsite&&d.prevWebsite.gross, cls:'st-review', icon:iconCart()}) +
    statCard({label:'Đơn online', value:d.website.don, cur:d.website.don, prev:d.prevWebsite&&d.prevWebsite.don, cls:'st-fixed', icon:iconCheckCircle()})
  )}`;
}

/* ---------- Panel: Theo quản lý (Người giao) ----------
   Rule: phần nào không có dữ liệu thì ẩn hẳn, không hiện placeholder —
   nên hàm này tự bọc "section-block" trong chính nội dung trả về (thay
   vì để renderSeoReportV12() bọc sẵn một khối rỗng khi không có gì). */
function renderManagerPanel(code, manager){
  const d = pd(code);
  const posts = postsOfCode(code);
  const total = { count:posts.length, traffic:d.posts.traffic, leads:d.posts.leads, gross:0, don:0 };
  posts.forEach(p=>{ total.gross += p.gross||0; total.don += p.don||0; });

  if(!posts.length) return ''; // kỳ chưa có roster chi tiết -> ẩn hẳn mục "Theo quản lý"

  if(!manager){
    const byManager = d.byManager;
    if(!byManager.length) return '';
    const rows = byManager.map(m=>({label:m.nhanSu, val:m.traffic, pct:pct(m.traffic, total.traffic), sub:`${m.count} bài · ${m.leads} lead`}));
    const missing = MANAGERS.filter(m=>!byManager.some(x=>x.nhanSu===m));
    return `<div class="section-block">
      <h3>Theo quản lý <span class="hint">(Người giao — bài đăng trong kỳ ${d.label})</span></h3>
      ${rankList(rows, {suffix:' traffic'})}
      ${missing.length?`<div class="hint" style="margin-top:8px;">${missing.map(escapeHtml).join(', ')}: không phụ trách bài nào trong kỳ này.</div>`:''}
      ${insightList([
        {type:'info', tag:'Phân bổ·', text:`${byManager.length} quản lý phụ trách ${total.count} bài trong kỳ — <b>${byManager[0].nhanSu}</b> có traffic cao nhất (${fmtN(byManager[0].traffic)}, ${pct(byManager[0].traffic,total.traffic).toFixed(1)}% tổng).`},
      ])}
    </div>`;
  }

  const mine = posts.filter(p=>p.nhanSu===manager);
  if(!mine.length) return ''; // quản lý này không có bài nào trong kỳ -> ẩn hẳn
  const sumTraffic = mine.reduce((s,p)=>s+(p.traffic||0),0);
  const sumLeads = mine.reduce((s,p)=>s+(p.leads||0),0);
  const sumGross = mine.reduce((s,p)=>s+(p.gross||0),0);
  const sumDon = mine.reduce((s,p)=>s+(p.don||0),0);
  return `<div class="section-block">
    <h3>Theo quản lý <span class="hint">(Người giao — bài đăng trong kỳ ${d.label})</span></h3>
    ${statRow(
      statCard({label:'SỐ BÀI', value:mine.length, noCompare:true, cls:'accent', icon:iconDoc(), caption:`${pct(mine.length,total.count).toFixed(1)}% tổng ${total.count} bài`}) +
      statCard({label:'TRAFFIC', value:sumTraffic, noCompare:true, cls:'st-assigned', icon:iconTraffic(), caption:`${pct(sumTraffic,total.traffic).toFixed(1)}% tổng traffic`}) +
      statCard({label:'LEADS', value:sumLeads, noCompare:true, cls:'st-review', icon:iconLeads(), caption:`${pct(sumLeads,total.leads).toFixed(1)}% tổng leads`}) +
      statCard({label:'GROSS + ĐƠN', value:sumGross+sumDon, noCompare:true, cls:'st-fixed', icon:iconCart(), caption:`${sumGross} gross · ${sumDon} đơn online`})
    )}
    <div class="subhead">Các bài do ${escapeHtml(manager)} phụ trách (xếp theo traffic)</div>
    ${rankList(mine.slice().sort((a,b)=>b.traffic-a.traffic).map(p=>({label:p.title, val:p.traffic, sub:p.leads?`${p.leads} lead`:''})), {scroll: mine.length>10})}
    ${insightList([
      {type: pct(sumTraffic,total.traffic)>=pct(mine.length,total.count)?'good':'info', tag:'So với tổng·', text:`${escapeHtml(manager)} phụ trách <b>${pct(mine.length,total.count).toFixed(1)}%</b> số bài nhưng đóng góp <b>${pct(sumTraffic,total.traffic).toFixed(1)}%</b> traffic và <b>${pct(sumLeads,total.leads).toFixed(1)}%</b> leads của cả kỳ.`},
    ])}
  </div>`;
}

/* ---------- Kết luận & đề xuất chung (theo kỳ đang chọn) ---------- */
function renderConclusion(code){
  const d = pd(code);
  const share = newsShareForCode(code);
  const posts = postsOfCode(code);
  const topGroups = d.byGroup.slice(0,3).map(g=>g.group);

  const bullets = [];
  if(d.prevNews){
    const nd = deltaPct(d.news.traffic, d.prevNews.traffic);
    bullets.push({type: nd>=0?'good':'bad', tag:'Giữ đà·', text:`Tin tức ${nd>=0?'tăng trưởng':'giảm'} traffic (${fmtPct(nd)}) và gánh <b>${share.cur.traffic.toFixed(0)}%</b> traffic toàn site${topGroups.length?` — ưu tiên nguồn lực cho nhóm đang hiệu quả (${topGroups.map(escapeHtml).join(', ')}).`:'.'}`});
  } else {
    bullets.push({type:'info', tag:'Ghi nhận·', text:`Trang tin tức đang gánh <b>${share.cur.traffic.toFixed(0)}%</b> traffic toàn site trong kỳ này${topGroups.length?` — nhóm dẫn đầu: ${topGroups.map(escapeHtml).join(', ')}.`:'.'}`});
  }
  if(d.news.traffic>0 && d.news.gross===0 && d.news.don===0){
    bullets.push({type:'bad', tag:'Cần xử lý·', text:`Gross/Đơn online từ tin tức bằng 0 dù traffic chiếm ${share.cur.traffic.toFixed(0)}% toàn site — rà lại CTA/landing trên các bài traffic cao để tăng chuyển đổi.`});
  }
  if(posts.length){
    const hiTraffic = posts.filter(p=>p.tags.includes('Traffic cao, 0 lead'));
    const n = hiTraffic.length;
    const namePart = n===1 ? ` ("${escapeHtml(hiTraffic[0].title)}")` : '';
    bullets.push({type: n<=1?'info':'bad', tag:'Ghi nhận·', text:`${n}/${posts.length} bài trong kỳ bị cảnh báo "Traffic cao, 0 lead"${namePart} — ${n<=1?'mức cảnh báo thấp, chất lượng content ổn định.':'cần rà soát CTA cho các bài này.'}`});
  }
  return `<div class="conclusion-title">Kết luận &amp; đề xuất chung</div>${insightList(bullets)}`;
}

function renderAll(){
  const heroEl = document.getElementById('heroNewsWrap');
  if(heroEl) heroEl.innerHTML = renderHeroNews(selectedPeriodCode);
  const ovEl = document.getElementById('overviewWrap');
  if(ovEl) ovEl.innerHTML = renderOverviewWebsite(selectedPeriodCode);
  const mgrEl = document.getElementById('managerPanelWrap');
  if(mgrEl) mgrEl.innerHTML = renderManagerPanel(selectedPeriodCode, selectedManager);
  const secEl = document.getElementById('sectionsWrap');
  if(secEl) secEl.innerHTML = renderSections(selectedPeriodCode);
  const wrap = document.getElementById('seoPostsTableWrap');
  if(wrap) wrap.innerHTML = renderPostsTable();
  const ccEl = document.getElementById('conclusionWrap');
  if(ccEl) ccEl.innerHTML = renderConclusion(selectedPeriodCode);
}
function onPeriodChange(el){
  selectedPeriodCode = el.value;
  seoFilterState = { group:'', pic:'', alert:'' };
  renderAll();
}
function onManagerChange(el){
  selectedManager = el.value;
  seoFilterState = { group:'', pic:'', alert:'' };
  renderAll();
}

/* ============================================================
   MAIN RENDER
   ============================================================ */
function renderSeoReportV12(){
  return `
  ${renderFilterBar()}

  <div class="hero-news" id="heroNewsWrap">${renderHeroNews(selectedPeriodCode)}</div>

  <div class="section-block" id="overviewWrap">${renderOverviewWebsite(selectedPeriodCode)}</div>

  <div id="managerPanelWrap">${renderManagerPanel(selectedPeriodCode, selectedManager)}</div>

  <div id="sectionsWrap">${renderSections(selectedPeriodCode)}</div>

  <div class="conclusion-box" id="conclusionWrap">${renderConclusion(selectedPeriodCode)}</div>

  <div class="source-note">Dữ liệu lấy trực tiếp từ Google Sheet "[DATA] BÁO CÁO CONTENT SEO - FPT.VN" qua Apps Script — đổi "Kỳ xem" ở trên để xem lại toàn bộ báo cáo theo kỳ khác, đổi "Chọn quản lý" để lọc mục "Theo quản lý" và mục 1-5.</div>
  `;
}

/* ---------- Bọc mục 1-5, đi theo filter kỳ + quản lý ở trên cùng ---------- */
function renderSections(code){
  return `
  ${renderSection1Posts(code, selectedManager)}
  ${renderSection2Ranking(code, selectedManager)}
  ${renderSection3Traffic(code, selectedManager)}
  ${renderSection4Leads(code, selectedManager)}
  ${renderSection5Table(code)}
  `;
}

/* ---------- Section 1: Bài viết ---------- */
function renderSection1Posts(code, manager){
  const d = pd(code);
  if(!manager){
    const byGroup = d.byGroup;
    const t = d.posts, tPrev = d.prevPosts;
    // Ẩn theo roster chi tiết (postsList), không chỉ theo số tổng d.posts.count:
    // nếu kỳ có số tổng từ LS_TONG nhưng chưa join được chi tiết từng bài
    // (LS_BAI), các phần theo nhóm/bullet bên dưới cũng không có gì để hiện.
    if(!postsOfCode(code).length) return '';
    const leader = byGroup.length ? byGroup[0] : null;
    const leadsLeader = byGroup.length ? byGroup.slice().sort((a,b)=>b.leads-a.leads)[0] : null;
    const bullets = [];
    bullets.push(tPrev
      ? {type: t.count<tPrev.count?'bad':'good', tag:'Nhận xét·', text:`Số bài đăng ${t.count<tPrev.count?'giảm nhẹ':'tăng'} ${absPct(deltaPct(t.count,tPrev.count))} (${tPrev.count}→${t.count}) — New ${tPrev.new}→${t.new}, Audit ${tPrev.audit}→${t.audit}.`}
      : {type:'info', tag:'Nhận xét·', text:`Đây là kỳ sớm nhất có dữ liệu nên chưa có kỳ trước để so sánh.`});
    if(leader) bullets.push({type:'good', tag:'Hiệu quả·', text:`Nhóm <b>${escapeHtml(leader.group)}</b> đóng góp traffic cao nhất trong kỳ (${fmtN(leader.traffic)} traffic, ${leader.count} bài).`});
    if(leadsLeader && leadsLeader.leads>0) bullets.push({type:'info', tag:'Chủ lực lead·', text:`Nhóm <b>${escapeHtml(leadsLeader.group)}</b> có leads tốt nhất trong kỳ (${leadsLeader.leads} leads).`});
    return `<div class="section-block">
      <h3>1. Bài viết trong kỳ <span class="hint">(bài đã đăng trong kỳ ${d.from}–${d.to} — toàn bộ thuộc Trang tin tức)</span></h3>
      ${statRow(
        statCard({label:'SỐ BÀI ĐĂNG', value:t.count, cur:t.count, prev:tPrev&&tPrev.count, cls:'accent', icon:iconDoc()}) +
        statCard({label:'NEW', value:t.new, cur:t.new, prev:tPrev&&tPrev.new, cls:'st-assigned', icon:iconDoc()}) +
        statCard({label:'AUDIT', value:t.audit, cur:t.audit, prev:tPrev&&tPrev.audit, cls:'st-review', icon:iconDoc()}) +
        statCard({label:'TRAFFIC BÀI ĐĂNG', value:t.traffic, cur:t.traffic, prev:tPrev&&tPrev.traffic, cls:'st-fixed', icon:iconTraffic()})
      )}
      <div class="hero-split">
        <div>
          <div class="subhead">Phân bổ theo nhóm chủ đề (${t.count} bài, xếp theo traffic)</div>
          ${byGroup.length ? rankList(byGroup.map(g=>({label:`${g.group} (${g.count} bài)`, val:g.traffic, pct:pct(g.traffic, t.traffic||1)})), {suffix:' traffic'}) : `<div class="hint">Không có dữ liệu nhóm.</div>`}
        </div>
        ${donutMini(
          [{val:t.new, color:'var(--st-assigned)'}, {val:t.audit, color:'var(--border)'}],
          [{color:'var(--st-assigned)', label:'New', val:t.new}, {color:'var(--border)', label:'Audit', val:t.audit}]
        )}
      </div>
      ${insightList(bullets)}
    </div>`;
  }
  const posts = scopedPosts(code, manager);
  const t = aggTotals(posts);
  if(!t.count) return ''; // quản lý này không có bài nào trong kỳ -> ẩn hẳn mục 1
  const byGroup = aggByGroup(posts);
  const topGroup = byGroup[0];
  const totalCount = postsOfCode(code).length;
  return `<div class="section-block">
    <h3>1. Bài viết trong kỳ <span class="hint">— đang lọc theo quản lý: <b>${escapeHtml(manager)}</b> (${t.count}/${totalCount} bài)</span></h3>
    ${statRow(
      statCard({label:'SỐ BÀI ĐĂNG', value:t.count, noCompare:true, cls:'accent', icon:iconDoc(), caption:`${pct(t.count,totalCount).toFixed(1)}% tổng ${totalCount} bài`}) +
      statCard({label:'NEW', value:t.new, noCompare:true, cls:'st-assigned', icon:iconDoc()}) +
      statCard({label:'AUDIT', value:t.audit, noCompare:true, cls:'st-review', icon:iconDoc()}) +
      statCard({label:'TRAFFIC BÀI ĐĂNG', value:t.traffic, noCompare:true, cls:'st-fixed', icon:iconTraffic(), caption:`${pct(t.traffic,d.posts.traffic||1).toFixed(1)}% tổng traffic bài đăng`})
    )}
    <div class="hero-split">
      <div>
        <div class="subhead">Phân bổ theo nhóm chủ đề (${t.count} bài, xếp theo traffic)</div>
        ${byGroup.length ? rankList(byGroup.map(g=>({label:`${g.group} (${g.count} bài)`, val:g.traffic, pct:pct(g.traffic, t.traffic||1)})), {suffix:' traffic'}) : `<div class="hint">Không có bài nào.</div>`}
      </div>
      ${donutMini(
        [{val:t.new, color:'var(--st-assigned)'}, {val:t.audit, color:'var(--border)'}],
        [{color:'var(--st-assigned)', label:'New', val:t.new}, {color:'var(--border)', label:'Audit', val:t.audit}]
      )}
    </div>
    ${insightList([
      {type:'info', tag:'Phân bổ·', text: topGroup ? `${escapeHtml(manager)} phụ trách <b>${t.count} bài</b> (${pct(t.count,totalCount).toFixed(1)}% tổng ${totalCount} bài trong kỳ) — tập trung nhiều nhất ở nhóm <b>${escapeHtml(topGroup.group)}</b> (${topGroup.count} bài, ${fmtN(topGroup.traffic)} traffic).` : `${escapeHtml(manager)} không có bài nào trong kỳ này.`},
    ])}
  </div>`;
}

/* ---------- Section 2: Ranking ----------
   Rule: mỗi mục con (2.1/2.2/2.3) chỉ hiện khi kỳ đang chọn THẬT SỰ có
   dữ liệu tương ứng; nếu cả 3 đều không có thì ẩn hẳn cả mục 2. */
function renderSection2Ranking(code, manager){
  const d = pd(code);
  const share = newsShareForCode(code);
  const kwD = d.prevKwFollow ? (d.kwFollow.top3 - d.prevKwFollow.top3) : null;
  const rb = manager ? aggRankBucket(scopedPosts(code, manager)) : d.rankBucket;
  const bucketTotal = rb.top3+rb.top10+rb.unranked;
  const hasKwFollow = d.kwFollow.total > 0;
  const hasAhrefs = d.website.kwTop3 !== '' && d.website.kwTop3 != null;

  const parts = [];
  const bullets = [];

  if(hasKwFollow){
    parts.push(`
    <div class="subhead">2.1 Nhóm từ khoá follow định kỳ cố định (${d.kwFollow.total} từ khoá) <span class="hint">— số liệu chung toàn kỳ, không theo quản lý (từ khoá không gắn với 1 người viết)</span></div>
    ${statRow(
      statCard({label:'Top 3', value:d.kwFollow.top3, cur:d.kwFollow.top3, prev:d.prevKwFollow&&d.prevKwFollow.top3, cls:'st-approved', icon:iconCheckCircle()}) +
      statCard({label:'Top 10', value:d.kwFollow.top10, cur:d.kwFollow.top10, prev:d.prevKwFollow&&d.prevKwFollow.top10, cls:'st-assigned', icon:iconEye()}) +
      statCard({label:'Sai URL', value:d.kwFollow.saiUrl, cur:d.kwFollow.saiUrl, prev:d.prevKwFollow&&d.prevKwFollow.saiUrl, cls:'st-fix', icon:iconWarningSmall()})
    )}
    ${renderKwDetailToggle(code)}`);
    bullets.push(kwD!=null
      ? {type: kwD<0?'bad':'good', tag:'KW follow·', text:`Top 3 ${kwD>=0?'tăng':'giảm'} từ ${d.prevKwFollow.top3} lên ${d.kwFollow.top3}/${d.kwFollow.total}; còn <b>${d.kwFollow.saiUrl} từ khoá Sai URL</b> — cần rà redirect/nội dung.`}
      : {type:'info', tag:'KW follow·', text:`Kỳ sớm nhất có dữ liệu KW follow nên chưa có kỳ trước để so sánh.`});
  }

  if(hasAhrefs){
    parts.push(`
    <div class="subhead">2.2 Ranking tổng website vs trang tin tức (kỳ ${d.from}–${d.to}) <span class="hint">— số liệu chung toàn kỳ, không theo quản lý</span></div>
    <div class="hero-split">
      ${donutMini(
        [{val:share.cur.kwTop3, color:'var(--accent-strong)'}, {val:Math.max(0,100-share.cur.kwTop3), color:'var(--border)'}],
        [{color:'var(--accent-strong)', label:'Tin tức trong Top 3', val:share.cur.kwTop3.toFixed(1)+'%'}]
      )}
      <div class="stat-caption" style="font-size:12.5px;">Tin tức chiếm <b>${share.cur.kwTop3.toFixed(1)}%</b> KW Top 3 và <b>${share.cur.kwTop10.toFixed(1)}%</b> KW Top 10 của toàn website${share.prev?` (kỳ trước: ${share.prev.kwTop3.toFixed(1)}% / ${share.prev.kwTop10.toFixed(1)}%)`:''}.</div>
    </div>`);
    bullets.push({type:'info', tag:'Sức mạnh content·', text:`Trang tin tức chiếm <b>${share.cur.kwTop3.toFixed(0)}%</b> Top 3 và <b>${share.cur.kwTop10.toFixed(0)}%</b> Top 10 của toàn site.`});
  }

  if(bucketTotal>0){
    // v2.1: hạng từng bài có thể đến từ Spin editor (kỳ mới) hoặc Ahrefs (kỳ
    // trước mốc CONFIG) — hiện rõ nguồn để biết số đang xem đáng tin tới đâu,
    // nhất là trong giai đoạn chuyển đổi 2 nguồn.
    const rankSourcePosts = manager ? scopedPosts(code, manager) : postsOfCode(code);
    const srcCounts = {};
    rankSourcePosts.forEach(p=>{ const s = p.rankSource || 'Chưa rõ nguồn'; srcCounts[s] = (srcCounts[s]||0) + 1; });
    const srcOrder = Object.keys(srcCounts).sort((a,b)=>srcCounts[b]-srcCounts[a]);
    const srcLine = srcOrder.length ? `Nguồn hạng: ${srcOrder.map(s=>`${escapeHtml(s)} <b>${srcCounts[s]}</b>`).join(' · ')}.` : '';
    parts.push(`
    <div class="subhead">2.3 Ranking của ${bucketTotal} bài viết trong kỳ (tính theo URL duy nhất)${manager?` <span class="hint">— đang lọc theo quản lý: <b>${escapeHtml(manager)}</b></span>`:''}</div>
    <div class="hero-split">
      ${donutBig(
        [{val:rb.top3, color:'var(--st-approved)'}, {val:rb.top10, color:'var(--st-assigned)'}, {val:rb.unranked, color:'var(--border)'}],
        [{color:'var(--st-approved)', label:'Top 3', val:rb.top3}, {color:'var(--st-assigned)', label:'Top 4–10', val:rb.top10}, {color:'var(--border)', label:'Chưa vào Top 10', val:rb.unranked}]
      )}
      <div class="stat-caption" style="font-size:12.5px;"><b>${rb.top3} bài</b> đã vào Top 3${manager?` (của ${escapeHtml(manager)})`:''}, còn <b>${rb.unranked} bài</b> chưa có hạng.${srcLine?`<br>${srcLine}`:''}</div>
    </div>`);
  }

  if(!parts.length) return ''; // kỳ này không có dữ liệu ranking nào -> ẩn hẳn mục 2

  return `<div class="section-block">
    <h3>2. Ranking <span class="hint">(KW follow cố định · tổng website vs trang tin tức · bài đăng trong kỳ ${d.label})</span></h3>
    ${parts.join('')}
    ${bullets.length?insightList(bullets):''}
  </div>`;
}

/* ---------- Section 3: Traffic ----------
   "Toàn website"/"Trang tin tức" luôn có số liệu cấp kỳ (không phụ
   thuộc roster) nên luôn hiện; phần gắn với bài đăng (thẻ "Bài đăng
   trong kỳ", top-list, bullet liên quan) chỉ hiện khi có bài. */
function renderSection3Traffic(code, manager){
  const d = pd(code);
  const posts = scopedPosts(code, manager);
  // hasPosts: dựa trên ROSTER chi tiết (postsList), không dựa trên số
  // tổng cấp kỳ (d.posts.count) — vì top-list/bullet dưới đây cần tên
  // bài cụ thể, chỉ roster mới có; nếu dựa vào số tổng mà roster rỗng
  // sẽ bị lệch (đọc topList[0] khi mảng rỗng -> lỗi).
  const hasPosts = posts.length>0;
  const t = manager ? aggTotals(posts) : d.posts;
  const topList = posts.slice().sort((a,b)=>b.traffic-a.traffic).slice(0,20);
  const bullets = [];
  if(hasPosts){
    if(manager){
      bullets.push({type:'info', tag:'Theo quản lý·', text:`${escapeHtml(manager)} đóng góp <b>${pct(t.traffic,d.posts.traffic||1).toFixed(1)}%</b> traffic bài đăng trong kỳ (${fmtN(t.traffic)}/${fmtN(d.posts.traffic)}).`});
    } else {
      bullets.push(d.prevPosts
        ? {type: deltaPct(d.posts.traffic,d.prevPosts.traffic)>=0?'good':'bad', tag:'Nổi bật·', text:`Traffic từ bài đăng trong kỳ ${deltaPct(d.posts.traffic,d.prevPosts.traffic)>=0?'tăng':'giảm'} <b>${absPct(deltaPct(d.posts.traffic,d.prevPosts.traffic))}</b> so kỳ trước — chủ yếu nhờ bài "<b>${escapeHtml(topList[0].title)}</b>" (${fmtN(topList[0].traffic)} traffic).`}
        : {type:'info', tag:'Nổi bật·', text:`Bài nhiều traffic nhất kỳ: "<b>${escapeHtml(topList[0].title)}</b>" (${fmtN(topList[0].traffic)} traffic).`});
      bullets.push({type:'info', tag:'Bối cảnh·', text:`Traffic bài-đăng-trong-kỳ chiếm <b>${pct(d.posts.traffic,d.news.traffic||1).toFixed(1)}%</b> traffic trang tin tức — phần còn lại đến từ bài các kỳ trước (tích luỹ dài hạn).`});
    }
  }
  return `<div class="section-block">
    <h3>3. Traffic <span class="hint">(toàn website · trang tin tức${hasPosts?' · bài đăng trong kỳ':''}${manager&&hasPosts?` — bài đăng đang lọc theo quản lý ${escapeHtml(manager)}`:''})</span></h3>
    ${statRow(
      statCard({label:'Toàn website', value:d.website.traffic, cur:d.website.traffic, prev:d.prevWebsite&&d.prevWebsite.traffic, cls:'st-progress', icon:iconGlobe()}) +
      statCard({label:'Trang tin tức', value:d.news.traffic, cur:d.news.traffic, prev:d.prevNews&&d.prevNews.traffic, cls:'accent', icon:iconTraffic()}) +
      ( hasPosts ? ( manager
        ? statCard({label:'Bài đăng trong kỳ', value:t.traffic, noCompare:true, cls:'st-fixed', icon:iconDoc(), caption:`${pct(t.traffic,d.posts.traffic||1).toFixed(1)}% tổng traffic bài đăng`})
        : statCard({label:'Bài đăng trong kỳ', value:d.posts.traffic, cur:d.posts.traffic, prev:d.prevPosts&&d.prevPosts.traffic, cls:'st-fixed', icon:iconDoc()})
      ) : '' )
    )}
    ${hasPosts?`<div class="subhead">Top bài viết nhiều traffic nhất kỳ này${manager?` — ${escapeHtml(manager)}`:''} <span class="hint">(top 10, cuộn để xem thêm)</span></div>
    ${rankList(topList.map(p=>({label:p.title, val:p.traffic})), {scroll:true})}`:''}
    ${bullets.length?insightList(bullets):''}
  </div>`;
}

/* ---------- Section 4: Leads ----------
   Tương tự Section 3: "Toàn website"/"Trang tin tức" luôn hiện; thẻ
   "Bài đăng trong kỳ" và cụm "Leads theo nhóm chủ đề" chỉ hiện khi có
   bài trong phạm vi đang chọn. */
function renderSection4Leads(code, manager){
  const d = pd(code);
  const posts = scopedPosts(code, manager);
  // hasPosts: dựa trên roster chi tiết, lý do như renderSection3Traffic
  const hasPosts = posts.length>0;
  const t = manager ? aggTotals(posts) : d.posts;
  const bullets = [];
  if(hasPosts){
    if(manager){
      bullets.push({type: t.leads>0?'good':'info', tag:'Theo quản lý·', text: t.leads>0 ? `${escapeHtml(manager)} đóng góp <b>${t.leads}/${d.posts.leads}</b> lead từ bài đăng trong kỳ (${pct(t.leads,d.posts.leads||1).toFixed(1)}%).` : `${escapeHtml(manager)} chưa có lead nào từ bài đăng trong kỳ này.`});
    } else {
      const byGroup = aggByGroup(posts);
      const leadsLeader = byGroup.length ? byGroup.slice().sort((a,b)=>b.leads-a.leads)[0] : null;
      if(leadsLeader && leadsLeader.leads>0){
        bullets.push({type:'good', tag:'Nguồn lead·', text:`Leads từ bài đăng trong kỳ chủ yếu từ nhóm <b>${escapeHtml(leadsLeader.group)}</b> (${leadsLeader.leads}/${t.leads||leadsLeader.leads} leads).`});
      }
      const zeroLeadGroups = byGroup.filter(g=>g.leads===0 && g.traffic>0).map(g=>g.group).slice(0,4);
      if(zeroLeadGroups.length){
        bullets.push({type:'info', tag:'Phù hợp vai trò·', text:`Các nhóm traffic cao nhưng gần như không tạo lead trong kỳ: <b>${zeroLeadGroups.map(escapeHtml).join(', ')}</b> — phù hợp nếu đây là content Goal=Traffic.`});
      }
    }
  }
  if(d.prevNews){
    const nd = deltaPct(d.news.leads,d.prevNews.leads);
    bullets.push({type: nd<0?'bad':'good', tag:'Cần lưu ý·', text:`Tổng leads trang tin tức ${nd<0?'giảm nhẹ':'tăng'} so kỳ trước — ${nd<0?'tỷ lệ chuyển đổi traffic→lead đang giảm, cần rà CTA.':'duy trì đà này.'}`});
  }
  const leadsDetail = hasPosts ? renderLeadsByGroupDetail(code, manager) : '';
  return `<div class="section-block">
    <h3>4. Leads <span class="hint">(toàn website · trang tin tức${hasPosts?' · bài đăng trong kỳ':''}${manager&&hasPosts?` — bài đăng đang lọc theo quản lý ${escapeHtml(manager)}`:''})</span></h3>
    ${statRow(
      statCard({label:'Toàn website', value:d.website.leads, cur:d.website.leads, prev:d.prevWebsite&&d.prevWebsite.leads, cls:'st-progress', icon:iconGlobe()}) +
      statCard({label:'Trang tin tức', value:d.news.leads, cur:d.news.leads, prev:d.prevNews&&d.prevNews.leads, cls:'accent', icon:iconLeads()}) +
      ( hasPosts ? ( manager
        ? statCard({label:'Bài đăng trong kỳ', value:t.leads, noCompare:true, cls:'st-fixed', icon:iconDoc(), caption:`${pct(t.leads,d.posts.leads||1).toFixed(1)}% tổng leads bài đăng`})
        : statCard({label:'Bài đăng trong kỳ', value:d.posts.leads, cur:d.posts.leads, prev:d.prevPosts&&d.prevPosts.leads, cls:'st-fixed', icon:iconDoc()})
      ) : '' )
    )}
    ${leadsDetail?`<div class="subhead">Leads theo nhóm chủ đề (bài đăng trong kỳ${manager?` — ${escapeHtml(manager)}`:''}) <span class="hint">— bấm vào từng nhóm để xem bài cụ thể</span></div>
    ${leadsDetail}`:''}
    ${bullets.length?insightList(bullets):''}
  </div>`;
}

/* ---------- Section 4 detail: Leads theo nhóm, bấm để xem bài cụ thể ---------- */
function renderLeadsByGroupDetail(code, manager){
  const scoped = scopedPosts(code, manager);
  const groups = aggByGroup(scoped).filter(g=>g.leads>0).sort((a,b)=>b.leads-a.leads);
  if(!groups.length) return ''; // kỳ/quản lý này không có nhóm nào có lead -> ẩn hẳn
  const rows = groups.map((g)=>{
    const posts = scoped.filter(p=>p.group===g.group && p.leads>0).sort((a,b)=>b.leads-a.leads);
    const postRows = posts.map(p=>`<tr>
        <td class="post-title-cell">${escapeHtml(p.title)}<div class="post-url">${escapeHtml(p.url)}</div></td>
        <td>${escapeHtml(p.pic)}</td>
        <td class="num">${fmtN(p.traffic)}</td>
        <td class="num">${fmtN(p.leads)}</td>
        <td class="num">${fmtN(p.gross)}</td>
        <td class="num">${fmtN(p.don)}</td>
      </tr>`).join('');
    return `<details class="rank-detail">
      <summary>
        <div class="rank-row">
          <div class="rank-idx"></div>
          <div class="rank-label">${escapeHtml(g.group)}</div>
          <div class="rank-val">${g.leads} lead</div>
        </div>
      </summary>
      <table class="seo-posts-table nested">
        <thead><tr><th>Bài viết</th><th>Người viết</th><th>Traffic</th><th>Leads</th><th>Gross</th><th>Đơn online</th></tr></thead>
        <tbody>${postRows || '<tr><td colspan="6" class="empty">Không có bài</td></tr>'}</tbody>
      </table>
    </details>`;
  }).join('');
  return `<div class="rank-list">${rows || '<div class="hint" style="padding:8px 0;">Không có nhóm nào có lead trong kỳ này.</div>'}</div>`;
}

/* ---------- 2.1 detail: toggle xem đủ danh sách từ khoá follow (kỳ đang chọn) ---------- */
function renderKwDetailToggle(code){
  const d = pd(code);
  const kws = d.kwFollowList || [];
  if(!kws.length) return ''; // phòng vệ: không có từ khoá chi tiết -> ẩn toggle
  // Trạng thái đọc thẳng từ "Tình trạng URL" do sheet tính sẵn (docs/RULES.md
  // mục 7: Đúng URL / Sai URL / Ngoài Top 100 / Chưa có URL mục tiêu / Chưa
  // check trong kỳ) — trước đây code coi "khác Đúng URL" = "Sai URL" là SAI,
  // vì "Ngoài Top 100"/"Chưa check trong kỳ" không phải lỗi sai URL.
  function bucketLabel(k){
    const s = k.status || '';
    if(s === 'Sai URL') return {cls:'bad', txt:'Sai URL'};
    if(s === 'Ngoài Top 100') return {cls:'neutral', txt:'Ngoài Top 100'};
    if(s === 'Chưa có URL mục tiêu') return {cls:'neutral', txt:'Chưa có URL mục tiêu'};
    if(s === 'Chưa check trong kỳ') return {cls:'neutral', txt:'Chưa check trong kỳ'};
    if(k.rank==null) return {cls:'neutral', txt: k.rankLabel || 'Chưa check'};
    if(k.rank<=3) return {cls:'good', txt:'Top 3'};
    if(k.rank<=10) return {cls:'warn', txt:'Top 10'};
    return {cls:'neutral', txt:'Ngoài Top 10'};
  }
  const rows = kws.map(k=>{
    const b = bucketLabel(k);
    const dlt = (k.rank!=null && k.rankPrev!=null) ? (k.rankPrev - k.rank) : null;
    const dTxt = dlt==null ? '—' : (dlt===0 ? '— 0' : (dlt>0 ? `▲ cải thiện ${dlt} bậc` : `▼ giảm ${Math.abs(dlt)} bậc`));
    const dCls = dlt==null?'flat':(dlt>0?'up':(dlt<0?'down':'flat'));
    return `<tr>
      <td>${escapeHtml(k.kw)}</td>
      <td class="num">${fmtN(k.vol)}</td>
      <td class="num">${k.rank!=null?k.rank:(k.rankLabel?escapeHtml(k.rankLabel):'—')}</td>
      <td class="num">${k.rankPrev!=null?k.rankPrev:'—'}</td>
      <td class="${dCls}">${dTxt}</td>
      <td><span class="alert-tag ${b.cls}">${escapeHtml(b.txt)}</span></td>
    </tr>`;
  }).join('');
  return `<details class="kw-detail">
    <summary>Xem chi tiết ${kws.length} từ khoá follow (kỳ ${d.from}–${d.to})</summary>
    <table class="seo-posts-table kw-table">
      <thead><tr><th>Từ khoá</th><th>Volume</th><th>Hạng kỳ này</th><th>Hạng kỳ trước</th><th>Biến động</th><th>Trạng thái</th></tr></thead>
      <tbody>${rows || '<tr><td colspan="6" class="empty">Không có từ khoá nào trong kỳ này</td></tr>'}</tbody>
    </table>
  </details>`;
}

/* ---------- Section 5: Đánh giá & đề xuất (filterable) ---------- */
let seoFilterState = { group:'', pic:'', alert:'' };
function renderSection5Table(code){
  const totalPosts = postsOfCode(code);
  if(!totalPosts.length) return ''; // kỳ chưa có bài nào -> ẩn hẳn mục 5 (filter ra 0 bài do chọn quản lý thì vẫn hiện bảng rỗng như cũ, đây là tương tác lọc bình thường, không phải thiếu dữ liệu)
  const scoped = scopedPosts(code, selectedManager);
  const groups = [...new Set(scoped.map(p=>p.group))].sort();
  const pics = [...new Set(scoped.map(p=>p.pic))].sort();
  // v2.1: đếm theo TỪNG loại cảnh báo thật có trong kỳ (không hard-code 3
  // loại cũ nữa) — rule sheet có thể thêm loại cảnh báo mới bất kỳ lúc nào
  // (vd "Sai URL", "Rớt khỏi top 100", "Vào top 100" theo Spin editor) mà
  // không cần sửa code ở đây. "Bình thường" = bài không có cảnh báo nào
  // (đếm trực tiếp, không trừ dồn như công thức cũ — tránh sai khi 1 bài
  // dính nhiều cảnh báo cùng lúc).
  const GOOD_TAGS = ['Tăng hạng mạnh', 'Vào top 100'];
  const tagCounts = {};
  let normal = 0;
  scoped.forEach(p=>{
    if(!p.tags.length){ normal++; return; }
    p.tags.forEach(t=>{ tagCounts[t] = (tagCounts[t]||0) + 1; });
  });
  const tagOrder = Object.keys(tagCounts).sort((a,b)=>tagCounts[b]-tagCounts[a]);
  return `<div class="section-block">
    <h3>5. Đánh giá &amp; đề xuất <span class="hint">(${totalPosts.length} bài đăng trong kỳ — lọc theo danh mục / người viết / cảnh báo${selectedManager?`; đang theo quản lý: <b>${escapeHtml(selectedManager)}</b> (${scoped.length} bài)`:''})</span></h3>
    <div class="status-chip-row">
      ${tagOrder.map(t=>`<div class="status-chip ${GOOD_TAGS.includes(t)?'good':'bad'}"><span class="dot"></span>${escapeHtml(t)}: <b>${tagCounts[t]}</b></div>`).join('')}
      <div class="status-chip neutral"><span class="dot"></span>Bình thường: <b>${normal}</b></div>
    </div>
    <div class="filter-row">
      <select class="seo-filter" id="f-group" onchange="onSeoFilterChange(this,'group')">
        <option value="">Tất cả danh mục</option>
        ${groups.map(g=>`<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}
      </select>
      <select class="seo-filter" id="f-pic" onchange="onSeoFilterChange(this,'pic')">
        <option value="">Tất cả người viết</option>
        ${pics.map(p=>`<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('')}
      </select>
      <select class="seo-filter" id="f-alert" onchange="onSeoFilterChange(this,'alert')">
        <option value="">Tất cả cảnh báo</option>
        ${tagOrder.map(t=>`<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}
      </select>
      <div class="filter-count" id="seoFilterCount"></div>
    </div>
    <div class="hint" style="margin-bottom:6px;">Hiển thị 10 bài, cuộn để xem thêm${selectedManager?` · Quản lý đang lọc ở bộ lọc trên cùng (${escapeHtml(selectedManager)})`:' · Quản lý: chọn ở bộ lọc trên cùng, áp dụng cho toàn bộ báo cáo'}</div>
    <div id="seoPostsTableWrap" class="posts-table-scroll"></div>
  </div>`;
}
function renderPostsTable(){
  const base = scopedPosts(selectedPeriodCode, selectedManager);
  const rows = base.filter(p=>{
    if(seoFilterState.group && p.group!==seoFilterState.group) return false;
    if(seoFilterState.pic && p.pic!==seoFilterState.pic) return false;
    if(seoFilterState.alert && !p.tags.includes(seoFilterState.alert)) return false;
    return true;
  }).sort((a,b)=>b.traffic-a.traffic);
  const cnt = document.getElementById('seoFilterCount');
  if(cnt) cnt.textContent = `${rows.length}/${base.length} bài`;
  const body = rows.map(p=>`<tr>
    <td class="post-title-cell">${escapeHtml(p.title)}<div class="post-url">${escapeHtml(p.url)}</div></td>
    <td>${escapeHtml(p.group)}</td>
    <td>${escapeHtml(p.type)}</td>
    <td>${escapeHtml(p.pic)}</td>
    <td>${escapeHtml(p.nhanSu||'—')}</td>
    <td class="num">${fmtN(p.traffic)}</td>
    <td class="num">${fmtN(p.leads)}</td>
    <td class="num" title="${p.rankSource?('Nguồn hạng: '+escapeHtml(p.rankSource)):''}">${p.rank!=null?p.rank:(p.rankLabel?escapeHtml(p.rankLabel):'—')}</td>
    <td>${p.tags.length? p.tags.map(t=>`<span class="alert-tag ${(t==='Tăng hạng mạnh'||t==='Vào top 100')?'good':'bad'}">${escapeHtml(t)}</span>`).join(' ') : '<span class="alert-tag good">Bình thường</span>'}</td>
  </tr>`).join('');
  return `<table class="seo-posts-table"><thead><tr>
    <th>Bài viết</th><th>Nhóm</th><th>Loại</th><th>Người viết</th><th>Quản lý</th><th>Traffic</th><th>Leads</th><th>Hạng</th><th>Cảnh báo</th>
  </tr></thead><tbody>${body || '<tr><td colspan="9" class="empty">Không có bài nào khớp bộ lọc</td></tr>'}</tbody></table>`;
}
function onSeoFilterChange(el, key){
  seoFilterState[key] = el.value;
  const wrap = document.getElementById('seoPostsTableWrap');
  if(wrap) wrap.innerHTML = renderPostsTable();
}

function bootSeoReportV12(){
  document.getElementById('seoPageBody').innerHTML = renderSeoReportV12();
  const wrap = document.getElementById('seoPostsTableWrap');
  if(wrap) wrap.innerHTML = renderPostsTable();
}
