/**
 * 구글 스프레드시트용 Apps Script 코드입니다.
 * 
 * [사용 방법]
 * 1. 구글 스프레드시트에서 [확장 프로그램] -> [Apps Script]를 클릭합니다.
 * 2. 기존 코드를 모두 지우고 이 스크립트를 붙여넣습니다.
 * 3. 상단의 [배포] 버튼 -> [새 배포]를 클릭합니다.
 * 4. 유형 선택(톱니바퀴)에서 [웹 앱]을 선택합니다.
 * 5. 설정 옵션:
 *    - 설명: 점심 메뉴 투표 API
 *    - 웹 앱을 실행할 사용자: 나 (본인의 구글 계정)
 *    - 액세스 권한이 있는 사용자: 모든 사용자 (아래 주소로 누구나 쓰기가 가능하도록 설정)
 * 6. [배포] 버튼을 누르고 권한 승인을 완료한 뒤, 제공되는 "웹 앱 URL"을 복사하여
 *    app.js 파일의 APPS_SCRIPT_URL 상수에 대입해 줍니다.
 */

function doGet(e) {
  // CORS 요청 처리를 위한 JSON 헤더 헤드 설정
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const menu = e.parameter.menu;
    const voter = e.parameter.voter || "익명";
    const timestamp = new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" });

    if (!menu) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "메뉴 파라미터가 누락되었습니다." }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 스프레드시트에 행 추가 (A열: 타임스탬프, B열: 메뉴명, C열: 투표자)
    sheet.appendRow([timestamp, menu, voter]);

    return ContentService.createTextOutput(JSON.stringify({ status: "success", menu: menu }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
