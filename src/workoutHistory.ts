var warriorsTracker: WarriorTracker[] = [
    {
      "name": "Morgan",
      "pronoun": "his",
      "goal_cell": "G6",
      "weekly_reps": "S30",
    },
    {
      "name": "Austin",
      "pronoun": "his",
      "goal_cell": "J6",
      "weekly_reps": "T30",
    },
  ]
  
  declare var activities: string[];
  declare var PHONE_TRACKER: string;
  activities = ["25 Muscle Ups", "1 Mile Fast Run", "3 Minutes of Handstands", "100 Pull Ups", "50 Toes to Bar", "25 Straight Bar Dips", "50 Clapping Pull Ups"];
  
  PHONE_TRACKER = "8039600557@vtext.com,8032609801@vtext.com"; // morgan, austin
  // PHONE_TRACKER = "8039600557@vtext.com"; // morgan
  var ENTRY_RANGE_TRACKER = "B8:D"
  var CHECKBOX_ENTRY_RANGE_TRACKER = "C8:D"
  var DATE_RANGE_TRACKER = "B8:B"
  var NAUGHTY_RANGE_TRACKER = "F12:K"
  
  var SHEET_NAME_TRACKER = "Workout History"
  var MESSAGES_TRACKER = [
    "You can do better. Get it next week!",
    "I'm disappointed. I believe in you to do better.",
    "Womp womp. Maybe next week.",
    "Maybe next time you won't forget.",
    "Drop and give me 50!",
  ]
  
  function hitGoalTracker(amountDone: number, goal: number): boolean {
    if (amountDone < goal) {
      return false
    }
    return true
  }
  
  function updateNaughtyList(sheet: GoogleAppsScript.Spreadsheet.Sheet, warrior: WarriorTracker): void {
    var naughtyList = sheet.getRange(NAUGHTY_RANGE_TRACKER);
    var naughtyListValues = naughtyList.getValues();
  
    var random = Math.floor(Math.random() * activities.length);
    var newValue = [Utilities.formatDate(new Date(), "GMT+1", "MM/dd/yyyy"), warrior.name, activities[random], "", "", false]
  
    naughtyListValues.unshift(newValue) // add to beginning of values
    sheet.insertRows(sheet.getLastRow()) // insert row to accomadate new entry
    naughtyList = sheet.getRange(NAUGHTY_RANGE_TRACKER) // get new range with row added
    naughtyList.setValues(naughtyListValues) // set values
  
    // Setup checkboxes
    var range = sheet.getRange(getLastRowForNaughtyRangeTracker(sheet));
    var rule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
    range.setDataValidation(rule);
  }
  
  function accountabilityTracker(): void {
    var ss = SpreadsheetApp.getActive();
    var sheet = ss.getSheetByName(SHEET_NAME_TRACKER);
  
    var body = ""
    var didWeHitOurGoal = true
  
    for (var warrior of warriorsTracker) {
      var daysDone = Number(sheet.getRange(warrior.weekly_reps).getValue());
      var goal = Number(sheet.getRange(warrior.goal_cell).getValue());
      console.log(`Warrior: ${warrior.name}, Days Completed: ${daysDone}, Goal: ${goal}`);
  
      if (!hitGoalTracker(daysDone, goal)) {
        didWeHitOurGoal = false
        updateNaughtyList(sheet, warrior)
        var m = `${warrior.name} failed to hit ${warrior.pronoun} goal (${daysDone}/${goal}) for the week.\n`
        console.log(m)
        body = body + m
      }
    }
  
    if (!didWeHitOurGoal){
      var m = MESSAGES_TRACKER[Math.floor(Math.random() * MESSAGES_TRACKER.length)]
      body = body + "\n" + m
      console.log("Body:\n", body);
      MailApp.sendEmail(PHONE_TRACKER, PHONE_TRACKER, "Workouts", body); 
    } else {
      console.log("Well done. Goals hit!")
      body = "\nWell done. Your future self and body will thank you. LGN Season!"
      console.log("Body:\n", body);
      MailApp.sendEmail(PHONE_TRACKER, PHONE_TRACKER, "Workouts", body); 
    }
  
    // Update naughty list
    // range = sheet.getRange(CATCHUP_CELL) // get new range with row added
    // range.setValue(catchup_pushups) // set values
    
  }
  
  function inputDayTracker(): void {
      var ss = SpreadsheetApp.getActive();
      var sheet = ss.getSheetByName(SHEET_NAME_TRACKER);
      var range = sheet.getRange(ENTRY_RANGE_TRACKER)
      var values = range.getValues();
      console.log(values)
      values.unshift([ new Date(),false, false]) // add to beginning of values
      sheet.insertRows(sheet.getLastRow()) // insert row to accomadate new entry
      range = sheet.getRange(ENTRY_RANGE_TRACKER) // get new range with row added
      range.setValues(values) // set values
      
      // Set checkbox data validations
      range = sheet.getRange(getLastRowForDateRangeTracker(sheet));
      var rule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
      range.setDataValidation(rule);
  
  }
  
  function getLastRowForDateRangeTracker(sheet: GoogleAppsScript.Spreadsheet.Sheet): string {
    var dates = sheet.getRange(DATE_RANGE_TRACKER).getValues();
    var last_row = dates.filter(String).length;
    return CHECKBOX_ENTRY_RANGE_TRACKER + (8+last_row-1)
  }
  
  function getLastRowForNaughtyRangeTracker(sheet: GoogleAppsScript.Spreadsheet.Sheet): string {
    var range = sheet.getRange("K12:K").getValues();
    var last_row = range.filter(String).length;
    var newRange = "K12:K" + (12+last_row-1)
    console.log(newRange)
    return newRange
  }
  