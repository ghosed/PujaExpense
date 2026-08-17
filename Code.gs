/**
 * Houston Durgabari Puja Purchase request and approval tracking backend script.
 * 
 * Create a spreadsheet with ID: 1VrL5X7mUztutFNTiZNNunK3sv0ug8BovzTlE9LklpNY
 * And add the following tabs: "Items", "LookUp", "RBAC", "Budget"
 * 
 * Place this code in Extensions -> Apps Script.
 */

var SPREADSHEET_ID = "1VrL5X7mUztutFNTiZNNunK3sv0ug8BovzTlE9LklpNY";

function getSpreadsheet() {
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (err) {
    // If permission or ID fails, fallback to active spreadsheet
    return SpreadsheetApp.getActiveSpreadsheet();
  }
}

/**
 * Serves the HTML Web App index page or handles quick-approval parameter links.
 */
function doGet(e) {
  var ss = getSpreadsheet();
  
  // API endpoint for external web apps (like Netlify/AI Studio) to fetch real live spreadsheet data!
  if (e && e.parameter && (e.parameter.api === 'getItemsData' || e.parameter.action === 'getData')) {
    var data = getItemsData();
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      data: data
    })).setMimeType(ContentService.MimeType.JSON);
  }

  // Handle direct quick action approval parameters from Chairman Email
  if (e && e.parameter && e.parameter.action && e.parameter.id) {
    var action = e.parameter.action;
    var id = parseInt(e.parameter.id, 10);
    var targetStatus = 'Accepted';
    if (action === 'paid') {
      targetStatus = 'Paid';
    } else if (action === 'reject' || action === 'cancel') {
      targetStatus = 'Rejected';
    }
    
    var result = updatePaymentStatus(id, targetStatus);
    
    var htmlContent = '<html><head>' +
      '<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@600&family=Inter:wght@400;500&display=swap" rel="stylesheet">' +
      '<style>' +
      'body { font-family: "Inter", sans-serif; background: #f8fafc; color: #1e293b; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 20px; text-align: center; }' +
      '.card { background: white; padding: 40px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1); max-width: 480px; width: 100%; }' +
      '.accent { height: 6px; background: linear-gradient(to right, #f59e0b, #d97706); border-radius: 6px 6px 0 0; margin: -40px -40px 30px -40px; }' +
      'h1 { font-family: "Space Grotesk", sans-serif; color: #0f172a; margin-bottom: 8px; font-size: 24px; }' +
      'p { font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 25px; }' +
      '.badge { display: inline-block; padding: 6px 14px; font-size: 11px; font-weight: bold; text-transform: uppercase; border-radius: 9999px; }' +
      '.badge-success { background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }' +
      '.badge-error { background: #fff1f2; color: #be123c; border: 1px solid #fecdd3; }' +
      '</style></head><body><div class="card"><div class="accent"></div>';
      
    if (result.success) {
      htmlContent += '<h1>Action Recorded successfully</h1>' +
        '<p>Thank you, Chairman. The purchase request with ID <strong>#' + id + '</strong> has been processed. The status was updated to <strong style="color:#047857;">' + targetStatus + '</strong>.</p>' +
        '<span class="badge badge-success">Ledger Updated</span>';
    } else {
      htmlContent += '<h1>Operation failed</h1>' +
        '<p>There was an issue processing this decision: ' + result.message + '</p>' +
        '<span class="badge badge-error">Error</span>';
    }
    
    htmlContent += '</div></body></html>';
    return HtmlService.createHtmlOutput(htmlContent)
        .setTitle('Puja Purchase Action Recorded')
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  // Load main React SPA compiled index file
  return HtmlService.createTemplateFromFile('Index')
      .evaluate()
      .setTitle('Houston Durgabari Puja Purchase Tracker')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Standard server-side include helper.
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Get active user email.
 */
function getUserEmail() {
  try {
    return Session.getActiveUser().getEmail() || "";
  } catch (err) {
    return "";
  }
}

/**
 * Load Lookup lists, Budget limits, RBAC permissions, and active Item records.
 */
function getItemsData() {
  var ss = getSpreadsheet();
  
  // 1. Read Lookups
  var lookupSheet = ss.getSheetByName('LookUp');
  var lookups = { categories: [], statuses: [], payStatuses: [], purchasers: [], pujas: [], payTos: [], payModes: [], catSubcats: {} };
  if (lookupSheet) {
    var values = lookupSheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (values[i][0]) lookups.categories.push(values[i][0]);
      if (values[i][1]) lookups.statuses.push(values[i][1]);
      if (values[i][2]) lookups.payStatuses.push(values[i][2]);
      if (values[i][3]) lookups.purchasers.push(values[i][3]);
      if (values[i].length > 4 && values[i][4]) lookups.payTos.push(values[i][4]);
      if (values[i].length > 5 && values[i][5]) lookups.payModes.push(values[i][5]);
      if (values[i].length > 6 && values[i][6]) lookups.pujas.push(values[i][6]);
    }
  }

  // 1b. Read CatSubcat sheet
  var catSubcatSheet = ss.getSheetByName('CatSubcat');
  if (catSubcatSheet) {
    var catSubcatValues = catSubcatSheet.getDataRange().getValues();
    for (var j = 1; j < catSubcatValues.length; j++) {
      var catName = catSubcatValues[j][0];
      var subcatName = catSubcatValues[j][1];
      if (catName && subcatName) {
        if (!lookups.catSubcats[catName]) {
          lookups.catSubcats[catName] = [];
        }
        lookups.catSubcats[catName].push(subcatName);
      }
    }
  }

  // 2. Read RBAC
  var rbacSheet = ss.getSheetByName('RBAC');
  var rbac = [];
  if (rbacSheet) {
    var values = rbacSheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (values[i][0] && values[i][1]) {
        rbac.push({ role: values[i][0], email: values[i][1] });
      }
    }
  }

  // 3. Read Budget
  var budgetSheet = ss.getSheetByName('Budget');
  var budgets = [];
  if (budgetSheet) {
    var values = budgetSheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      if (values[i][0]) {
        budgets.push({ category: values[i][0], budget: parseFloat(values[i][1]) || 0 });
      }
    }
  }

  // 4. Read Items
  var itemsSheet = ss.getSheetByName('Items');
  var items = [];
  if (itemsSheet) {
    var values = itemsSheet.getDataRange().getValues();
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      if (row[0]) {
        items.push({
          id: parseInt(row[0], 10),
          date: Utilities.formatDate(new Date(row[1]), Session.getScriptTimeZone(), "yyyy-MM-dd"),
          requester: row[2],
          reqEmail: row[3],
          teamLead: row[4],
          tlEmail: row[5],
          category: row[6],
          description: row[7],
          amount: parseFloat(row[8]) || 0,
          purchaser: row[9],
          payStatus: row[10],
          status: row[11],
          timestamp: row[12] instanceof Date ? Utilities.formatDate(row[12], Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss") : String(row[12]),
          filename: row[13],
          reqPhone: row[14] || "",
          subCategory: row.length > 15 ? (row[15] || "") : "",
          puja: row.length > 16 ? (row[16] || "") : "",
          payTo: row.length > 17 ? (row[17] || "") : "",
          payMode: row.length > 18 ? (row[18] || "") : "",
          zelleId: row.length > 19 ? (row[19] || "") : "",
          estimateId: (row.length > 20 && row[20]) ? parseInt(row[20], 10) : undefined
        });
      }
    }
  }

  return {
    lookups: lookups,
    rbac: rbac,
    budgets: budgets,
    items: items,
    activeUserEmail: getUserEmail()
  };
}

