// PHONE_RECIPIENTS feeds the single weekly accountability blast in sendAccountabilityEmail, so keeping it separate lets you include people who aren’t warriors (e.g., a coach) or use a different delivery list than the warrior roster.

// Code.tsLines 160-171
// const sendAccountabilityEmail = (body: string): void => {  MailApp.sendEmail(PHONE_RECIPIENTS, "", body);};
// Each warrior.phone drives targeted reminder pings inside sendExerciseReminder, so those per-warrior numbers are still required for the individual “you still owe reps” texts.

// Code.tsLines 242-271
//       const message = `${heading} Reminder to get ${left} reps in! (${progress.completed}/${target})`;      MailApp.sendEmail(        warrior.phone,        `${exercise.displayName} Reminder!`,        message      );
// If everyone who should receive the group blast is already in WARRIORS, you could drop the standalone constant and derive it (const recipients = WARRIORS.map((w) => w.phone).join(",");). But you still need the per-warrior phones for the reminder workflow, and the separate PHONE_RECIPIENTS constant gives you flexibility to add non-warrior recipients or a different distribution list.

const PHONE_RECIPIENTS = "8039600557@vtext.com,8032609801@vtext.com"; // morgan, austin
// const PHONE_RECIPIENTS = "8039600557@vtext.com"; // morgan

const WARRIORS: ReadonlyArray<Warrior> = [
  {
    name: "Morgan",
    phone: "8039600557@vtext.com",
    exercises: {
      pushups: {
        valueCell: "Q75",
        goalCell: "C36",
        lastWeekCell: "Q75",
      },
      squats: {
        valueCell: "Q75",
        goalCell: "C36",
        lastWeekCell: "Q75",
      },
    },
  },
  {
    name: "Austin",
    phone: "8032609801@vtext.com",
    exercises: {
      pushups: {
        valueCell: "R75",
        goalCell: "E36",
        lastWeekCell: "R75",
      },
      squats: {
        valueCell: "R75",
        goalCell: "E36",
        lastWeekCell: "R75",
      },
    },
  },
  {
    name: "Sam",
    phone: "9785782157@vtext.com",
    exercises: {
      pushups: {
        valueCell: "S75",
        goalCell: "G36",
        lastWeekCell: "S75",
      },
      squats: {
        valueCell: "S75",
        goalCell: "G36",
        lastWeekCell: "S75",
      },
    },
  },
];

const SHEET_NAMES = {
  DASHBOARD: "McKooris Dashboard",
  SQUATS: "Squats!",
} as const;

const ENTRY_RANGE = "B50:G";
const RUNNING_ENTRY_RANGE = "B52:G";
const CHALLENGE_ENTRY_RANGE = "B33:L";
const DAILY_SPLIT = 5;
const DEFAULT_CATCHUP_CELL = "E6";

interface ExerciseConfig {
  type: ExerciseType;
  displayName: string;
  sheetName: string;
  catchupCell: string;
  dailySplit: number;
}

const EXERCISES: readonly ExerciseConfig[] = [
  {
    type: "pushups",
    displayName: "Pushups",
    sheetName: SHEET_NAMES.DASHBOARD,
    catchupCell: DEFAULT_CATCHUP_CELL,
    dailySplit: DAILY_SPLIT,
  },
  {
    type: "squats",
    displayName: "Squats",
    sheetName: SHEET_NAMES.SQUATS,
    catchupCell: DEFAULT_CATCHUP_CELL,
    dailySplit: DAILY_SPLIT,
  },
] as const;

const ACCOUNTABILITY_MESSAGES: readonly string[] = [
  "SCUM OF THE EARTH.",
  "WEAK SAAAAAAAUCE.",
  "DO BETTER.",
  "WEAKLING. YOU SHOULD BE ASHAMED.",
];

const REMINDER_ENABLED = false;

const toNumber = (value: unknown): number => Number(value) || 0;

const getSheet = (
  sheetName: string = SHEET_NAMES.SQUATS
): GoogleAppsScript.Spreadsheet.Sheet | null => {
  const ss = SpreadsheetApp.getActive();
  return ss.getSheetByName(sheetName);
};

const getNumericValue = (
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  cell: string
): number => {
  return toNumber(sheet.getRange(cell).getValue());
};

const randomMessage = (messages: readonly string[]): string => {
  if (!messages.length) {
    return "";
  }
  const index = Math.floor(Math.random() * messages.length);
  return messages[index];
};

const hitGoal = (amountDone: number, goal: number): boolean => amountDone >= goal;

const getWarriorExerciseCells = (
  warrior: Warrior,
  exerciseType: ExerciseType
): WarriorExerciseCells | null => {
  const cells = warrior.exercises?.[exerciseType];

  if (!cells) {
    console.warn(
      `No configuration for ${exerciseType} found for warrior "${warrior.name}".`
    );
    return null;
  }

  return cells;
};

function getExerciseProgress(
  sheet: GoogleAppsScript.Spreadsheet.Sheet,
  warrior: Warrior,
  exercise: ExerciseConfig
): ExerciseProgress | null {
  const cells = getWarriorExerciseCells(warrior, exercise.type);

  if (!cells) {
    return null;
  }

  const completed = getNumericValue(sheet, cells.valueCell);
  const baseGoal = getNumericValue(sheet, cells.goalCell);
  const goal = baseGoal * exercise.dailySplit;

  return { completed, goal };
}

