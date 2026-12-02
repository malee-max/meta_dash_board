/**
 * 대시보드용 웹 앱 (기존 코드와 별도 파일로 추가하세요. 기존 Code.gs는 건드리지 않습니다.)
 *
 * 토큰은 코드에 적지 않고 '스크립트 속성'(WEB_TOKEN)에 저장합니다.
 *   프로젝트 설정(톱니바퀴) → 스크립트 속성 → 속성 추가: WEB_TOKEN = 길고 아무도 모르는 문자열
 */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var want = PropertiesService.getScriptProperties().getProperty('WEB_TOKEN');
  if (!want) return webOut_({ error: 'WEB_TOKEN 스크립트 속성이 설정되지 않았습니다.' });
  if (!p.token || p.token !== want) return webOut_({ error: 'unauthorized' });
  try {
    if (p.action === 'image') return webImage_(p.id);
    return webData_();
  } catch (err) {
    return webOut_({ error: String(err) });
  }
}

function webOut_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function webVals_(ss, name, cols) {
  var sh = ss.getSheetByName(name);
  if (!sh) throw new Error('시트 탭을 찾을 수 없습니다: ' + name);
  var last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, cols).getDisplayValues();
}

function webData_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return webOut_({
    s: webVals_(ss, '설정', 2),
    c: webVals_(ss, '소재', 16),
    d: webVals_(ss, '일별_광고성과', 28)
  });
}

function webImage_(id) {
  if (!/^[A-Za-z0-9_-]{10,}$/.test(String(id || ''))) return webOut_({ error: 'bad id' });
  var blob = DriveApp.getFileById(id).getBlob();
  var type = blob.getContentType();
  if (!/^image\//.test(type)) return webOut_({ error: 'not an image' });
  return webOut_({ type: type, data: Utilities.base64Encode(blob.getBytes()) });
}
