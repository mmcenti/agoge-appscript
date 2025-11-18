# Agoge App Script

Automation that powers the weekly McKooris workout accountability dashboard.  
The project is written in TypeScript, compiled to Google Apps Script, and pushed
with [`clasp`](https://github.com/google/clasp). It currently tracks pushups and
squats across the `McKooris Dashboard` and `Squats!` sheets, sends
accountability summaries, and can optionally text individual reminders.

## Requirements

- Node.js 18+ (tested with npm 9.2.0)
- `npm` (ships with Node)
- [`clasp`](https://github.com/google/clasp) for deploying to Apps Script
  (`npm install -g @google/clasp`)
- A `.clasp.json` file that points at your Apps Script project ID (ignored from
  the repo but required locally)

## Installation

```bash
git clone <repo-url> agoge-appscript
cd agoge-appscript
npm install
```

If this is a new Apps Script project, run `clasp create --type standalone` (or
`--type sheets`) and copy the generated `.clasp.json` into the repo root. If the
Apps Script project already exists, place the existing `.clasp.json` there
instead.

## Development Workflow

| Action           | npm script        | Make target     | Notes                                                |
| ---------------- | ----------------- | --------------- | ---------------------------------------------------- |
| Build once       | `npm run build`   | `make build`    | Transpile TypeScript to `dist/` and copy manifest.   |
| Watch & rebuild  | `npm run watch`   | `make watch`    | Incremental TypeScript compilation loop.             |
| Run tests        | `npm test`        | `make test`     | Executes Node’s built-in test runner under `tests/`. |
| Push to AppsScript | `npm run push` | `make push`     | Builds first, then runs `clasp push`.                |
| Clean dist       | —                 | `make clean`    | Removes generated `dist/` artifacts.                 |

The main source of truth is `src/`. The build step emits `dist/Code.js`, which
is what Apps Script executes. All unit tests import the compiled output via
`tests/helpers/loadCode.js`, so always rebuild before running tests.

## Key Files & Directories

- `src/Code.ts` – Primary Apps Script entrypoints (`accountability`, `reminder`,
  `inputDay`, helpers, type-safe warrior/exercise config).
- `src/types.ts` – Shared interface/type definitions.
- `src/workoutHistory.ts` & `src/workoutTracker.ts` – Additional historical
  utilities for Sheets.
- `appsscript.json` – Manifest settings copied into `dist/` during builds.
- `tests/Code.test.js` – Node-based unit tests stubbing the Apps Script runtime.
- `Makefile` – Quality-of-life shortcuts wrapping the npm scripts.

## Customizing the Workflows

- Update the `WARRIORS` constant in `src/Code.ts` to change recipients,
  per-exercise cell references, or add new teammates.
- Modify the `EXERCISES` array to introduce additional tracked movements or
  point at different sheets/catch-up cells.
- `ACCOUNTABILITY_MESSAGES` controls the random taunts in failure summaries.
- Flip `REMINDER_ENABLED` to `true` once you’re ready to send per-warrior SMS
  reminders via Apps Script’s `MailApp`.

## Testing

```bash
npm run build   # ensure dist/ is up-to-date
npm test        # runs node --test tests
```

The tests stub `SpreadsheetApp` and `MailApp`, so they can run entirely on your
local machine without hitting Google APIs.

## Deploying to Google Apps Script

1. Authenticate once with `clasp login`.
2. Ensure `.clasp.json` exists and points to the correct script ID.
3. Build and push:

   ```bash
   npm run push
   # or: make push
   ```

4. In the Apps Script UI, configure triggers (e.g., weekly accountability or
   daily reminder) as needed.

## Version Control Tips

Now that a README exists, you can initialize the repo:

```bash
git init
git add README.md src tests appsscript.json package.json package-lock.json tsconfig.json Makefile
git commit -m "Initial commit"
```

Feel free to adjust the staged files depending on what you want in the public
repository (e.g., omit `node_modules/`, include `.clasp.json` only if it doesn’t
contain sensitive IDs).

