# 구글 시트 투표 등록 연동 계획서

구글 앱스 스크립트(Google Apps Script)를 보안 미들웨어 API로 활용하여, 웹 앱 베스트 프랙티스에 부합하는 방식으로 구글 시트에 실시간 투표 데이터를 안전하게 기록하는 기능을 구현합니다.

## 사용자 검토 필요 사항

> [!IMPORTANT]
> 본 프로젝트는 Vercel에 배포되는 정적 프론트엔드 프로젝트이므로, 클라이언트 측 자바스크립트 코드에 구글 API 키나 사용자 인증 토큰을 직접 포함하여 쓰기 작업을 시도하는 것은 보안상 매우 위험합니다(누구나 토큰을 탈취해 시트를 훼손할 수 있음).
>
> **베스트 프랙티스 해결책**: 무료인 **구글 앱스 스크립트 웹 앱(Google Apps Script Web App)**을 미들웨어 API로 활용합니다. 웹페이지가 앱스 스크립트 엔드포인트로 투표 데이터를 전송하면, 앱스 스크립트가 스프레드시트의 쓰기 권한을 대행하여 안전하게 새로운 행을 추가합니다.
>
> 사용자는 제공되는 앱스 스크립트 코드를 스프레드시트의 `확장 프로그램 -> Apps Script`에 복사하고 웹 앱으로 배포해야 합니다 (자세한 배포 절차는 `walkthrough.md`에 안내됩니다).

## 변경 제안 내용

### 프론트엔드 에셋

#### [MODIFY] [app.js](file:///Users/iloveisyou/Desktop/Project/AI/antigravity/day2/app.js)
- 투표 시 구글 앱스 스크립트 웹 앱 엔드포인트로 데이터를 전송하는 로직 추가.
- 배포된 API URL을 입력할 수 있는 상수 `const APPS_SCRIPT_URL = '';` 제공.
- API URL이 설정되지 않은 상태에서는 로컬 시뮬레이션 모드로 작동하여 테스트 진행이 끊기지 않도록 안전장치 구현.

#### [MODIFY] [index.html](file:///Users/iloveisyou/Desktop/Project/AI/antigravity/day2/index.html)
- 라이브 서버 캐시 갱신을 위해 CSS 및 JS 링크의 버전 파라미터를 `v=3`으로 업데이트.

### 문서 및 스크립트 소스

#### [NEW] [google_apps_script.js](file:///Users/iloveisyou/Desktop/Project/AI/antigravity/day2/google_apps_script.js)
- 스프레드시트에 타임스탬프와 함께 투표 데이터를 추가하는 구글 앱스 스크립트 소스 코드.

## 검증 계획

### 수동 검증
- 가이드에 따라 구글 앱스 스크립트 웹 앱 배포.
- 배포된 URL을 `app.js`에 입력.
- 브라우저에서 투표를 진행한 후, 구글 스프레드시트에 실시간으로 새 행이 삽입되는지 확인 및 차트 데이터 갱신 여부 점검.
