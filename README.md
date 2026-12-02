# Meta 광고 성과 대시보드 (Vercel + Apps Script)

구글 시트의 데이터를 Apps Script가 읽어 주고, Vercel이 화면으로 보여줍니다.
보는 사람은 로그인 없이 링크만 열면 됩니다. Google Cloud 설정과 키 파일은 필요 없습니다.

```
apps-script/WebApp.gs 기존 Apps Script 프로젝트에 새 파일로 추가하는 코드 (시트·이미지를 내 권한으로 읽어 전달)
public/index.html     화면
api/data.js           Apps Script에서 시트 데이터를 받아 가공 (5분 캐시)
api/image.js          소재 이미지 전달 (1일 캐시)
```

## 1. Apps Script에 추가 (5분)

이미 시트에 수집용 Apps Script(`Code.gs`)가 있다면 **그 파일은 그대로 두고**, 새 파일을 추가합니다.

1. 시트에서 **확장 프로그램 → Apps Script**를 엽니다.
2. 왼쪽 파일 목록의 **＋ → 스크립트**로 새 파일을 만들고 이름을 `WebApp`으로 합니다.
3. `apps-script/WebApp.gs` 내용을 **전부 붙여넣고 저장**합니다.
4. 왼쪽 **프로젝트 설정(톱니바퀴) → 스크립트 속성 → 스크립트 속성 추가**
   - 속성: `WEB_TOKEN`, 값: 길고 아무도 모를 문자열 (영문+숫자 30자 이상). 이 값을 메모해 두세요.
5. 오른쪽 위 **배포 → 새 배포 → 유형 선택(톱니) → 웹 앱**
   - 실행 사용자: **나**
   - 액세스 권한: **모든 사용자**
6. **배포**를 누르면 권한 허용 화면이 뜹니다. 본인 계정으로 허용합니다. ("확인되지 않은 앱" 경고가 나오면 고급 → 이동을 누릅니다. 본인이 만든 코드입니다.)
7. 나온 **웹 앱 URL**(`https://script.google.com/macros/s/.../exec`)을 복사합니다.

붙여넣기 전에 기존 코드에서 `doGet`을 검색해 보세요(Ctrl+F). 이미 `function doGet`이 있으면 둘이 충돌하니 알려 주세요.
토큰을 모르면 데이터를 가져올 수 없습니다. 토큰은 Vercel 서버에만 두고 화면에는 나오지 않습니다.

## 2. Vercel에 배포

### 방법 A: GitHub 연결 (추천)
1. 이 폴더를 새 **비공개(private)** GitHub 저장소로 올립니다.
2. [vercel.com/new](https://vercel.com/new) → 저장소를 Import → 설정은 그대로 Deploy.
3. **Settings → Environment Variables**에 아래 값을 넣고 **Redeploy**.

### 방법 B: CLI
```
npm i -g vercel
vercel
vercel env add APPS_SCRIPT_URL production
vercel env add APPS_SCRIPT_TOKEN production
vercel --prod
```

### 환경변수

| 이름 | 필수 | 설명 |
|---|---|---|
| `APPS_SCRIPT_URL` | 필수 | 위 7번에서 복사한 웹 앱 URL |
| `APPS_SCRIPT_TOKEN` | 필수 | 스크립트 속성 `WEB_TOKEN`과 같은 값 |
| `ACCESS_KEY` | 권장 | 설정하면 이 키를 아는 사람만 대시보드를 볼 수 있습니다. 첫 접속 때 입력창이 뜹니다. |

`ACCESS_KEY`를 안 넣으면 **주소를 아는 누구나** 광고비·성과 데이터를 볼 수 있습니다.
입력한 접속 키는 브라우저 탭을 닫으면 지워집니다.

## 3. 알아둘 점

- 시트를 고친 뒤 최대 5분 뒤에 반영됩니다. 캐시가 비어 있을 때의 첫 접속은 10~20초 걸릴 수 있습니다.
- `WebApp.gs`를 고치면 **배포 → 배포 관리 → 수정 → 새 버전**으로 다시 배포해야 반영됩니다. (주소는 그대로입니다.)
- 시트 탭 이름(`설정`, `소재`, `일별_광고성과`)이나 열 순서가 바뀌면 `WebApp.gs`와 `lib/parse.js`를 같이 고쳐야 합니다.
- Vercel 서버 함수 응답은 4.5MB까지입니다. 시트가 지금보다 몇 배로 커지면 오래된 날짜를 잘라내야 합니다.
- 소재 이미지는 시트 `소재` 탭의 이미지 칸에 드라이브 파일 ID 또는 링크가 있어야 하고, 시트 소유자가 볼 수 있는 파일이어야 합니다.
