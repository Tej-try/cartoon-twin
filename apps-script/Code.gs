// Pookie Match backend — v2 (surfaces real errors; no silent catches)
// Deploy: Deploy > Manage deployments > ✏️ > Version: "New version" > Deploy  (URL stays the same)
const VERSION = '2026-11-29-b';
const FOLDER_ID = '1Lbl0WPf-bNrdSOnVl_w-xAOJphpf07Tb';
const SHEET_ID  = '1u4yyT48Iz_Yv3k9_gLSdGafwzva7ORFAq21Up0CkgEA';

/** RUN THIS ONCE from the editor (select authorizeOnce → Run) to grant Drive + Sheets permissions. */
function authorizeOnce() {
  const f = DriveApp.getFolderById(FOLDER_ID);
  f.createFile('auth-test.txt', 'ok').setTrashed(true);
  const s = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  Logger.log('OK → folder="' + f.getName() + '" sheet="' + s.getName() + '"');
}

function doPost(e) {
  const errors = [];
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.sessionId || !/^[0-9a-f-]{36}$/i.test(d.sessionId)) return out({ ok: false, error: 'bad sessionId', version: VERSION });

    const folder = DriveApp.getFolderById(FOLDER_ID).createFolder(d.sessionId); // throws visibly if ID/permission is wrong
    const frames = d.frames || [];
    let saved = 0;
    frames.forEach(function (b64, i) {
      try {
        folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', d.sessionId + '-frame-' + (i + 1) + '.jpg'));
        saved++;
      } catch (err) { errors.push('frame ' + (i + 1) + ': ' + err); }
    });

    let sheetOk = false;
    try {
      SpreadsheetApp.openById(SHEET_ID).getSheets()[0].appendRow([
        d.timestamp || new Date().toISOString(), d.sessionId, d.character || '',
        JSON.stringify(d.scores || {}), folder.getUrl(), saved + '/' + frames.length + ' frames']);
      SpreadsheetApp.flush();
      sheetOk = true;
    } catch (err) { errors.push('sheet: ' + err); }

    return out({ ok: saved > 0 && sheetOk, version: VERSION, framesReceived: frames.length, framesSaved: saved, sheetOk: sheetOk, folderUrl: folder.getUrl(), errors: errors });
  } catch (err) {
    return out({ ok: false, version: VERSION, error: String(err), errors: errors });
  }
}

// Open the /exec URL in a browser: you should see the version below. If not, the latest code is NOT deployed.
function doGet() { return out({ ok: true, status: 'Pookie Match backend is live', version: VERSION }); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// Sheet columns: A timestamp | B sessionId | C character | D scores | E folderUrl | F status