const { accessToken, keyOk } = require('../lib/google');

// 드라이브 소재 이미지를 서비스 계정 권한으로 대신 불러와 전달 (이미지 파일만).
module.exports = async (req, res) => {
  if (!keyOk(req)) { res.status(401).end(); return; }
  const id = String((req.query && req.query.id) || '');
  if (!/^[A-Za-z0-9_-]{10,}$/.test(id)) { res.status(400).end(); return; }
  try {
    const token = await accessToken();
    const r = await fetch('https://www.googleapis.com/drive/v3/files/' + id + '?alt=media&supportsAllDrives=true', {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (!r.ok) { res.status(404).end(); return; }
    const type = r.headers.get('content-type') || '';
    if (!/^image\//.test(type)) { res.status(415).end(); return; }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.status(200).send(buf);
  } catch (e) {
    console.error(e);
    res.status(500).end();
  }
};
