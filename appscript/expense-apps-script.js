const HEADER_ROW = ['id', 'groupId', 'date', 'name', 'purpose', 'modeOfPayment', 'amount'];

function sanitizeSheetName(value) {
  const clean = (value || 'Expenses').toString().replace(/[^a-zA-Z0-9]/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');
  return (clean || 'Expenses').slice(0, 25);
}

function getSheetName(groupId) {
  return groupId ? `Expenses_${sanitizeSheetName(groupId)}` : 'Expenses';
}

function ensureSheet(groupId) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const sheetName = getSheetName(groupId);
  let sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADER_ROW);
    return sheet;
  }

  const firstRow = sheet.getRange(1, 1, 1, HEADER_ROW.length).getValues()[0];
  if (firstRow.join(',') !== HEADER_ROW.join(',')) {
    sheet.getRange(1, 1, 1, HEADER_ROW.length).setValues([HEADER_ROW]);
  }

  return sheet;
}

function toExpense(row) {
  return {
    id: row[0] || '',
    groupId: row[1] || '',
    date: row[2] || '',
    name: row[3] || '',
    purpose: row[4] || '',
    modeOfPayment: row[5] || '',
    amount: Number(row[6]) || 0,
  };
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function getRequestData(e) {
  if (e && e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }

  if (e && e.postData && e.postData.contents) {
    const raw = e.postData.contents;
    try {
      return JSON.parse(raw);
    } catch (err) {
      const params = {};
      raw.split('&').forEach((pair) => {
        const [key, value] = pair.split('=');
        if (key) {
          params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
      });
      return params;
    }
  }

  return {};
}

function getGroupId(e) {
  const data = getRequestData(e);
  return data.groupId || data.groupid || data['group-id'] || '';
}

function doGet(e) {
  const groupId = getGroupId(e);
  if (!groupId) {
    return jsonResponse({ error: 'Group id is required' });
  }

  const sheet = ensureSheet(groupId);
  const values = sheet.getRange(2, 1, Math.max(sheet.getLastRow() - 1, 0), HEADER_ROW.length).getValues();
  const expenses = values
    .filter((row) => row[0] && (!groupId || row[1] === groupId))
    .map(toExpense);

  return jsonResponse({ expenses });
}

function doPost(e) {
  const data = getRequestData(e);
  const action = data.action || 'create';
  const groupId = data.groupId || data.groupid || data['group-id'] || '';

  if (!groupId) {
    return jsonResponse({ error: 'Group id is required' });
  }

  const sheet = ensureSheet(groupId);

  if (action === 'delete') {
    const id = data.id || '';

    if (!id) {
      return jsonResponse({ error: 'Missing id' });
    }

    const values = sheet.getDataRange().getValues();
    const rowIndex = values.findIndex((row) => row[0] === id && (!groupId || row[1] === groupId));

    if (rowIndex < 0) {
      return jsonResponse({ error: 'Expense not found' });
    }

    sheet.deleteRow(rowIndex + 1);
    return jsonResponse({ success: true });
  }

  const date = data.date || '';
  const name = data.name || '';
  const purpose = data.purpose || '';
  const modeOfPayment = data.modeOfPayment || '';
  const amount = Number(data.amount || 0);

  if (!date || !name || !purpose || !modeOfPayment || !amount) {
    return jsonResponse({ error: 'All fields are required' });
  }

  const id = `exp_${Date.now()}`;
  sheet.appendRow([id, groupId, date, name, purpose, modeOfPayment, amount]);

  return jsonResponse({
    expense: { id, groupId, date, name, purpose, modeOfPayment, amount },
  });
}

function doDelete(e) {
  return doPost(e);
}