/**
 * Appends a new purchase request. Triggers Drive upload if file is attached,
 * and distributes the 4 email workflows.
 */
function submitPurchaseRequest(data, fileBase64OrArray, fileName, fileMimeType) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName('Items');
  if (!sheet) {
    return { success: false, message: 'Items tab not found in the spreadsheet.' };
  }

  var timestamp = new Date();
  var id = Math.floor(timestamp.getTime() / 1000);
  var dateStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "yyyy-MM-dd");
  var timestampStr = Utilities.formatDate(timestamp, Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm:ss");
  
  var documentUrls = [];
  
  // Create attachments in Google Drive if uploaded
  if (Array.isArray(fileBase64OrArray)) {
    for (var i = 0; i < fileBase64OrArray.length; i++) {
      var f = fileBase64OrArray[i];
      if (f.base64 && f.name && f.mimeType) {
        try {
          var fileBytes = Utilities.base64Decode(f.base64);
          var blob = Utilities.newBlob(fileBytes, f.mimeType, f.name);
          
          var folders = DriveApp.getFoldersByName('Puja Purchases Attachments');
          var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Puja Purchases Attachments');
          
          var file = folder.createFile(blob);
          file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
          documentUrls.push(file.getUrl());
        } catch (uploadErr) {
          documentUrls.push("File Upload Failed for " + f.name + ": " + uploadErr.toString());
        }
      }
    }
  } else if (fileBase64OrArray && fileName && fileMimeType) {
    try {
      var fileBytes = Utilities.base64Decode(fileBase64OrArray);
      var blob = Utilities.newBlob(fileBytes, fileMimeType, fileName);
      
      var folders = DriveApp.getFoldersByName('Puja Purchases Attachments');
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Puja Purchases Attachments');
      
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      documentUrls.push(file.getUrl());
    } catch (uploadErr) {
      documentUrls.push("File Upload Failed: " + uploadErr.toString());
    }
  }

  var documentUrl = documentUrls.join(", ");

  // Row columns index:
  // A: ID, B: Date, C: Requester, D: ReqEmail, E: TeamLead, F: TLEmail, G: Category, H: Description, I: Amount, J: Purchaser, K: PayStatus, L: Status, M: Timestamp, N: Filename, O: ReqPhone, P: Empty, Q: Puja, R: Pay To, S: Sub-Category
  var rowData = [
    id,
    dateStr,
    data.requester,
    data.reqEmail,
    data.teamLead,
    data.tlEmail,
    data.category,
    data.description,
    data.amount,
    data.purchaser,
    "New", // PayStatus
    data.status, // Estimate or Actual
    timestampStr,
    documentUrl,
    data.reqPhone || "",
    data.subCategory || "", // Column P (Expense Sub-Category selection)
    data.puja || "", // Column Q (Puja type selection)
    data.payTo || "", // Column R (Pay To selection)
    data.payMode || "", // Column S (PayMode selection)
    data.zelleId || "", // Column T (ZelleID or Payment instructions)
    data.estimateId || "" // Column U (estimateId)
  ];

  sheet.appendRow(rowData);

  // Send Emails
  try {
    sendAlertEmails(id, dateStr, data, documentUrl);
  } catch (emailErr) {
    // Return successful sheet write even if mail server fails to send
    return { success: true, id: id, warning: "Sheet updated, but email distribution failed: " + emailErr.toString() };
  }

  return { success: true, id: id };
}

