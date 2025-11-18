// Type definitions for Google Apps Script project

type ExerciseType = "pushups" | "squats";

interface WarriorExerciseCells {
  valueCell: string;
  goalCell: string;
  lastWeekCell?: string;
}

// Warrior interface for exercise tracking
interface Warrior {
  name: string;
  phone: string;
  exercises: Partial<Record<ExerciseType, WarriorExerciseCells>>;
}

// Warrior interface for sweets/screen time tracking
interface WarriorSweets {
  name: string;
  screenTime: string;
  sweets: string;
  goals: {
    screenTime: string;
    sweets: string;
  };
  catchUp: {
    screenTime: string;
    sweets: string;
  };
  phone: string;
}

// Warrior interface for workout tracker
interface WarriorTracker {
  name: string;
  pronoun: string;
  goal_cell: string;
  weekly_reps: string;
}

// Return type for getExerciseProgress function
interface ExerciseProgress {
  completed: number;
  goal: number;
}

// Return type for getCurrentValues function (sweets/screen time)
interface SweetsResults {
  screenTime: number;
  sweets: number;
  makeupScreenTime: number;
  makeupSweets: number;
  goalScreenTime: number;
  goalSweets: number;
}

