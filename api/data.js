const { accessToken, keyOk } = require('../lib/google');
const { parse } = require('../lib/parse');

const SID = process.env.SHEET_ID || '1T1kgurJcGkl9PvbuAc1A6Pct24m3O5fiTY0agUgwJ3M';

module.exports = async (req, res) => {
  if (!keyOk(req)) { res.status(401).json({ error: '접속 키가 필요합니다.' }); return; }
  try {
    const token = await accessToken();
    const qs = new URLSearchParams();
    ['설정!A2:B', '소재!A2:P', '일별_광고성과!A2:AB'].forEach((r) => qs.append('ranges', r));
    const r = await fetch('https://sheets.googleapis.com/v4/spreadsheets/' + SID + '/values:batchGet?' + qs, {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (!r.ok) {
      const t = await r.text();
      console.error('sheets error', r.status, t.slice(0, 500));
      const hint = r.status === 403 || r.status === 404 ? ' (시트를 서비스 계정 이메일에 공유했는지 확인하세요)' : '';
      res.status(502).json({ error: '시트를 읽지 못했습니다: HTTP ' + r.status + hint });
      return;
    }
    const j = await r.json();
    const v = j.valueRanges || [];
    const out = parse((v[0] && v[0].values) || [], (v[1] && v[1].values) || [], (v[2] && v[2].values) || []);
    // 5분 캐시. 만료 후에도 1시간은 옛 데이터를 먼저 보여주고 뒤에서 갱신.
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');
    res.status(200).json(out);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: String((e && e.message) || e) });
  }
};
