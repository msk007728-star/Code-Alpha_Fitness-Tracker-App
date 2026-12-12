import { ArrowRight, CheckCircle2, Droplets, Dumbbell, Flame, Plus, Target } from 'lucide-react';
import type { ActivityEntry, AppView, UserProfile, WaterEntry, WorkoutEntry } from '../types/fitness';
import { formatDisplayDate, formatShortDate, getDateRangeArray, getShiftDate, getTodayDate } from '../utils/storage';
import { ActivityTrendChart } from './Charts';

interface DashboardViewProps {
  activities: ActivityEntry[];
  workouts: WorkoutEntry[];
  waterLogs: WaterEntry[];
  profile: UserProfile;
  onNavigate: (view: AppView) => void;
  onQuickAddWater: (amountMl: number) => void;
}

export function DashboardView({
  activities,
  workouts,
  waterLogs,
  profile,
  onNavigate,
  onQuickAddWater,
}: DashboardViewProps) {
  const today = getTodayDate();
  const todayFormatted = formatDisplayDate(today);

  const todayActivities = activities.filter((a) => a.date === today);
  const todayWorkouts = workouts.filter((w) => w.date === today);
  const todayWaterLogs = waterLogs.filter((w) => w.date === today);

  const todayActivityMinutes = todayActivities.reduce((sum, a) => sum + a.duration, 0);
  const todayWorkoutMinutes = todayWorkouts.reduce((sum, w) => sum + w.duration, 0);
  const todayTotalMinutes = todayActivityMinutes + todayWorkoutMinutes;
  const todayWaterMl = todayWaterLogs.reduce((sum, w) => sum + w.amountMl, 0);

  const activityGoalPct = Math.min(
    100,
    Math.round((todayTotalMinutes / Math.max(1, profile.dailyActivityGoalMinutes)) * 100)
  );
  const workoutGoalPct = Math.min(
    100,
    Math.round((todayWorkoutMinutes / Math.max(1, profile.dailyWorkoutGoalMinutes)) * 100)
  );
  const waterGoalPct = Math.min(
    100,
    Math.round((todayWaterMl / Math.max(1, profile.dailyWaterGoalMl)) * 100)
  );
  const countGoalPct = Math.min(
    100,
    Math.round(
      ((todayActivities.length + todayWorkouts.length) / Math.max(1, profile.dailyActivityCountGoal)) * 100
    )
  );

  const overallCompletion = Math.round((activityGoalPct + workoutGoalPct + waterGoalPct) / 3);
  const allGoalsMet =
    todayTotalMinutes >= profile.dailyActivityGoalMinutes &&
    todayWorkoutMinutes >= profile.dailyWorkoutGoalMinutes &&
    todayWaterMl >= profile.dailyWaterGoalMl;

  // 7-day trend chart data
  const last7Dates = getDateRangeArray(getShiftDate(-6), today);
  const chartLabels = last7Dates.map((d) => (d === today ? 'Today' : formatShortDate(d)));
  const chartActivityMins = last7Dates.map((d) =>
    activities.filter((a) => a.date === d).reduce((s, a) => s + a.duration, 0)
  );
  const chartWorkoutMins = last7Dates.map((d) =>
    workouts.filter((w) => w.date === d).reduce((s, w) => s + w.duration, 0)
  );

  const recentCombined = [
    ...todayActivities.map((a) => ({
      id: a.id,
      title: a.name,
      meta: `${a.category} · ${a.duration} min`,
      notes: a.notes,
      kind: 'Activity' as const,
      createdAt: a.createdAt,
    })),
    ...todayWorkouts.map((w) => ({
      id: w.id,
      title: w.title,
      meta: `${w.type} · ${w.intensity} · ${w.duration} min`,
      notes: w.notes,
      kind: 'Workout' as const,
      createdAt: w.createdAt,
    })),
  ].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="space-y-6">
      {/* Welcome & Daily Goal Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              {todayFormatted} · {profile.fitnessFocus}
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900">
              Welcome back, {profile.displayName}
            </h2>
            <p className="text-sm text-slate-600">
              {allGoalsMet
                ? 'All daily activity, workout, and hydration targets are complete for today.'
                : `You are at ${overallCompletion}% overall daily goal completion with ${todayTotalMinutes} active minutes logged today.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('activities')}
              className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log Activity
            </button>
            <button
              type="button"
              onClick={() => onNavigate('workouts')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400 whitespace-nowrap shrink-0"
            >
              <Dumbbell className="h-4 w-4" aria-hidden="true" />
              Add Workout
            </button>
          </div>
        </div>

        {todayTotalMinutes >= profile.dailyActivityGoalMinutes && (
          <div className="mt-5 flex items-center gap-2.5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900 border border-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>
              Daily active minutes goal achieved ({todayTotalMinutes} / {profile.dailyActivityGoalMinutes} min). Consistent movement adds up!
            </span>
          </div>
        )}
      </section>

      {/* 4-Card Summary Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Today's Activity */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Minutes Today</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {todayTotalMinutes} <span className="text-sm font-normal text-slate-500">min</span>
              </p>
            </div>
            <Flame className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>Goal: {profile.dailyActivityGoalMinutes} min</span>
              <span className="font-medium text-slate-900">{activityGoalPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-700 transition-transform duration-300"
                style={{ width: `${activityGoalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Workout Duration */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Workout Duration</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {todayWorkoutMinutes} <span className="text-sm font-normal text-slate-500">min</span>
              </p>
            </div>
            <Dumbbell className="h-5 w-5 text-emerald-700 shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>
                {todayWorkouts.length} session{todayWorkouts.length === 1 ? '' : 's'} · Goal {profile.dailyWorkoutGoalMinutes} min
              </span>
              <span className="font-medium text-slate-900">{workoutGoalPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-600 transition-transform duration-300"
                style={{ width: `${workoutGoalPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card 3: Water Intake */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Water Intake Today</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {todayWaterMl} <span className="text-sm font-normal text-slate-500">ml</span>
              </p>
            </div>
            <Droplets className="h-5 w-5 text-sky-600 shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>Goal: {profile.dailyWaterGoalMl} ml</span>
              <span className="font-medium text-slate-900">{waterGoalPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-sky-600 transition-transform duration-300"
                style={{ width: `${waterGoalPct}%` }}
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onQuickAddWater(250)}
                className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-800 transition-colors tabular-nums whitespace-nowrap"
              >
                +250 ml
              </button>
              <button
                type="button"
                onClick={() => onQuickAddWater(500)}
                className="flex-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-800 transition-colors tabular-nums whitespace-nowrap"
              >
                +500 ml
              </button>
            </div>
          </div>
        </div>

        {/* Card 4: Daily Activity Goals */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Daily Sessions Goal</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {todayActivities.length + todayWorkouts.length}{' '}
                <span className="text-sm font-normal text-slate-500">/ {profile.dailyActivityCountGoal}</span>
              </p>
            </div>
            <Target className="h-5 w-5 text-amber-600 shrink-0" aria-hidden="true" />
          </div>
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>Combined sessions today</span>
              <span className="font-medium text-slate-900">{countGoalPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-amber-600 transition-transform duration-300"
                style={{ width: `${countGoalPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('goals')}
              className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-teal-700 hover:text-teal-800"
            >
              Adjust daily goals
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Split: 7-Day Progress Overview Chart + Today's Log */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                7-Day Progress Overview
              </h3>
              <p className="text-xs text-slate-500">
                Combined daily activity and workout minutes over the past week
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              Full reports
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <ActivityTrendChart
            labels={chartLabels}
            activityMinutes={chartActivityMins}
            workoutMinutes={chartWorkoutMins}
            goalMinutes={profile.dailyActivityGoalMinutes}
            heightClass="h-72"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Today&apos;s Summary
              </h3>
              <p className="text-xs text-slate-500">
                {recentCombined.length} logged item{recentCombined.length === 1 ? '' : 's'} for today
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('activities')}
              className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
            >
              Manage all
            </button>
          </div>

          {recentCombined.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-slate-700">No activities recorded today yet</p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Log a walk, run, yoga session, or strength workout to begin tracking today&apos;s progress.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('activities')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-teal-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Log Today&apos;s First Activity
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentCombined.slice(0, 6).map((item) => (
                <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {item.kind} · {item.meta}
                      </p>
                      {item.notes && (
                        <p className="mt-1 truncate text-xs text-slate-500">{item.notes}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate(item.kind === 'Workout' ? 'workouts' : 'activities')
                      }
                      className="text-xs font-medium text-slate-500 hover:text-teal-700 whitespace-nowrap shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
