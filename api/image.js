const { keyOk, callScript } = require('../lib/backend');

// 드라이브 소재 이미지를 Apps Script(시트 소유자 권한)로 불러와 전달 (이미지 파일만).
module.exports = async (req, res) => {
  if (!keyOk(req)) { res.status(401).end(); return; }
  const id = String((req.query && req.query.id) || '');
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) { res.status(400).end(); return; }
  try {
    const j = await callScript({ action: 'image', id: id });
    if (!j.type || !/^image\//.test(j.type) || !j.data) { res.status(404).end(); return; }
    res.setHeader('Content-Type', j.type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.status(200).send(Buffer.from(j.data, 'base64'));
  } catch (e) {
    console.error(e);
    res.status(404).end();
  }
};
