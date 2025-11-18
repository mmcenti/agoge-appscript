const assert = require("node:assert/strict");
const test = require("node:test");
const { loadCode } = require("./helpers/loadCode");

const cloneMatrix = (matrix) => matrix.map((row) => [...row]);

const createSheetStub = (rangeConfig) => {
  const ranges = Object.entries(rangeConfig).reduce((acc, [address, data]) => {
    acc[address] = {
      value: data.value,
      values: data.values ? cloneMatrix(data.values) : undefined,
    };
    return acc;
  }, {});

  const insertRowsCalls = [];

  return {
    getRange(address) {
      const rangeData = ranges[address];
      if (!rangeData) {
        throw new Error(`No stub provided for range ${address}`);
      }
      return {
        getValue: () => {
          if (typeof rangeData.value === "undefined") {
            throw new Error(`Range ${address} does not have a scalar value`);
          }
          return rangeData.value;
        },
        setValue: (nextValue) => {
          rangeData.value = nextValue;
        },
        getValues: () => {
          if (!rangeData.values) {
            throw new Error(`Range ${address} does not have a 2D value`);
          }
          return cloneMatrix(rangeData.values);
        },
        setValues: (nextValues) => {
          rangeData.values = cloneMatrix(nextValues);
        },
      };
    },
    getLastRow: () => 100,
    insertRows: (rowIndex) => insertRowsCalls.push(rowIndex),
    __ranges: ranges,
    __insertRowsCalls: insertRowsCalls,
  };
};

const createSpreadsheetAppStub = (sheetsByName) => ({
  getActive: () => ({
    getSheetByName: (name) => sheetsByName[name] ?? null,
  }),
});

const createMailAppStub = () => {
  const sent = [];
  return {
    sent,
    sendEmail(recipient, subject, body) {
      sent.push({ recipient, subject, body });
    },
  };
};

test("accountability sends a congratulatory message when all warriors hit goals", () => {
  const pushupSheet = createSheetStub({
    Q75: { value: 150 },
    R75: { value: 200 },
    S75: { value: 250 },
    C36: { value: 30 }, // 30 * 5 = 150
    E36: { value: 40 },
    G36: { value: 50 },
    E6: { value: 0 },
  });

  const squatSheet = createSheetStub({
    Q75: { value: 150 },
    R75: { value: 200 },
    S75: { value: 250 },
    C36: { value: 30 },
    E36: { value: 40 },
    G36: { value: 50 },
    E6: { value: 0 },
  });

  const SpreadsheetApp = createSpreadsheetAppStub({
    "McKooris Dashboard": pushupSheet,
    "Squats!": squatSheet,
  });

  const MailApp = createMailAppStub();

  const context = loadCode({
    SpreadsheetApp,
    MailApp,
  });

  assert.ok(typeof context.accountability === "function", "accountability exported");

  context.accountability();

  assert.equal(MailApp.sent.length, 1);
  const email = MailApp.sent[0];
  assert.equal(email.recipient, "8039600557@vtext.com,8032609801@vtext.com");
  assert.equal(email.subject, "");
  assert.ok(
    email.body.includes("[Pushups]"),
    "Email should include pushups summary"
  );
  assert.ok(
    email.body.includes("[Squats]"),
    "Email should include squats summary"
  );
  assert.ok(
    email.body.includes("battle this week has been won"),
    "Success email should include victory message"
  );
  assert.equal(pushupSheet.__ranges.E6.value, 0);
  assert.equal(squatSheet.__ranges.E6.value, 0);
});

test("accountability records catchup pushups and sends failure summary", () => {
  const pushupSheet = createSheetStub({
    Q75: { value: 140 }, // 10 short
    R75: { value: 200 },
    S75: { value: 250 },
    C36: { value: 30 },
    E36: { value: 40 },
    G36: { value: 50 },
    E6: { value: 0 },
  });

  const squatSheet = createSheetStub({
    Q75: { value: 150 },
    R75: { value: 200 },
    S75: { value: 250 },
    C36: { value: 30 },
    E36: { value: 40 },
    G36: { value: 50 },
    E6: { value: 0 },
  });

  const SpreadsheetApp = createSpreadsheetAppStub({
    "McKooris Dashboard": pushupSheet,
    "Squats!": squatSheet,
  });

  const MailApp = createMailAppStub();

  const context = loadCode({
    SpreadsheetApp,
    MailApp,
  });

  context.accountability();

  assert.equal(
    pushupSheet.__ranges.E6.value,
    10,
    "Catchup pushups should equal the deficit"
  );
  assert.equal(
    squatSheet.__ranges.E6.value,
    0,
    "Squat catchup should remain zero when goals are met"
  );
  assert.equal(MailApp.sent.length, 1);
  const email = MailApp.sent[0];
  assert.ok(
    email.body.includes("Morgan failed Pushups! (140/150)"),
    "Failure email should list missing warrior"
  );
});

test("inputDay prepends a blank entry on both dashboard sheets", () => {
  const dashboardSheet = createSheetStub({
    "B50:G": { values: [["old-date", "", 1, 2, 3, ""]], value: undefined },
  });

  const squatsSheet = createSheetStub({
    "B50:G": { values: [["squat-old", "", 4, 5, 6, ""]], value: undefined },
  });

  const SpreadsheetApp = {
    getActive: () => ({
      getSheetByName: (name) => {
        if (name === "McKooris Dashboard") {
          return dashboardSheet;
        }
        if (name === "Squats!") {
          return squatsSheet;
        }
        return null;
      },
    }),
  };

  const MailApp = createMailAppStub();

  const context = loadCode({
    SpreadsheetApp,
    MailApp,
    Utilities: {
      formatDate: () => "01/02/25",
    },
  });

  context.inputDay();

  const dashboardValues = dashboardSheet.__ranges["B50:G"].values;
  const squatsValues = squatsSheet.__ranges["B50:G"].values;

  assert.equal(dashboardValues[0][0], "01/02/25");
  assert.equal(squatsValues[0][0], "01/02/25");
  assert.equal(dashboardValues.length, 2, "New row should be added to dashboard sheet");
  assert.equal(squatsValues.length, 2, "New row should be added to squats sheet");
  assert.equal(dashboardSheet.__insertRowsCalls.length, 1);
  assert.equal(squatsSheet.__insertRowsCalls.length, 1);
});

