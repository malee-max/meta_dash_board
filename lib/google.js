const crypto = require('crypto');
const { GoogleAuth } = require('google-auth-library');

let auth = null;

function credentials() {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  }
  if (process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
    return {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }
  throw new Error('서비스 계정 환경변수(GOOGLE_SERVICE_ACCOUNT_JSON)가 설정되지 않았습니다.');
}

async function accessToken() {
  if (!auth) {
    auth = new GoogleAuth({
      credentials: credentials(),
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets.readonly',
        'https://www.googleapis.com/auth/drive.readonly',
      ],
    });
  }
  const client = await auth.getClient();
  const t = await client.getAccessToken();
  return t.token || t;
}

// ACCESS_KEY 환경변수가 있으면 ?k=... 로 같은 값이 와야 통과. 없으면 누구나 접근.
function keyOk(req) {
  const want = process.env.ACCESS_KEY;
  if (!want) return true;
  const got = String((req.query && req.query.k) || '');
  const a = Buffer.from(got), b = Buffer.from(want);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = { accessToken, keyOk };
