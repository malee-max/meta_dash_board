# Meta 광고 성과 대시보드 (Vercel 배포용)

구글 시트(`일별_광고성과`, `소재`, `설정`)를 서버 함수가 읽어서 보여주는 대시보드입니다.
보는 사람은 로그인이나 커넥터 없이 링크만 열면 됩니다.

```
public/index.html   화면 (기존 아티팩트와 동일한 UI)
api/data.js         시트를 읽어 JSON으로 전달 (5분 캐시)
api/image.js        드라이브 소재 이미지를 대신 불러와 전달
lib/                서비스 계정 인증, 시트 값 파싱
```

## 1. 구글 서비스 계정 만들기 (한 번만)

1. [Google Cloud Console](https://console.cloud.google.com) 에서 프로젝트를 만들거나 기존 프로젝트를 고릅니다.
2. **API 및 서비스 → 라이브러리**에서 **Google Sheets API**와 **Google Drive API**를 각각 "사용"으로 켭니다.
3. **IAM 및 관리자 → 서비스 계정 → 서비스 계정 만들기**. 역할은 비워 둬도 됩니다.
4. 만든 서비스 계정 → **키 → 키 추가 → 새 키 만들기 → JSON**. 파일이 내려받아집니다.
   이 파일은 비밀번호와 같습니다. 채팅, 이메일, 깃허브에 올리지 마세요.
5. JSON 안의 `client_email` 값(`...@...iam.gserviceaccount.com`)을 복사합니다.
6. **구글 시트**를 열고 공유 → 위 이메일을 **뷰어**로 추가합니다.
7. 소재 이미지가 들어 있는 **드라이브 폴더**도 같은 이메일에 **뷰어**로 공유합니다. 안 하면 이미지만 "불러오지 못함"으로 보입니다.

## 2. Vercel에 배포

### 방법 A: GitHub 연결 (추천)
1. 이 폴더를 새 **비공개(private)** GitHub 저장소로 올립니다.
2. [vercel.com/new](https://vercel.com/new) → 저장소를 Import. 설정은 기본값 그대로 Deploy.
3. 배포 후 **Settings → Environment Variables**에 아래 값을 넣고 **Redeploy** 합니다.

### 방법 B: CLI
```
npm i -g vercel
vercel          # 처음 한 번 질문에 답하면 미리보기 배포
vercel env add GOOGLE_SERVICE_ACCOUNT_JSON production   # JSON 파일 내용 전체를 붙여넣기
vercel --prod
```

### 환경변수

| 이름 | 필수 | 설명 |
|---|---|---|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | 필수 | 내려받은 JSON 키 파일의 **내용 전체** |
| `SHEET_ID` | 선택 | 다른 시트를 쓸 때만. 기본값은 기존 시트 `1T1kgurJcGkl9PvbuAc1A6Pct24m3O5fiTY0agUgwJ3M` |
| `ACCESS_KEY` | 권장 | 설정하면 접속 키를 아는 사람만 볼 수 있습니다. 첫 접속 때 입력창이 뜹니다. |

`ACCESS_KEY`를 안 넣으면 **주소를 아는 누구나** 광고비·성과 데이터를 볼 수 있습니다.
더 강한 보호가 필요하면 Vercel의 Deployment Protection(유료 플랜)을 쓰세요.
입력한 접속 키는 브라우저 탭을 닫으면 지워집니다.

## 3. 알아둘 점

- 데이터는 5분 동안 캐시됩니다. 시트를 고친 뒤 최대 5분 뒤에 반영됩니다.
- Vercel 서버 함수의 응답은 4.5MB까지입니다. 현재 약 2.9만 행이면 여유가 있지만, 시트가 몇 배로 커지면
  `api/data.js`에서 오래된 날짜를 잘라내거나 일별 대신 주별로 합쳐야 합니다.
- 시트의 열 순서(`일별_광고성과!A:AB`, `소재!A:P`)가 바뀌면 `lib/parse.js`의 열 번호도 같이 고쳐야 합니다.
- 이미지 칸에는 드라이브 파일 ID 또는 드라이브 링크가 들어 있어야 합니다.

## 로컬에서 확인
```
npm install
GOOGLE_SERVICE_ACCOUNT_JSON="$(cat key.json)" npx vercel dev
```
