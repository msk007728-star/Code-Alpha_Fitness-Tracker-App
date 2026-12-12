import { useState, type FormEvent } from 'react';
import { Award, CheckCircle2, Target } from 'lucide-react';
import type { ActivityEntry, UserProfile, WaterEntry, WorkoutEntry } from '../types/fitness';
import { getDateRangeArray, getShiftDate, getTodayDate } from '../utils/storage';

interface DailyGoalsViewProps {
  activities: ActivityEntry[];
  workouts: WorkoutEntry[];
  waterLogs: WaterEntry[];
  profile: UserProfile;
  onUpdateGoals: (goals: Partial<UserProfile>) => void;
}

export function DailyGoalsView({
  activities,
  workouts,
  waterLogs,
  profile,
  onUpdateGoals,
}: DailyGoalsViewProps) {
  const [activityMins, setActivityMins] = useState(String(profile.dailyActivityGoalMinutes));
  const [activityCount, setActivityCount] = useState(String(profile.dailyActivityCountGoal));
  const [workoutMins, setWorkoutMins] = useState(String(profile.dailyWorkoutGoalMinutes));
  const [waterMl, setWaterMl] = useState(String(profile.dailyWaterGoalMl));
  const [weeklyDays, setWeeklyDays] = useState(String(profile.weeklyActiveDaysGoal));
  const [error, setError] = useState('');

  const today = getTodayDate();
  const todayActivities = activities.filter((a) => a.date === today);
  const todayWorkouts = workouts.filter((w) => w.date === today);
  const todayWaterLogs = waterLogs.filter((w) => w.date === today);

  const totalActiveMinutes =
    todayActivities.reduce((s, a) => s + a.duration, 0) +
    todayWorkouts.reduce((s, w) => s + w.duration, 0);
  const totalSessions = todayActivities.length + todayWorkouts.length;
  const totalWorkoutMinutes = todayWorkouts.reduce((s, w) => s + w.duration, 0);
  const totalWaterMl = todayWaterLogs.reduce((s, w) => s + w.amountMl, 0);

  const last7Dates = getDateRangeArray(getShiftDate(-6), today);
  const activeDaysLast7 = last7Dates.filter(
    (d) => activities.some((a) => a.date === d) || workouts.some((w) => w.date === d)
  ).length;

  const goalItems = [
    {
      label: 'Daily Active Minutes',
      current: totalActiveMinutes,
      target: profile.dailyActivityGoalMinutes,
      unit: 'min',
      barColor: 'bg-teal-700',
      achievedMessage: 'Daily movement target met — strong effort today.',
    },
    {
      label: 'Daily Workout Duration',
      current: totalWorkoutMinutes,
      target: profile.dailyWorkoutGoalMinutes,
      unit: 'min',
      barColor: 'bg-emerald-600',
      achievedMessage: 'Workout duration goal completed for today.',
    },
    {
      label: 'Daily Activity Sessions',
      current: totalSessions,
      target: profile.dailyActivityCountGoal,
      unit: 'sessions',
      barColor: 'bg-amber-600',
      achievedMessage: 'Daily session frequency target achieved.',
    },
    {
      label: 'Daily Water Intake',
      current: totalWaterMl,
      target: profile.dailyWaterGoalMl,
      unit: 'ml',
      barColor: 'bg-sky-600',
      achievedMessage: 'Hydration target complete — well hydrated today.',
    },
    {
      label: 'Weekly Active Days (Last 7 Days)',
      current: activeDaysLast7,
      target: profile.weeklyActiveDaysGoal,
      unit: 'days',
      barColor: 'bg-slate-800',
      achievedMessage: 'Weekly consistency target reached.',
    },
  ];

  const completedGoalsCount = goalItems.filter((g) => g.current >= g.target).length;

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const am = Number(activityMins);
    const ac = Number(activityCount);
    const wm = Number(workoutMins);
    const wl = Number(waterMl);
    const wd = Number(weeklyDays);

    if (!Number.isFinite(am) || am < 5 || am > 600) {
      setError('Daily active minutes goal must be between 5 and 600 minutes.');
      return;
    }
    if (!Number.isFinite(wm) || wm < 5 || wm > 480) {
      setError('Daily workout duration goal must be between 5 and 480 minutes.');
      return;
    }
    if (!Number.isFinite(ac) || ac < 1 || ac > 20) {
      setError('Daily sessions goal must be between 1 and 20.');
      return;
    }
    if (!Number.isFinite(wl) || wl < 500 || wl > 10000) {
      setError('Daily water goal must be between 500 and 10,000 ml.');
      return;
    }
    if (!Number.isFinite(wd) || wd < 1 || wd > 7) {
      setError('Weekly active days goal must be between 1 and 7 days.');
      return;
    }

    setError('');
    onUpdateGoals({
      dailyActivityGoalMinutes: Math.round(am),
      dailyActivityCountGoal: Math.round(ac),
      dailyWorkoutGoalMinutes: Math.round(wm),
      dailyWaterGoalMl: Math.round(wl),
      weeklyActiveDaysGoal: Math.round(wd),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Goal Progress List */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Daily &amp; Weekly Goal Progress
            </h2>
            <p className="text-xs text-slate-500">
              Real-time progress based on your logged activities, workouts, and water intake
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 tabular-nums shrink-0">
            <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>
              {completedGoalsCount} / {goalItems.length} achieved
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {goalItems.map((goal) => {
            const pct = Math.min(100, Math.round((goal.current / Math.max(1, goal.target)) * 100));
            const achieved = goal.current >= goal.target;

            return (
              <div key={goal.label} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-slate-900">{goal.label}</span>
                  <span className="font-mono text-xs text-slate-600 tabular-nums">
                    <strong className="text-slate-900">{goal.current}</strong> / {goal.target}{' '}
                    {goal.unit} ({pct}%)
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${goal.barColor} transition-all duration-300`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {achieved ? (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{goal.achievedMessage}</span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-500 tabular-nums">
                    {goal.target - goal.current} {goal.unit} left to reach your target
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Goals Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 h-fit">
        <div className="mb-5 flex items-center gap-2">
          <Target className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Configure Personal Goals
            </h2>
            <p className="text-xs text-slate-500">Adjust targets to fit your current routine</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="goal-active-mins" className="block text-xs font-medium text-slate-700 mb-1.5">
              Daily Active Minutes Goal
            </label>
            <input
              id="goal-active-mins"
              type="number"
              min={5}
              max={600}
              value={activityMins}
              onChange={(e) => setActivityMins(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="goal-workout-mins" className="block text-xs font-medium text-slate-700 mb-1.5">
              Daily Workout Duration Goal (min)
            </label>
            <input
              id="goal-workout-mins"
              type="number"
              min={5}
              max={480}
              value={workoutMins}
              onChange={(e) => setWorkoutMins(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="goal-sessions" className="block text-xs font-medium text-slate-700 mb-1.5">
                Daily Sessions Goal
              </label>
              <input
                id="goal-sessions"
                type="number"
                min={1}
                max={20}
                value={activityCount}
                onChange={(e) => setActivityCount(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="goal-weekly-days" className="block text-xs font-medium text-slate-700 mb-1.5">
                Weekly Active Days
              </label>
              <input
                id="goal-weekly-days"
                type="number"
                min={1}
                max={7}
                value={weeklyDays}
                onChange={(e) => setWeeklyDays(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="goal-water-ml" className="block text-xs font-medium text-slate-700 mb-1.5">
              Daily Water Intake Goal (ml)
            </label>
            <input
              id="goal-water-ml"
              type="number"
              min={500}
              max={10000}
              step={50}
              value={waterMl}
              onChange={(e) => setWaterMl(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
          >
            Save Daily Goals
          </button>
        </form>
      </section>
    </div>
  );
}
