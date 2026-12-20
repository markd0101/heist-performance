# HEIST Performance

A private, local-first personal performance website for nutrition, marathon training, activity logging, recovery, analytics and routines.

## Color Scheme Update

This project has been updated with a modern grey color scheme (from the original green) and is now version-controlled with Git for easy collaboration and change tracking.

## Run it on Windows (easiest)

1. Extract the ZIP completely. Do not run the files while still inside the ZIP viewer.
2. Open the extracted `heist-performance` folder in Visual Studio Code (**File → Open Folder**). You can also open the folder in Visual Studio.
3. If Python is installed, double-click `start-windows.bat`, or open a terminal in that folder and run:

   ```powershell
   py start.py
   ```

4. Your browser opens at **http://localhost:8000/**. Keep the terminal running while using the website.
5. Press Ctrl+C in the terminal to stop it. Use the same address and browser next time.

If the `py` command is unavailable, try `python start.py`. Install Python 3 from https://www.python.org/downloads/ if needed. On macOS/Linux, run `python3 start.py`.

Alternative: double-click `index.html` to open the static app without a server. Browser storage for file URLs differs across browsers, and offline installation needs a secure origin, so the localhost method is recommended. There is no Node installation, npm build, cloud account, or paid API required for normal use.

## Multi-Device Access & Git Setup

### Local Editing (All Devices)
- All data is stored locally in browser storage—no backend required
- Use **Settings → Download JSON backup** to sync data across devices
- Use **Settings → Restore** to load a backup on another device
- Keep regular backups in your git repository or cloud storage

### Version Control with Git
Initialize and commit changes:
```bash
git add .
git commit -m "Your descriptive message"
```

Track changes across editing sessions:
```bash
git log --oneline
git diff HEAD~1
```

Connect to GitHub for cloud backup:
```bash
git remote add origin https://github.com/YOUR_USERNAME/heist-performance.git
git branch -M main
git push -u origin main
```

### Responsive Design
The app is fully responsive and works on:
- Desktop (Windows, Mac, Linux)
- Tablets (iPad, Android tablets)
- Mobile phones (iOS, Android)
- Uses localStorage which persists across sessions on all devices

## First session

- **Today:** select a date, log a meal, and view the week's activities.
- **Nutrition:** the built-in starter food library has gram-based entries, including beef, chicken, salmon, eggs, rice, Greek yogurt, That's It bars and Yoggies. Check branded food labels and edit entries. The saved meal templates are editable by logging them, changing individual grams, then saving a new template. Use Grocery list to choose meal counts and export ingredient totals.
- **Quick log:** type `170g beef, 240g rice, 1 Yoggies`; review recognized foods and grams before saving. The run tab accepts `Ran 5 miles at 8:45 pace, HR 145, RPE 4`; review and save. Unknown food names are not invented. Other activity, recovery and journal logs use quick forms.
- **Marathon plan:** enter current *stable* weekly mileage, recent comfortable long-run distance, plan start, race date and 3–5 available running days. The calendar uses gradual easy mileage, cutback weeks, optional strength and a taper. The draft needs 16–30 calendar weeks, a stable base of at least 15 mi/week, and a recent comfortable 5 mi long run. These thresholds are conservative design choices, not evidence that someone is race-ready. Edit, reschedule or check off sessions. Never compensate for missed training or push through symptoms.
- **Activities:** manually log runs, lifts (sets/reps in notes), walks and rides, or import CSV.
- **Recovery:** record HRV, resting HR, sleep, VO₂ max, energy and soreness. Prompts use self-reported symptoms/energy; they do not automatically prescribe harder sessions or diagnose medical conditions.
- **Analytics:** view recorded mileage, distance-weighted pace, pace/HR table, descriptive nutrition averages and session load (minutes × effort). The 7-day total and 28-day weekly-average load are descriptive only; no injury-risk prediction.
- **Journal:** private notes, optional small photos, and routines.
- **Settings:** download a JSON backup, CSV exports, import nutrition summaries, restore data and choose whether to display logged calories.

## Import your real data

### Garmin Connect
Export an activities CSV using Garmin Connect. In Activities, choose Garmin and confirm whether your source distances are in miles or kilometers. Input columns vary by locale; use the generic examples if needed.

