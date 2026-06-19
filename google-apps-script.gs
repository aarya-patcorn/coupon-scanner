const SHEET_NAME = 'Coupons';

function doGet(e) {
  const action = e.parameter.action;
  if (action === 'check') return check(e.parameter.code);
  if (action === 'mark') return mark(e.parameter.code);
  if (action === 'add') return addCoupons(e.parameter.codes);
  if (action === 'list') return listAll();
  return json({ error: 'Unknown action' });
}

function getSheet() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
}

function normalizeCode(code) {
  return String(code || '').trim().toUpperCase();
}

function check(code) {
  const target = normalizeCode(code);
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (normalizeCode(data[i][0]) === target) {
      return json({ found: true, status: data[i][1], row: i + 1 });
    }
  }
  return json({ found: false });
}

function mark(code) {
  const target = normalizeCode(code);
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (normalizeCode(data[i][0]) === target) {
      if (String(data[i][1]).trim() === 'USED') {
        return json({ success: false, reason: 'already_used', status: 'USED' });
      }
      sheet.getRange(i + 1, 2).setValue('USED');
      return json({ success: true, status: 'USED' });
    }
  }
  return json({ success: false, reason: 'not_found' });
}

function addCoupons(codesJson) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);

  try {
    const sheet = getSheet();
    const inputCodes = JSON.parse(codesJson || '[]');
    const data = sheet.getDataRange().getValues();
    const existingMap = {};

    for (let i = 1; i < data.length; i++) {
      const existingCode = normalizeCode(data[i][0]);
      if (existingCode) {
        existingMap[existingCode] = {
          row: i + 1,
          status: String(data[i][1] || '').trim() || 'UNKNOWN',
        };
      }
    }

    const rowsToInsert = [];
    const duplicateCodes = [];
    const batchSeen = {};
    const nextRowStart = sheet.getLastRow() + 1;

    inputCodes.forEach(function(code) {
      const normalized = normalizeCode(code);
      if (!normalized) return;

      if (existingMap[normalized]) {
        duplicateCodes.push({
          code: normalized,
          row: existingMap[normalized].row,
          status: existingMap[normalized].status,
        });
        return;
      }

      if (batchSeen[normalized]) {
        duplicateCodes.push({
          code: normalized,
          row: batchSeen[normalized].row,
          status: batchSeen[normalized].status,
        });
        return;
      }

      const assignedRow = nextRowStart + rowsToInsert.length;
      rowsToInsert.push([normalized, 'UNUSED']);
      batchSeen[normalized] = { row: assignedRow, status: 'UNUSED' };
    });

    if (rowsToInsert.length > 0) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rowsToInsert.length, 2).setValues(rowsToInsert);
    }

    return json({
      success: true,
      added: rowsToInsert.length,
      duplicates: duplicateCodes.length,
      duplicateCodes: duplicateCodes,
    });
  } finally {
    lock.releaseLock();
  }
}

function listAll() {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  const rows = data.slice(1).map(function(r) {
    return { Serial_No: r[0], Status: r[1] };
  });
  return json({ rows: rows });
}

function deleteUsedCoupons() {
  const sheet = getSheet();
  const data = sheet.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][1]).trim() === 'USED') {
      sheet.deleteRow(i + 1);
    }
  }
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

