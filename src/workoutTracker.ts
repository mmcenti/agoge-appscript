
var WEIGH_IN_RANGE = "B37:C"
var TRACKER_RANGE = "E37:I"
var SHEET_NAME_TRACKER = "Workout Tracker"

function inputWeighInRow(): void {
    var ss = SpreadsheetApp.getActive();
    var sheet = ss.getSheetByName(SHEET_NAME_TRACKER);
    var range = sheet.getRange(WEIGH_IN_RANGE)
    var values = range.getValues();
    values.unshift([ new Date(),0.0]) // add to beginning of values
    values.pop() // remove last item
    //sheet.insertRows(sheet.getLastRow()) // insert row to accomadate new entry
    range = sheet.getRange(WEIGH_IN_RANGE) // get new range with row added
    range.setValues(values) // set values
}

function inputActivityRow(): void {
    var ss = SpreadsheetApp.getActive();
    var sheet = ss.getSheetByName(SHEET_NAME_TRACKER);
    var range = sheet.getRange(TRACKER_RANGE)
    var values = range.getValues();
    values.unshift([ new Date(),"","",0.0,"=IF(OR(F37=\"Run\", F37=\"Hike\"),G37/H37, \"\")"]) // add to beginning of values
    values.pop() // remove last item
    range = sheet.getRange(TRACKER_RANGE) // get new range with row added
    range.setValues(values) // set values
}