/**
 * Looks up executive emails from the RBAC sheet.
 */
function getExecutiveEmails() {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName('RBAC');
  var execs = { president: "president@durgabari.org", chairman: "president@durgabari.org", treasurer: "treasurer@durgabari.org", secretary: "secretary@durgabari.org" };
  
  if (sheet) {
    var values = sheet.getDataRange().getValues();
    var secretaryEmails = [];
    var treasurerEmails = [];
    for (var i = 1; i < values.length; i++) {
      var role = values[i][0];
      var email = values[i][1];
      if (role === 'Chairman' || role === 'President') {
        execs.chairman = email;
        execs.president = email;
      }
      else if (role === 'Treasurer') {
        if (email && email.trim()) {
          treasurerEmails.push(email.trim());
        }
      }
      else if (role === 'Secretary') {
        if (email && email.trim()) {
          secretaryEmails.push(email.trim());
        }
      }
    }
    if (treasurerEmails.length > 0) {
      execs.treasurer = treasurerEmails.join(",");
    }
    if (secretaryEmails.length > 0) {
      execs.secretary = secretaryEmails.join(",");
    }
  }
  return execs;
}

/**
 * Distributes the 4 required automated HTML notifications upon purchase submission.
 */
function sendAlertEmails(id, date, data, docUrl) {
  var execs = getExecutiveEmails();
  var webAppUrl = ScriptApp.getService().getUrl() || "";
  
  var documentRowHtml = "";
  if (docUrl) {
    var urls = docUrl.split(", ");
    var links = [];
    for (var i = 0; i < urls.length; i++) {
      var u = urls[i].trim();
      if (u) {
        var label = "View Document";
        if (urls.length > 1) {
          label = "Doc " + (i + 1);
        }
        links.push('<a href="' + u + '" target="_blank" style="color: #b45309; font-weight:bold; margin-right: 12px; text-decoration: underline;">' + label + '</a>');
      }
    }
    documentRowHtml = '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Invoice Link(s):</td><td style="padding: 8px;">' + links.join("") + '</td></tr>';
  }

  var isActual = (data.status === 'Actual');
  var reqType = isActual ? 'Payment' : 'Purchase';
  var reqTypeLower = isActual ? 'payment' : 'purchase';

  // Budget Check Alert Note (Over 10% of budget)
  var budgets = [];
  try {
    var ss = getSpreadsheet();
    var budgetSheet = ss.getSheetByName('Budget');
    if (budgetSheet) {
      var bValues = budgetSheet.getDataRange().getValues();
      for (var i = 1; i < bValues.length; i++) {
        if (bValues[i][0]) {
          budgets.push({ category: bValues[i][0], budget: parseFloat(bValues[i][1]) || 0 });
        }
      }
    }
  } catch (bErr) {
    // Fail silently
  }

  var catBudget = null;
  var dataCatLower = (data.category || '').trim().toLowerCase();
  for (var i = 0; i < budgets.length; i++) {
    var bCatLower = (budgets[i].category || '').trim().toLowerCase();
    if (bCatLower === dataCatLower) {
      catBudget = budgets[i];
      break;
    }
  }

  var budgetAmount = catBudget ? catBudget.budget : 0;

  // Cumulative Total Calculation for this category
  var cumulativeTotal = 0;
  try {
    var itemsSheet = ss.getSheetByName('Items');
    if (itemsSheet) {
      var values = itemsSheet.getDataRange().getValues();
      var targetCat = (data.category || '').trim().toLowerCase();
      for (var i = 1; i < values.length; i++) {
        var row = values[i];
        if (row[0]) {
          var rowCat = (row[6] || '').toString().trim().toLowerCase();
          var rowPayStatus = (row[10] || '').toString().trim();
          if (rowCat === targetCat && rowPayStatus !== 'Rejected') {
            cumulativeTotal += parseFloat(row[8]) || 0;
          }
        }
      }
    }
  } catch (itemsErr) {
    // Fail silently
  }

  // Fallback: If cumulativeTotal is somehow 0 or less than current amount, ensure it includes at least the current amount
  if (cumulativeTotal < data.amount) {
    cumulativeTotal = data.amount;
  }

  var overTenPercentWarning = '';
  if (budgetAmount > 0) {
    var isOverTwentyFivePercent = data.amount > (budgetAmount * 0.25);
    if (isOverTwentyFivePercent) {
      overTenPercentWarning += '<p style="color: #ef4444; font-weight: bold; margin: 5px 0; font-size: 14px;">Note: The submitted amount is greater than 25% of the budget.</p>';
    }
    
    var isOverEightyFivePercent = cumulativeTotal > (budgetAmount * 0.85);
    if (isOverEightyFivePercent) {
      overTenPercentWarning += '<p style="color: #ef4444; font-weight: bold; margin: 5px 0; font-size: 14px;">Note: The cumulative total request for this category is greater than 85% of the budget.</p>';
    }
  }

  // 1. Requester Confirmation Email
  var reqBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
    '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
    '<h3 style="color: #475569;">' + reqType + ' Request Submitted Successfully</h3>' +
    '<p>Dear <strong>' + data.requester + '</strong>,</p>' +
    '<p>Your ' + reqTypeLower + ' request has been recorded and is currently in queue for approval. Details are below:</p>' +
    '<table style="width: 100%; border-collapse: collapse; margin: 15px 0;">' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#' + id + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">' + (data.category || '') + '</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">' + (data.subCategory || '') + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">' + (data.puja || 'General') + '</td></tr>' +
      (data.payTo ? '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">' + data.payTo + '</td></tr>' : '') +
      '<tr><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">' + data.description + '</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$' + data.amount.toFixed(2) + ' USD</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Status Type:</td><td style="padding: 8px;">' + data.status + '</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">' + data.purchaser + '</td></tr>' +
      documentRowHtml +
    '</table>' +
    '<p style="color: #64748b; font-size: 13px;">This is an automated confirmation. You will receive an email once the decision is processed.</p>' +
    '</div>';
  
  MailApp.sendEmail({
    to: data.reqEmail,
    subject: "[SUBMITTED] " + reqType + " Request Confirmation #" + id,
    htmlBody: reqBody
  });

  // 2. Team Lead Notification (if provided)
  if (data.tlEmail && data.teamLead) {
    var tlBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
      '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
      '<h3 style="color: #475569;">' + reqType + ' Notification for Team Lead Verification</h3>' +
      '<p>Dear <strong>' + data.teamLead + '</strong>,</p>' +
      '<p>A member of your sub-committee, <strong>' + data.requester + '</strong> (' + data.reqEmail + '), has submitted a ' + reqTypeLower + ' request for your tracking awareness.</p>' +
      '<table style="width: 100%; border-collapse: collapse; margin: 15px 0;">' +
        '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#' + id + '</td></tr>' +
        '<tr><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">' + (data.category || '') + '</td></tr>' +
        '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">' + (data.subCategory || '') + '</td></tr>' +
        '<tr><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">' + (data.puja || 'General') + '</td></tr>' +
        (data.payTo ? '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">' + data.payTo + '</td></tr>' : '') +
        '<tr><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">' + data.description + '</td></tr>' +
        '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$' + data.amount.toFixed(2) + ' USD</td></tr>' +
        '<tr><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">' + data.purchaser + '</td></tr>' +
      '</table>' +
      '<p>No action is required from you. The executive board will review this request shortly.</p>' +
      '</div>';
    
    MailApp.sendEmail({
      to: data.tlEmail,
      subject: "[INFO] Team " + reqType + " Request by " + data.requester + " #" + id,
      htmlBody: tlBody
    });
  }

  // 3. Treasurer & Secretary Notification Email
  var auditBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
    '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
    '<h3 style="color: #475569;">New ' + reqType + ' Request Alert (Treasurer/Secretary Copy)</h3>' +
    '<p>A new ' + reqTypeLower + ' request has been submitted for budget tracking and recording:</p>' +
    overTenPercentWarning +
    '<table style="width: 100%; border-collapse: collapse; margin: 15px 0;">' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold; width: 35%;">Item ID:</td><td style="padding: 8px; font-family: monospace;">#' + id + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Requester:</td><td style="padding: 8px;">' + data.requester + ' (' + data.reqEmail + ')' + (data.reqPhone ? ' / ' + data.reqPhone : '') + '</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Category:</td><td style="padding: 8px;">' + (data.category || '') + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Sub Category:</td><td style="padding: 8px;">' + (data.subCategory || '') + '</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Associated Puja:</td><td style="padding: 8px;">' + (data.puja || 'General') + '</td></tr>' +
      (data.payTo ? '<tr><td style="padding: 8px; font-weight: bold;">Pay To:</td><td style="padding: 8px;">' + data.payTo + '</td></tr>' : '') +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Description:</td><td style="padding: 8px;">' + data.description + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Amount:</td><td style="padding: 8px; color: #b45309; font-weight: bold;">$' + data.amount.toFixed(2) + ' USD</td></tr>' +
      '<tr style="background: #f8fafc;"><td style="padding: 8px; font-weight: bold;">Purchaser:</td><td style="padding: 8px;">' + data.purchaser + '</td></tr>' +
      '<tr><td style="padding: 8px; font-weight: bold;">Type:</td><td style="padding: 8px;">' + data.status + '</td></tr>' +
      documentRowHtml +
    '</table>' +
    '<p>This has been recorded in the central ledger sheets as read-only record.</p>' +
    '</div>';

  var recipientsList = execs.treasurer + "," + execs.secretary;
  MailApp.sendEmail({
    to: recipientsList,
    subject: "[TREASURY ALERT] New " + reqType + " Request #" + id,
    htmlBody: auditBody
  });

  // 4. Chairman Action Email (with Accept and Cancel quick links)
  var acceptLink = webAppUrl + "?action=accept&id=" + id;
  var rejectLink = webAppUrl + "?action=reject&id=" + id;

  var presBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
    '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
    '<h3 style="color: #b45309; border-bottom: 2px solid #fef3c7; padding-bottom: 8px;">ACTION REQUIRED: Approve ' + reqType + ' Request</h3>' +
    '<p>Dear Puja Chairman,</p>' +
    '<p>A new ' + reqTypeLower + ' request has been submitted and awaits your executive decision:</p>' +
    overTenPercentWarning +
    '<div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 12px; margin: 15px 0;">' +
      '<strong>Requester:</strong> ' + data.requester + ' (' + data.reqEmail + (data.reqPhone ? ', Phone: ' + data.reqPhone : '') + ')<br/>' +
      '<strong>Associated Puja:</strong> ' + (data.puja || 'General') + '<br/>' +
      '<strong>Category:</strong> ' + (data.category || '') + '<br/>' +
      '<strong>Sub Category:</strong> ' + (data.subCategory || '') + '<br/>' +
      (data.payTo ? '<strong>Pay To:</strong> ' + data.payTo + '<br/>' : '') +
      '<strong>Amount:</strong> <span style="font-size: 18px; color: #b45309; font-weight: bold;">$' + data.amount.toFixed(2) + ' USD</span><br/>' +
      '<strong>Description:</strong> ' + data.description + '<br/>' +
      '<strong>Purchaser:</strong> ' + data.purchaser + ' (' + data.status + ')' +
    '</div>' +
    '<p style="font-weight: bold; margin-top: 25px; text-align: center;">Choose an executive action below to process instantly:</p>' +
    '<div style="display: flex; justify-content: center; gap: 15px; margin: 20px 0; text-align: center;">' +
      '<a href="' + acceptLink + '" style="background-color: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-right: 15px; display: inline-block;">[ACCEPT REQUEST]</a>' +
      '<a href="' + rejectLink + '" style="background-color: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">[REJECT / CANCEL]</a>' +
    '</div>' +
    '<p style="color: #64748b; font-size: 11px; text-align: center; margin-top: 20px;">' +
      'Clicking these buttons will instantly process the ledger and automatically send a notification decision to the team lead and requester.' +
    '</p>' +
    '</div>';

  MailApp.sendEmail({
    to: execs.president,
    subject: "[ACTION REQUIRED] " + reqType + " Approval Request #" + id,
    htmlBody: presBody
  });
}