### Strava
Request the Strava account archive, extract it, and choose the `activities.csv` file. The Strava preset treats distance as kilometers and numeric moving/elapsed time as seconds. When both Distance headers appear, the first is used. Confirm distance and duration after import. The importer is deliberately simple: it skips rows with invalid/missing run distance or time, and compares date/type/distance/duration to flag likely duplicates across platforms. Two very similar same-day runs may be flagged; manually add any distinct session that was skipped.

### MyFitnessPal (printable diary PDF, no Premium required)
Your original diary is not embedded in this project. It can be converted locally:

```powershell
py -m pip install pypdf
py tools/import_mfp.py "C:\path\to\MyFitnessPal.pdf" "daily-nutrition.csv"
```

Then **Settings → Import previous nutrition totals** and select the resulting CSV. The converter expects the English printable-diary layout with an eight-field TOTALS line. Check output against the PDF; incomplete days, inaccurate entries, and unsupported layouts can bias data. This optional tool requires pypdf; the main website doesn't.
If a PDF is scanned or formatted differently, use the included `examples/daily-nutrition.csv` as a template, with headers `date,kcal,protein,carbs,fat,fiber`.

If both manual individual meals and imported daily nutrition summaries exist for a date, manual food entries take precedence to prevent double-counting. Keep a backup of original exports.

## Privacy, safety and scope

- Everything is stored locally in browser localStorage. No login, backend, telemetry, ad tracking, AI service or external data upload. No private historical data or photographs were bundled.
- Local browser storage is **not encrypted** and can be cleared. Use Settings → Download JSON backup regularly. Restore replaces the workspace. Photos are limited to 1 MB each and can fill local storage quickly.
- The local Python server binds to 127.0.0.1 only. The website is not public. You can install it as a PWA on supported browsers from localhost; offline cache is best-effort and not a data backup. Using another device requires backup transfer and restore. Do not expose the local server on the internet; this version has no authentication.
- Nutrition estimates are descriptive and not verified package labels. No calorie deficits, body-fat targets, body-fat scores, weight-loss prescriptions, or exercise-compensation metrics. Adequate fueling and recovery matter, especially for endurance training. Consider a qualified sports dietitian or clinician if you have persistent fatigue, pain, loss of strength or low energy intake.
- The marathon schedule is a rule-based planning draft, not a personalized medical or professional coaching plan. The user provides recent baseline and must confirm readiness. The app does not auto-increase training from wearables. Adjust for recovery and consult qualified guidance when needed.
- Guidance reference: IOC consensus on Relative Energy Deficiency in Sport (REDs): https://www.olympics.com/ioc/news/ioc-publishes-new-consensus-statement-on-relative-energy-deficiency-in-sport-reds-to-protect-athlete-health
- USDA FoodData Central reference for a future optional lookup integration: https://fdc.nal.usda.gov/api-guide/. The included values are starter estimates, not live USDA data.

## Source code tour

| File | Role |
|---|---|
| index.html | Application layout |
| styles.css | Responsive interface, desktop/mobile styling, grey color scheme |
| core.js | Pure date, parsing, nutrition, import, duplicate, load and plan logic |
| app.js | UI rendering, forms, state, storage, export |
| start.py | Local Python HTTP server |
| manifest.webmanifest, sw.js | Optional offline PWA shell |
| tools/import_mfp.py | Optional MyFitnessPal PDF-conversion tool |
| tests/ | Node logic, rendering and optional browser smoke tests |
| examples/ | Illustrative import test files |
| .vscode/tasks.json | VS Code launch task |

## Testing

Optional developer tests (requires Node.js):
```shell
node tests/core.test.js
node tests/render.test.js
```
For an actual browser smoke test, start the localhost server, install Playwright locally (`npm install --no-save playwright` then `npx playwright install chromium`), and run `node tests/browser.test.js` from the project folder. Set CHROMIUM_PATH only if you have a separate Chromium binary. Browser test screenshots use the OS temporary directory; the test exercises a fresh browser profile and illustrative data. This package passed the Node logic and rendering checks and a synthetic PDF totals extraction check. The browser runtime was unavailable in the build environment, so the Playwright smoke test is provided but was not completed here.

## Suggested next development phase

This intentionally uses plain HTML/CSS/JavaScript plus Python's standard library, rather than React/FastAPI/SQLite. That keeps it immediately runnable with no build step. If you want multi-device sync, add a SQLite backend and authentication first. Then consider a real food database search, authorized Garmin API or Strava connection, more robust calendar editing and structured workout set logging. Do not store API keys in client-side code. A future conversational AI connector is optional; the first release uses local parsers, not an LLM.

