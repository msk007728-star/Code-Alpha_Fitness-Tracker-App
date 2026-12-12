import { useState, type FormEvent } from 'react';
import { RotateCcw, Save, Trash2, User } from 'lucide-react';
import type { FitnessFocus, UserProfile } from '../types/fitness';

interface ProfileViewProps {
  profile: UserProfile;
  totalActivities: number;
  totalWorkouts: number;
  totalWaterEntries: number;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetSampleData: () => void;
  onClearAllData: () => void;
}

const FOCUS_OPTIONS: FitnessFocus[] = [
  'General Fitness',
  'Endurance',
  'Strength & Conditioning',
  'Flexibility & Mobility',
  'Daily Movement',
];

export function ProfileView({
  profile,
  totalActivities,
  totalWorkouts,
  totalWaterEntries,
  onUpdateProfile,
  onResetSampleData,
  onClearAllData,
}: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [fitnessFocus, setFitnessFocus] = useState<FitnessFocus>(profile.fitnessFocus);
  const [dailyActivityGoalMinutes, setDailyActivityGoalMinutes] = useState(
    String(profile.dailyActivityGoalMinutes)
  );
  const [dailyWorkoutGoalMinutes, setDailyWorkoutGoalMinutes] = useState(
    String(profile.dailyWorkoutGoalMinutes)
  );
  const [dailyActivityCountGoal, setDailyActivityCountGoal] = useState(
    String(profile.dailyActivityCountGoal)
  );
  const [dailyWaterGoalMl, setDailyWaterGoalMl] = useState(String(profile.dailyWaterGoalMl));
  const [weeklyActiveDaysGoal, setWeeklyActiveDaysGoal] = useState(
    String(profile.weeklyActiveDaysGoal)
  );
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const initials = displayName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setError('Display name cannot be empty.');
      return;
    }

    const am = Number(dailyActivityGoalMinutes);
    const wm = Number(dailyWorkoutGoalMinutes);
    const ac = Number(dailyActivityCountGoal);
    const wl = Number(dailyWaterGoalMl);
    const wd = Number(weeklyActiveDaysGoal);

    if (!Number.isFinite(am) || am < 5 || am > 600) {
      setError('Daily active minutes goal must be between 5 and 600.');
      return;
    }
    if (!Number.isFinite(wm) || wm < 5 || wm > 480) {
      setError('Daily workout goal must be between 5 and 480 minutes.');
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
      setError('Weekly active days goal must be between 1 and 7.');
      return;
    }

    setError('');
    onUpdateProfile({
      displayName: trimmedName,
      fitnessFocus,
      dailyActivityGoalMinutes: Math.round(am),
      dailyWorkoutGoalMinutes: Math.round(wm),
      dailyActivityCountGoal: Math.round(ac),
      dailyWaterGoalMl: Math.round(wl),
      weeklyActiveDaysGoal: Math.round(wd),
    });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Profile Settings Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-teal-700 font-display text-lg font-semibold text-white shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Profile &amp; Personal Fitness Goals
            </h2>
            <p className="text-xs text-slate-500">
              Saved locally in your browser via Local Storage
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                Display Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={50}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-focus" className="block text-xs font-medium text-slate-700 mb-1.5">
                Primary Fitness Focus
              </label>
              <select
                id="prof-focus"
                value={fitnessFocus}
                onChange={(e) => setFitnessFocus(e.target.value as FitnessFocus)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              >
                {FOCUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prof-act-goal" className="block text-xs font-medium text-slate-700 mb-1.5">
                Daily Active Minutes Goal
              </label>
              <input
                id="prof-act-goal"
                type="number"
                min={5}
                max={600}
                value={dailyActivityGoalMinutes}
                onChange={(e) => setDailyActivityGoalMinutes(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-wrk-goal" className="block text-xs font-medium text-slate-700 mb-1.5">
                Daily Workout Duration Goal (min)
              </label>
              <input
                id="prof-wrk-goal"
                type="number"
                min={5}
                max={480}
                value={dailyWorkoutGoalMinutes}
                onChange={(e) => setDailyWorkoutGoalMinutes(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="prof-sessions" className="block text-xs font-medium text-slate-700 mb-1.5">
                Daily Sessions Goal
              </label>
              <input
                id="prof-sessions"
                type="number"
                min={1}
                max={20}
                value={dailyActivityCountGoal}
                onChange={(e) => setDailyActivityCountGoal(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-water" className="block text-xs font-medium text-slate-700 mb-1.5">
                Water Goal (ml)
              </label>
              <input
                id="prof-water"
                type="number"
                min={500}
                max={10000}
                step={50}
                value={dailyWaterGoalMl}
                onChange={(e) => setDailyWaterGoalMl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="prof-weekly" className="block text-xs font-medium text-slate-700 mb-1.5">
                Weekly Active Days
              </label>
              <input
                id="prof-weekly"
                type="number"
                min={1}
                max={7}
                value={weeklyActiveDaysGoal}
                onChange={(e) => setWeeklyActiveDaysGoal(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Local Data Summary & Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 space-y-6 h-fit">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <User className="h-5 w-5 text-slate-700" aria-hidden="true" />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Local Storage Summary
            </h3>
            <p className="text-xs text-slate-500">All records persist offline in your browser</p>
          </div>
        </div>

        <dl className="divide-y divide-slate-100 text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">Recorded Activities</dt>
            <dd className="font-mono font-medium text-slate-900 tabular-nums">{totalActivities}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">Recorded Workouts</dt>
            <dd className="font-mono font-medium text-slate-900 tabular-nums">{totalWorkouts}</dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-slate-600">Water Intake Logs</dt>
            <dd className="font-mono font-medium text-slate-900 tabular-nums">{totalWaterEntries}</dd>
          </div>
        </dl>

        <div className="space-y-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onResetSampleData}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restore 7-Day Sample Data
          </button>

          {confirmClear ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2.5">
              <p className="text-xs font-medium text-red-900">
                Remove all logged activities, workouts, and water entries?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                  }}
                  className="flex-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  Yes, Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear All Activity Data
            </button>
          )}
        </div>

        <p className="text-xs leading-relaxed text-slate-500 border-t border-slate-100 pt-4">
          Personal activity tracker notice: StrideLog is designed for everyday habit and movement
          logging. It is not a medical device and does not provide medical advice or diagnoses.
        </p>
      </section>
    </div>
  );
}