/**
 * Updates payment status of a given record. Triggered by President email clicks
 * or by Treasurer actions inside the interactive Dashboard.
 */
function updatePaymentStatus(id, newStatus) {
  var ss = getSpreadsheet();
  var sheet = ss.getSheetByName('Items');
  if (!sheet) {
    return { success: false, message: 'Items sheet tab not found.' };
  }

  var values = sheet.getDataRange().getValues();
  var rowIndex = -1;
  var targetRowData = null;

  for (var i = 1; i < values.length; i++) {
    if (parseInt(values[i][0], 10) === id) {
      rowIndex = i + 1; // row number is 1-indexed
      targetRowData = values[i];
      break;
    }
  }

  if (rowIndex === -1) {
    return { success: false, message: 'Transaction ID #' + id + ' not found in sheet.' };
  }

  // Update PayStatus column (Column K, index 10)
  sheet.getRange(rowIndex, 11).setValue(newStatus);

  // Send Final Status decision email to requester & team lead if accepted/rejected
  if (newStatus === 'Accepted' || newStatus === 'Rejected') {
    try {
      var isAccepted = (newStatus === 'Accepted');
      var statusText = isAccepted ? 'ACCEPTED' : 'REJECTED';
      var color = isAccepted ? '#10b981' : '#ef4444';

      var requesterEmail = targetRowData[3];
      var requesterName = targetRowData[2];
      var category = targetRowData[6] || "";
      var subCategory = targetRowData.length > 15 ? (targetRowData[15] || "") : "";
      var description = targetRowData[7];
      var amount = parseFloat(targetRowData[8]) || 0;
      var teamLeadEmail = targetRowData[5];

      var isActual = (targetRowData[11] === 'Actual');
      var reqType = isActual ? 'Payment' : 'Purchase';
      var reqTypeLower = isActual ? 'payment' : 'purchase';

      var decisionBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
        '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
        '<h3 style="color: ' + color + ';">' + reqType + ' Request Decision: ' + statusText + '</h3>' +
        '<p>Dear <strong>' + requesterName + '</strong>,</p>' +
        '<p>Your ' + reqTypeLower + ' request with ID <strong>#' + id + '</strong> has been <strong>' + statusText.toLowerCase() + '</strong> by the Puja committee executive board.</p>' +
        '<div style="border-left: 4px solid ' + color + '; padding: 12px; margin: 15px 0; background-color: #f8fafc;">' +
          '<strong>Category:</strong> ' + category + '<br/>' +
          '<strong>Sub Category:</strong> ' + subCategory + '<br/>' +
          '<strong>Amount:</strong> $' + amount.toFixed(2) + ' USD<br/>' +
          '<strong>Description:</strong> ' + description + '<br/>' +
          '<strong>Decision Status:</strong> <span style="font-weight: bold; color: ' + color + ';">' + statusText + '</span>' +
        '</div>' +
        '<p>For any queries, please connect directly with the Puja Treasurer or Chairman.</p>' +
        '</div>';

      MailApp.sendEmail({
        to: requesterEmail,
        subject: "[DECISION: " + statusText + "] " + reqType + " Request #" + id,
        htmlBody: decisionBody
      });

      // Notify Lead
      if (teamLeadEmail) {
        MailApp.sendEmail({
          to: teamLeadEmail,
          subject: "[DECISION: " + statusText + "] Team " + reqType + " Request #" + id,
          htmlBody: decisionBody
        });
      }

      // Notify DBTreasurer ONLY if an Actual payment request is accepted
      if (isAccepted && isActual) {
        var dbTreasurerEmails = [];
        var rbacSheet = ss.getSheetByName('RBAC');
        if (rbacSheet) {
          var rbacVals = rbacSheet.getDataRange().getValues();
          for (var r = 1; r < rbacVals.length; r++) {
            if (rbacVals[r][0] === 'DBTreasurer' && rbacVals[r][1]) {
              dbTreasurerEmails.push(rbacVals[r][1].toString().trim());
            }
          }
        }
        if (dbTreasurerEmails.length === 0) {
          dbTreasurerEmails.push('dbtreasurer@durgabari.org');
        }

        var payMode = targetRowData.length > 18 ? (targetRowData[18] || "Selected Payment Mode") : "Selected Payment Mode";
        var zelleId = targetRowData.length > 19 ? (targetRowData[19] || "") : "";
        var reqPhone = targetRowData.length > 14 && targetRowData[14] ? targetRowData[14] : "";
        var payTo = targetRowData.length > 17 && targetRowData[17] ? targetRowData[17] : "";
        var payModeLower = payMode.toLowerCase();
        var payDetailLine = '';
        if (payModeLower === 'zelle' && zelleId) {
          payDetailLine = '<strong>Zelle ID:</strong> ' + zelleId + '<br/>';
        } else if (payModeLower === 'other' && zelleId) {
          payDetailLine = '<strong>Payment Instructions:</strong> ' + zelleId + '<br/>';
        } else if (zelleId) {
          payDetailLine = '<strong>Payment Details:</strong> ' + zelleId + '<br/>';
        }

        var dbTreasBody = '<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">' +
          '<h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>' +
          '<h3 style="color: #10b981; border-bottom: 2px solid #a7f3d0; padding-bottom: 8px;">[ACTION REQUIRED] Payment Request Approved for Payment</h3>' +
          '<p>Dear Durgabari Treasurer,<br/>The subject Payment Request is approved for payment by the Puja Committee and to make payment as per details below.</p>' +
          '<div style="border-left: 4px solid #10b981; padding: 12px; margin: 15px 0; background-color: #f8fafc;">' +
            '<strong>Item ID:</strong> #' + id + '<br/>' +
            '<strong>Requester:</strong> ' + requesterName + ' (' + requesterEmail + (reqPhone ? ', Phone: ' + reqPhone : '') + ')<br/>' +
            '<strong>Category:</strong> ' + category + '<br/>' +
            '<strong>Sub Category:</strong> ' + subCategory + '<br/>' +
            '<strong>Amount:</strong> $' + amount.toFixed(2) + ' USD<br/>' +
            '<strong>Description:</strong> ' + description + '<br/>' +
            (payTo ? '<strong>Pay To:</strong> ' + payTo + '<br/>' : '') +
            '<strong>Payment Mode:</strong> ' + payMode + '<br/>' +
            payDetailLine +
            '<strong>Status:</strong> Approved / Actual Payment' +
          '</div>' +
          '<p style="color: #64748b; font-size: 12px; margin-top: 20px;">' +
            'Please proceed with processing the payment as requested.' +
          '</p>' +
        '</div>';

        for (var dbt = 0; dbt < dbTreasurerEmails.length; dbt++) {
          MailApp.sendEmail({
            to: dbTreasurerEmails[dbt],
            subject: "[ACTION REQUIRED] Payment Request Approved for Payment #" + id,
            htmlBody: dbTreasBody
          });
        }
      }

    } catch (e) {
      // Log error but proceed
      Logger.log("Decision notifications failed: " + e.toString());
    }
  }

  return { success: true };
}

