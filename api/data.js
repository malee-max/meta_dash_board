const { keyOk, callScript } = require('../lib/backend');
const { parse } = require('../lib/parse');

module.exports = async (req, res) => {
  if (!keyOk(req)) { res.status(401).json({ error: '접속 키가 필요합니다.' }); return; }
  try {
    const j = await callScript({ action: 'data' });
    const out = parse(j.s || [], j.c || [], j.d || []);
    // 5분 캐시. 만료 후에도 1시간은 옛 데이터를 먼저 보여주고 뒤에서 갱신.
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600');
    res.status(200).json(out);
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: String((e && e.message) || e) });
  }
};
