# StrideLog — Fitness Tracker App (`CodeAlpha_FitnessTracker`)

**CodeAlpha App Development Internship – Task 3**

A responsive, modern personal Fitness Tracker built with HTML5, CSS3, JavaScript, Chart.js, and browser `localStorage` persistence.

> **Disclaimer:** StrideLog is a personal activity tracker for everyday movement and habit logging. It is not a medical device and does not provide medical advice or diagnoses.

---

## Project Structure

```text
CodeAlpha_FitnessTracker/
├── index.html   # Semantic HTML5 layout for Dashboard, Activities, Workouts, Water, Goals, Reports & Profile
├── style.css    # Responsive CSS3 design system (mobile, tablet, desktop)
├── script.js    # Modular vanilla JavaScript state management, Chart.js graphs & LocalStorage persistence
└── README.md    # Documentation, VS Code setup instructions & internship checklist
```

---

## Features Implemented

1. **Dashboard**
   - Personalized welcome message and date/focus context
   - Today's active minutes, workout duration, water intake, and daily session count KPI cards
   - Linear progress bars and motivational banner when daily activity goals are reached
   - Quick-add water intake buttons (`+250 ml`, `+500 ml`)
   - 7-day stacked progress chart (`Chart.js`) and today's activity summary list
2. **Activity Tracker**
   - Record **Walking, Running, Cycling, Yoga, Workout, and Other** activities
   - Fields: Activity name, category, duration (minutes), date, and optional notes
   - Full CRUD: Add, Edit, Delete, live search, category filter tabs, input validation, and empty states
3. **Workout Tracker**
   - Log structured workouts (Strength Training, HIIT, Cardio, Core & Mobility, Circuit, Stretching, Other)
   - Track duration, intensity (`Light`, `Moderate`, `Vigorous`), date, and notes
   - Filter workout history by type, edit or delete sessions
4. **Water Intake Tracker**
   - Quick-add buttons (`+200 ml`, `+250 ml`, `+500 ml`, `+750 ml`) + custom entry form
   - Animated vertical hydration progress gauge & daily goal target editor
   - Today's water log with entry removal and 7-day hydration consistency chart
5. **Daily Goals**
   - Configure personal targets for daily active minutes, workout duration, daily sessions, water intake, and weekly active days
   - Real-time progress bars with achievement indicators
6. **Progress Reports**
   - Selectable date ranges: `Last 7 Days`, `Last 14 Days`, `Last 30 Days`, or `Custom` start/end dates
   - Summary cards (Total Active Time, Total Workout Duration, Active Days, Total Water Logged)
   - Interactive `Chart.js` visualizations (Stacked Daily Activity/Workout bar chart + Category Doughnut chart)
   - Combined activity/workout history table and one-click **CSV Export**
7. **User Profile**
   - Save display name, primary fitness focus, and personal targets locally in `localStorage`
   - Restore 7-day sample dataset or clear all stored records with confirmation

---

## How to Run Locally in VS Code

1. Open the `CodeAlpha_FitnessTracker` folder in **VS Code**.
2. Install the **Live Server** extension (`ritwickdey.LiveServer`) if not already installed.
3. Right-click `index.html` and select **Open with Live Server** (or run `npx serve .` from the folder in the VS Code terminal).
4. The app opens in your browser with automatic `localStorage` persistence—refreshing the browser retains all activities, workouts, water logs, and profile settings.

---

## CodeAlpha Internship Task 3 — Testing Checklist

- [x] **Add Activities:** Validated form adds Walking, Running, Cycling, Yoga, Workout, and Other entries.
- [x] **Edit & Delete Activities:** Existing entries populate the edit form and update cleanly; delete removes the entry and updates totals/charts.
- [x] **Workout Tracking:** Workouts record type, intensity, duration, date, and notes with full edit/delete and type filtering.
- [x] **Water Intake Tracking:** Quick-add buttons and custom ml entries update total intake, percentage gauge, and 7-day chart.
- [x] **Daily Goal Progress:** Progress bars and motivational goal-achieved messages update live as data changes.
- [x] **Weekly & Custom Reports:** Date range presets (`7d`, `14d`, `30d`, `custom`) update summary cards, Chart.js charts, history table, and CSV export.
- [x] **Profile Settings:** Display name, fitness focus, and goal targets persist across page reloads.
- [x] **Local Storage Persistence:** All records remain intact after refreshing or reopening the browser.
- [x] **Responsive Design:** Tested across desktop (`1440px`), tablet (`768px`), and mobile (`375px`) viewports with slide-out navigation drawer.