/**
 * Generates and sends a 6-digit One-Time Passcode (OTP) to the specified email.
 */
function sendOTP(email) {
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    return { success: false, message: "Invalid email address." };
  }
  
  var cleanEmail = email.trim().toLowerCase();
  var otp = Math.floor(100000 + Math.random() * 900000).toString();
  var expires = new Date().getTime() + 10 * 60 * 1000; // 10 minutes expiry
  
  var otpData = {
    otp: otp,
    expires: expires
  };
  
  try {
    var props = PropertiesService.getScriptProperties();
    props.setProperty("OTP_" + cleanEmail, JSON.stringify(otpData));
    
    // Send OTP Email
    var body = '<div style="font-family: Arial, sans-serif; max-width: 500px; padding: 25px; border: 1px solid #e2e8f0; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">' +
      '<div style="text-align: center; margin-bottom: 20px;">' +
        '<span style="font-size: 24px; font-weight: bold; color: #d97706;">Houston Durgabari Puja</span>' +
      '</div>' +
      '<h3 style="color: #1e293b; margin-top: 0; text-align: center;">Your Verification Passcode</h3>' +
      '<p>Hello,</p>' +
      '<p>You requested a secure sign-in to the Houston Durgabari Puja Purchase Request & Approvals System.</p>' +
      '<p>Please use the following 6-digit passcode to verify your identity. This code is valid for <strong>10 minutes</strong>:</p>' +
      '<div style="background: #fffbeb; border: 1px dashed #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">' +
        '<span style="font-family: monospace; font-size: 32px; font-weight: bold; color: #b45309; letter-spacing: 4px;">' + otp + '</span>' +
      '</div>' +
      '<p style="color: #64748b; font-size: 12px; line-height: 1.5;">' +
        'If you did not request this verification code, you can safely ignore this email. Your account remains secure.' +
      '</p>' +
      '<hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;" />' +
      '<p style="color: #94a3b8; font-size: 11px; text-align: center; margin-bottom: 0;">' +
        'Automated Security Notification &bull; Houston Durgabari Puja Society' +
      '</p>' +
    '</div>';
    
    MailApp.sendEmail({
      to: cleanEmail,
      subject: "[VERIFICATION CODE] " + otp + " is your Durgabari Puja Sign-In Passcode",
      htmlBody: body
    });
    
    return { success: true };
  } catch (err) {
    return { success: false, message: "Failed to send verification email: " + err.toString() };
  }
}

