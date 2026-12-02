const crypto = require('crypto');

// ACCESS_KEY 환경변수가 있으면 ?k=... 로 같은 값이 와야 통과. 없으면 누구나 접근.
function keyOk(req) {
  const want = process.env.ACCESS_KEY;
  if (!want) return true;
  const got = String((req.query && req.query.k) || '');
  const a = Buffer.from(got), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// 시트 소유자 계정으로 실행되는 Apps Script 웹 앱을 호출한다.
async function callScript(params) {
  const base = process.env.APPS_SCRIPT_URL, token = process.env.APPS_SCRIPT_TOKEN;
  if (!base || !token) throw new Error('환경변수 APPS_SCRIPT_URL / APPS_SCRIPT_TOKEN 이 설정되지 않았습니다.');
  const qs = new URLSearchParams(Object.assign({ token: token }, params));
  const r = await fetch(base + (base.indexOf('?') < 0 ? '?' : '&') + qs, { redirect: 'follow' });
  const text = await r.text();
  let j;
  try { j = JSON.parse(text); }
  catch (e) { throw new Error('Apps Script 응답이 JSON이 아닙니다 (HTTP ' + r.status + '). 웹 앱 배포 설정(액세스: 모든 사용자)과 주소를 확인하세요.'); }
  if (j && j.error) throw new Error('Apps Script 오류: ' + j.error);
  return j;
}

module.exports = { keyOk, callScript };
