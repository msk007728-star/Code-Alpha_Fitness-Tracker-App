import { useMemo, useState } from 'react';
import { Calendar, Download } from 'lucide-react';
import type { ActivityEntry, UserProfile, WaterEntry, WorkoutEntry } from '../types/fitness';
import {
  ACTIVITY_CATEGORIES,
  formatDisplayDate,
  formatShortDate,
  getDateRangeArray,
  getShiftDate,
  getTodayDate,
} from '../utils/storage';
import { ActivityTrendChart, CategoryBreakdownChart, WaterTrendChart } from './Charts';

interface ProgressReportsViewProps {
  activities: ActivityEntry[];
  workouts: WorkoutEntry[];
  waterLogs: WaterEntry[];
  profile: UserProfile;
}

type RangePreset = '7d' | '14d' | '30d' | 'custom';

export function ProgressReportsView({
  activities,
  workouts,
  waterLogs,
  profile,
}: ProgressReportsViewProps) {
  const today = getTodayDate();
  const [preset, setPreset] = useState<RangePreset>('7d');
  const [customStart, setCustomStart] = useState(getShiftDate(-6));
  const [customEnd, setCustomEnd] = useState(today);

  const { startDate, endDate } = useMemo(() => {
    if (preset === '7d') return { startDate: getShiftDate(-6), endDate: today };
    if (preset === '14d') return { startDate: getShiftDate(-13), endDate: today };
    if (preset === '30d') return { startDate: getShiftDate(-29), endDate: today };
    const s = customStart <= customEnd ? customStart : customEnd;
    const e = customStart <= customEnd ? customEnd : customStart;
    return { startDate: s, endDate: e };
  }, [preset, customStart, customEnd, today]);

  const dateList = useMemo(() => getDateRangeArray(startDate, endDate), [startDate, endDate]);

  const rangeActivities = useMemo(
    () => activities.filter((a) => a.date >= startDate && a.date <= endDate),
    [activities, startDate, endDate]
  );
  const rangeWorkouts = useMemo(
    () => workouts.filter((w) => w.date >= startDate && w.date <= endDate),
    [workouts, startDate, endDate]
  );
  const rangeWater = useMemo(
    () => waterLogs.filter((w) => w.date >= startDate && w.date <= endDate),
    [waterLogs, startDate, endDate]
  );

  const totalActivityMinutes = rangeActivities.reduce((s, a) => s + a.duration, 0);
  const totalWorkoutMinutes = rangeWorkouts.reduce((s, w) => s + w.duration, 0);
  const totalMinutes = totalActivityMinutes + totalWorkoutMinutes;
  const avgDailyMinutes = dateList.length > 0 ? Math.round(totalMinutes / dateList.length) : 0;
  const totalWaterMl = rangeWater.reduce((s, w) => s + w.amountMl, 0);

  const activeDaysCount = dateList.filter(
    (d) => rangeActivities.some((a) => a.date === d) || rangeWorkouts.some((w) => w.date === d)
  ).length;

  const chartLabels = dateList.map((d) => (d === today ? 'Today' : formatShortDate(d)));
  const dailyActivityMins = dateList.map((d) =>
    rangeActivities.filter((a) => a.date === d).reduce((s, a) => s + a.duration, 0)
  );
  const dailyWorkoutMins = dateList.map((d) =>
    rangeWorkouts.filter((w) => w.date === d).reduce((s, w) => s + w.duration, 0)
  );
  const dailyWaterVolumes = dateList.map((d) =>
    rangeWater.filter((w) => w.date === d).reduce((s, w) => s + w.amountMl, 0)
  );

  // Category distribution including workouts
  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of ACTIVITY_CATEGORIES) {
      map.set(cat, 0);
    }
    for (const a of rangeActivities) {
      map.set(a.category, (map.get(a.category) || 0) + a.duration);
    }
    for (const w of rangeWorkouts) {
      map.set('Workout', (map.get('Workout') || 0) + w.duration);
    }
    const entries = Array.from(map.entries()).filter(([, mins]) => mins > 0);
    return {
      labels: entries.map(([cat]) => cat),
      values: entries.map(([, mins]) => mins),
    };
  }, [rangeActivities, rangeWorkouts]);

  const combinedHistory = useMemo(() => {
    return [
      ...rangeActivities.map((a) => ({
        id: a.id,
        date: a.date,
        name: a.name,
        kind: 'Activity',
        category: a.category,
        duration: a.duration,
        notes: a.notes,
        createdAt: a.createdAt,
      })),
      ...rangeWorkouts.map((w) => ({
        id: w.id,
        date: w.date,
        name: w.title,
        kind: 'Workout',
        category: `${w.type} · ${w.intensity}`,
        duration: w.duration,
        notes: w.notes,
        createdAt: w.createdAt,
      })),
    ].sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
  }, [rangeActivities, rangeWorkouts]);

  const handleExportCsv = () => {
    const header = ['Date', 'Type', 'Title', 'Category', 'Duration (min)', 'Notes'];
    const rows = combinedHistory.map((row) => [
      row.date,
      row.kind,
      `"${row.name.replace(/"/g, '""')}"`,
      `"${row.category.replace(/"/g, '""')}"`,
      String(row.duration),
      `"${(row.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `stridelog-report-${startDate}-to-${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Range Selector Header */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Progress &amp; Activity Reports
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Showing {formatDisplayDate(startDate)} to {formatDisplayDate(endDate)} ({dateList.length}{' '}
              days)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { id: '7d', label: '7 Days' },
                  { id: '14d', label: '14 Days' },
                  { id: '30d', label: '30 Days' },
                  { id: 'custom', label: 'Custom' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPreset(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    preset === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={combinedHistory.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download CSV
            </button>
          </div>
        </div>

        {preset === 'custom' && (
          <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Calendar className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span>From</span>
              <input
                type="date"
                value={customStart}
                max={today}
                onChange={(e) => setCustomStart(e.target.value)}
                aria-label="Report start date"
                className="rounded-md border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span>To</span>
              <input
                type="date"
                value={customEnd}
                max={today}
                onChange={(e) => setCustomEnd(e.target.value)}
                aria-label="Report end date"
                className="rounded-md border border-slate-200 px-2.5 py-1.5 font-mono text-xs text-slate-900 tabular-nums"
              />
            </div>
          </div>
        )}
      </section>

      {/* Summary Metrics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Active Time</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalMinutes} <span className="text-xs font-normal text-slate-500">min</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{avgDailyMinutes} min daily avg</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Workout Duration</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {totalWorkoutMinutes} <span className="text-xs font-normal text-slate-500">min</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {rangeWorkouts.length} session{rangeWorkouts.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active Days</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {activeDaysCount}{' '}
            <span className="text-xs font-normal text-slate-500">/ {dateList.length} days</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {combinedHistory.length} total entries
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Water Logged</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {(totalWaterMl / 1000).toFixed(1)} <span className="text-xs font-normal text-slate-500">L</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {dateList.length > 0 ? Math.round(totalWaterMl / dateList.length) : 0} ml daily avg
          </p>
        </div>
      </section>

      {/* Charts Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
            Daily Activity &amp; Workout Minutes
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Stacked daily breakdown across the selected date range
          </p>
          <ActivityTrendChart
            labels={chartLabels}
            activityMinutes={dailyActivityMins}
            workoutMinutes={dailyWorkoutMins}
            goalMinutes={profile.dailyActivityGoalMinutes}
            heightClass="h-64"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
          <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
            Time by Category
          </h3>
          <p className="text-xs text-slate-500 mb-4">Minutes per movement type</p>
          {categoryBreakdown.values.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-center text-xs text-slate-500">
              No activity or workout minutes recorded in this date range.
            </div>
          ) : (
            <CategoryBreakdownChart
              labels={categoryBreakdown.labels}
              values={categoryBreakdown.values}
            />
          )}
        </div>
      </section>

      {/* Hydration Chart */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h3 className="font-display text-base font-semibold text-slate-900 mb-1">
          Hydration Consistency
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Daily water intake compared against your {profile.dailyWaterGoalMl} ml goal
        </p>
        <WaterTrendChart
          labels={chartLabels}
          volumesMl={dailyWaterVolumes}
          goalMl={profile.dailyWaterGoalMl}
          heightClass="h-52"
        />
      </section>

      {/* Activity History Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Activity &amp; Workout History
            </h3>
            <p className="text-xs text-slate-500 tabular-nums">
              {combinedHistory.length} recorded session{combinedHistory.length === 1 ? '' : 's'} in range
            </p>
          </div>
        </div>

        {combinedHistory.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">No history in selected date range</p>
            <p className="mt-1 text-xs text-slate-500">
              Try expanding your date range or log a new activity or workout.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4">Date</th>
                  <th className="py-2.5 pr-4">Session</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Notes</th>
                  <th className="py-2.5 text-right">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {combinedHistory.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums">
                      {formatDisplayDate(row.date)}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{row.name}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600 whitespace-nowrap">
                      {row.kind} · {row.category}
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-500 max-w-xs truncate">
                      {row.notes || '—'}
                    </td>
                    <td className="py-3 text-right font-mono text-xs font-medium text-slate-900 whitespace-nowrap tabular-nums">
                      {row.duration} min
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