/**
 * Verifies the OTP entered by the user.
 */
function verifyOTP(email, enteredOtp) {
  if (!email || !enteredOtp) {
    return { success: false, message: "Email and passcode are required." };
  }
  
  var cleanEmail = email.trim().toLowerCase();
  var enteredClean = enteredOtp.trim();
  
  try {
    var props = PropertiesService.getScriptProperties();
    var key = "OTP_" + cleanEmail;
    var dataStr = props.getProperty(key);
    
    if (!dataStr) {
      return { success: false, message: "No verification request found for this email. Please request a new code." };
    }
    
    var data = JSON.parse(dataStr);
    var now = new Date().getTime();
    
    if (now > data.expires) {
      props.deleteProperty(key);
      return { success: false, message: "The verification code has expired. Please request a new one." };
    }
    
    if (data.otp !== enteredClean) {
      return { success: false, message: "Incorrect verification code. Please check your email and try again." };
    }
    
    // OTP matches! Clear it so it cannot be reused.
    props.deleteProperty(key);
    
    return { success: true, email: cleanEmail };
  } catch (err) {
    return { success: false, message: "Verification error: " + err.toString() };
  }
}

/**
 * Handles POST requests from external web apps (Netlify, AI Studio, etc.)
 */
function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var action = payload.action;
    var data = payload.data;
    
    if (action === 'submit' && data) {
      var res = addPurchaseRequest(data);
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        result: res
      })).setMimeType(ContentService.MimeType.JSON);
    } else if (action === 'updateStatus' && payload.id && payload.status) {
      var resStatus = updatePaymentStatus(payload.id, payload.status);
      return ContentService.createTextOutput(JSON.stringify(resStatus)).setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: "Unknown action"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
