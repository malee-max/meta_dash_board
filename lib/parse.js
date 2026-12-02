// 구글 시트 값 → 대시보드용 compact JSON. (원래 아티팩트의 loadAll 로직과 동일)
const OBJ = {
  OUTCOME_TRAFFIC: '트래픽', OUTCOME_SALES: '판매(전환)', OUTCOME_LEADS: '잠재고객', OUTCOME_AWARENESS: '인지도', OUTCOME_ENGAGEMENT: '참여', OUTCOME_APP_PROMOTION: '앱홍보',
  LINK_CLICKS: '트래픽', CONVERSIONS: '판매(전환)', PRODUCT_CATALOG_SALES: '판매(전환)', LEAD_GENERATION: '잠재고객', REACH: '인지도', BRAND_AWARENESS: '인지도', POST_ENGAGEMENT: '참여', VIDEO_VIEWS: '참여', MESSAGES: '참여', APP_INSTALLS: '앱홍보',
};
const objKo = (o) => OBJ[o] || o || '';
const tagOf = (n) => String(n || '').trim().replace(/^\d{4,6}[_\-\s]+/, '').replace(/[_\-\s]+\d+$/, '');
const nz = (v) => { const n = Number(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; };
function isoOf(v) {
  const m = /^(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(v == null ? '' : v).trim());
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}

function parse(settingRows, creativeRows, dailyRows) {
  const cfg = { basis: 'LINK', minImp: 1000, minClicks: 30 };
  settingRows.forEach((r) => {
    const k = String(r[0] || '').trim();
    if (k === 'CPC_BASIS') cfg.basis = String(r[1]).trim().toUpperCase() === 'ALL' ? 'ALL' : 'LINK';
    if (k === 'MIN_IMPRESSIONS') cfg.minImp = nz(r[1]);
    if (k === 'MIN_CLICKS') cfg.minClicks = nz(r[1]);
  });

  const cre = {};
  creativeRows.forEach((r) => { if (r[0]) cre[String(r[0])] = r; });

  const ads = [], idxOf = {}, rows = [];
  let updated = '';
  dailyRows.forEach((r) => {
    const d = isoOf(r[0]); if (!d) return;
    const adId = String(r[4] || '');
    let idx = idxOf[adId];
    if (idx === undefined) {
      const c = cre[adId];
      idx = ads.length; idxOf[adId] = idx;
      ads.push({
        id: adId, name: '', camp: '', obj: '기타',
        fmt: c ? String(c[3] || '').replace('카루셀', '캐러셀') : '',
        tag: c && c[13] ? String(c[13]) : '',
        manual: c && c[15] ? String(c[15]) : '',
        img: c ? String(c[5] || '') : '',
      });
    }
    const a = ads[idx];
    a.name = String(r[5] || a.name); a.camp = String(r[2] || a.camp); a.obj = objKo(String(r[6] || '')) || a.obj;
    if (!a.tag) a.tag = tagOf(a.name);
    rows.push([d, idx, nz(r[7]), nz(r[8]), nz(r[11]), nz(r[12]), nz(r[20]), nz(r[21]), nz(r[22]), nz(r[23]), nz(r[9]), nz(r[24]) + nz(r[25]) + nz(r[26]) + nz(r[27])]);
    const u = String(r[19] || ''); if (u > updated) updated = u;
  });
  return { cfg, ads, rows, updated };
}

module.exports = { parse };
