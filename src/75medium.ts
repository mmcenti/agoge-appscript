// const YETI = "Yeti 75 Medium";
// const EXERCISE = "Exercise 75 Medium";
// const COLD_PLUNGE = "Cold Plunge 75 Medium";
// const READ = "Read 75 Medium";
// const PRAYER = "Prayer 75 Medium";

// const SHEET_75 = "75 Medium Log";

// function seventyFiveMedium() {
//   const ss = SpreadsheetApp.getActive();
//   const sheet = ss.getSheetByName(SHEET_75);

//   const emails = [YETI, EXERCISE, COLD_PLUNGE, READ, PRAYER]
//   processEmails(sheet, emails)
// }

// function sendToSheet(sheet, date, typeStr) {
//   const Avals = sheet.getRange("A1:A").getValues();
//   const last  = Avals.filter(String).length;
//   const setValues = sheet.setActiveRange(sheet.getRange("A" + (last + 1) + ":B" + (last + 1)));
//   const val = typeStr.replace(/ 75 Medium/g,'');
//   const values = [[val, date]]; 
//   setValues.setValues(values);
//   console.log(`Sent to sheet for ${typeStr} email!`)
// }

// function processThreads(sheet, subject) {
//   var threads = GmailApp.search(`subject:"${subject}"`);
//   console.log(`Processing ${threads.length} emails for subject ${subject}...`)
  
//   for (let i = 0; i < threads.length; i++) {
//         const thread = threads[i];
//         const threadDate = thread.getLastMessageDate()
//         const date = Utilities.formatDate(threadDate, "GMT-4", "MM/dd/yyyy")
        
//         sendToSheet(sheet, date, subject);
//         thread.markRead();
//         thread.moveToTrash();
//   }

//   if(threads.length > 0) {
//     console.log(`Finished processing ${subject} emails!`)
//   }
// }

// function processEmails(sheet, subjects) {
//   for (let i=0; i<subjects.length; i++) {
//     processThreads(sheet, subjects[i])
//   }
// }