const sendAccountabilityEmail = (body: string): void => {
  MailApp.sendEmail(PHONE_RECIPIENTS, "", body);
};

const buildExerciseHeading = (exercise: ExerciseConfig): string =>
  `[${exercise.displayName}]`;

const runExerciseAccountability = (exercise: ExerciseConfig): string | null => {
  const sheet = getSheet(exercise.sheetName);

  if (!sheet) {
    console.warn(
      `Unable to load sheet "${exercise.sheetName}" for ${exercise.displayName} accountability check.`
    );
    return null;
  }

  const makeup = getNumericValue(sheet, exercise.catchupCell);
  let catchupWork = 0;
  const failureMessages: string[] = [];
  const heading = buildExerciseHeading(exercise);

  for (const warrior of WARRIORS) {
    const progress = getExerciseProgress(sheet, warrior, exercise);

    if (!progress) {
      continue;
    }

    const target = progress.goal + makeup;

    console.log(
      `${heading} Warrior: ${warrior.name}, Completed: ${progress.completed}, Goal: ${progress.goal}, Makeup: ${makeup}`
    );

    if (!hitGoal(progress.completed, target)) {
      catchupWork += target - progress.completed;
      const failure = `${warrior.name} failed ${exercise.displayName}! (${progress.completed}/${target})`;
      console.log(failure);
      failureMessages.push(failure);
    }
  }

  let body: string;

  if (catchupWork === 0) {
    body = `${heading}\nWell done warriors. The battle this week has been won. Rest up to fight again.`;
    console.log(`${heading} Well done. All exercises completed.`);
  } else {
    const taunt = randomMessage(ACCOUNTABILITY_MESSAGES);
    body = `${heading}\n${failureMessages.join("\n")}\n\n${taunt}`;
    const dailyCatchup = catchupWork / exercise.dailySplit;
    console.log(
      `${heading} Catchup for next week: ${catchupWork} (${dailyCatchup} daily)`
    );
  }

  sheet.getRange(exercise.catchupCell).setValue(catchupWork);

  return body;
};

function accountability(): void {
  const bodies: string[] = [];

  for (const exercise of EXERCISES) {
    const body = runExerciseAccountability(exercise);
    if (body) {
      bodies.push(body);
    }
  }

  if (!bodies.length) {
    console.warn("Accountability skipped. No exercise sheets were processed.");
    return;
  }

  const combinedBody = bodies.join("\n\n");
  console.log("Body:\n", combinedBody);
  sendAccountabilityEmail(combinedBody);
}

const sendExerciseReminder = (exercise: ExerciseConfig): void => {
  const sheet = getSheet(exercise.sheetName);

  if (!sheet) {
    console.warn(
      `Unable to load sheet "${exercise.sheetName}" for ${exercise.displayName} reminder.`
    );
    return;
  }

  const makeup = getNumericValue(sheet, exercise.catchupCell);
  const heading = buildExerciseHeading(exercise);

  for (const warrior of WARRIORS) {
    const progress = getExerciseProgress(sheet, warrior, exercise);

    if (!progress) {
      continue;
    }

    const target = progress.goal + makeup;

    if (!hitGoal(progress.completed, target)) {
      const left = target - progress.completed;
      const message = `${heading} Reminder to get ${left} reps in! (${progress.completed}/${target})`;
      console.log(message);
      MailApp.sendEmail(
        warrior.phone,
        `${exercise.displayName} Reminder!`,
        message
      );
    }
  }
};

function reminder(): void {
  if (!REMINDER_ENABLED) {
    console.log("Reminder job disabled.");
    return;
  }

  for (const exercise of EXERCISES) {
    sendExerciseReminder(exercise);
  }
}

function isWeekDay(): boolean {
  const currentDay = new Date().getDay();
  return currentDay !== 0 && currentDay !== 6;
}

function prependEntryRow(
  ss: GoogleAppsScript.Spreadsheet.Spreadsheet,
  sheetName: string,
  entryRange: string,
  row: (string | number)[]
): void {
  const sheet = ss.getSheetByName(sheetName);

  if (!sheet) {
    console.warn(`Sheet "${sheetName}" not found for range ${entryRange}.`);
    return;
  }

  const range = sheet.getRange(entryRange);
  const values = range.getValues();
//   console.log(values);

  values.unshift(row);

  sheet.insertRows(sheet.getLastRow());
  sheet.getRange(entryRange).setValues(values);
}

function inputDay(): void {
  const ss = SpreadsheetApp.getActive();
  const today = new Date();
  const formattedToday = Utilities.formatDate(today, "GMT", "MM/dd/yy");
  const blankEntry: (string | number)[] = [formattedToday, "", 0, 0, 0, ""];

  prependEntryRow(ss, SHEET_NAMES.DASHBOARD, ENTRY_RANGE, blankEntry);
  prependEntryRow(ss, SHEET_NAMES.SQUATS, ENTRY_RANGE, blankEntry);

  // const runningEntry = [new Date(), "", 0, 0, 0, 0];
  // prependEntryRow(ss, "Running Dashboard", RUNNING_ENTRY_RANGE, runningEntry);

  // const challengeEntry = [new Date(), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  // prependEntryRow(ss, "Challenge", CHALLENGE_ENTRY_RANGE, challengeEntry);
}