import { useState, type FormEvent } from 'react';
import { CheckCircle2, Droplets, Plus, Trash2 } from 'lucide-react';
import type { WaterEntry } from '../types/fitness';
import { formatShortDate, getDateRangeArray, getShiftDate, getTodayDate } from '../utils/storage';
import { WaterTrendChart } from './Charts';

interface WaterTrackerViewProps {
  waterLogs: WaterEntry[];
  dailyWaterGoalMl: number;
  onAddWater: (amountMl: number, note?: string) => void;
  onDeleteWaterLog: (id: string) => void;
  onUpdateWaterGoal: (goalMl: number) => void;
}

const QUICK_AMOUNTS = [200, 250, 500, 750];

export function WaterTrackerView({
  waterLogs,
  dailyWaterGoalMl,
  onAddWater,
  onDeleteWaterLog,
  onUpdateWaterGoal,
}: WaterTrackerViewProps) {
  const [customAmount, setCustomAmount] = useState('350');
  const [note, setNote] = useState('');
  const [goalInput, setGoalInput] = useState(String(dailyWaterGoalMl));
  const [error, setError] = useState('');
  const [goalError, setGoalError] = useState('');

  const today = getTodayDate();
  const todayLogs = waterLogs
    .filter((w) => w.date === today)
    .sort((a, b) => b.createdAt - a.createdAt);

  const todayTotalMl = todayLogs.reduce((sum, w) => sum + w.amountMl, 0);
  const progressPct = Math.min(100, Math.round((todayTotalMl / Math.max(1, dailyWaterGoalMl)) * 100));
  const remainingMl = Math.max(0, dailyWaterGoalMl - todayTotalMl);

  const last7Dates = getDateRangeArray(getShiftDate(-6), today);
  const chartLabels = last7Dates.map((d) => (d === today ? 'Today' : formatShortDate(d)));
  const chartVolumes = last7Dates.map((d) =>
    waterLogs.filter((w) => w.date === d).reduce((sum, w) => sum + w.amountMl, 0)
  );

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(customAmount);
    if (!Number.isFinite(parsed) || parsed < 10 || parsed > 5000) {
      setError('Enter a valid amount between 10 ml and 5000 ml.');
      return;
    }
    setError('');
    onAddWater(Math.round(parsed), note.trim() || 'Custom intake');
    setNote('');
  };

  const handleGoalSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(goalInput);
    if (!Number.isFinite(parsed) || parsed < 500 || parsed > 10000) {
      setGoalError('Daily water goal should be between 500 ml and 10,000 ml.');
      return;
    }
    setGoalError('');
    onUpdateWaterGoal(Math.round(parsed));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Hydration Progress & Quick Add */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sky-700">
                <Droplets className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Daily Hydration
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-4xl font-semibold text-slate-900 tabular-nums">
                  {todayTotalMl}
                </span>
                <span className="text-sm text-slate-500 tabular-nums">
                  / {dailyWaterGoalMl} ml ({(todayTotalMl / 1000).toFixed(2)} L)
                </span>
              </div>
              <p className="text-xs text-slate-600 tabular-nums">
                {remainingMl === 0
                  ? 'Daily hydration goal reached. Great consistency!'
                  : `${remainingMl} ml remaining to reach today's target`}
              </p>
            </div>

            {/* Clean Visual Meter */}
            <div className="flex items-center gap-4 shrink-0">
              <div
                className="relative h-28 w-16 overflow-hidden rounded-xl border border-sky-200 bg-sky-50"
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily water intake progress"
              >
                <div
                  className="absolute inset-x-0 bottom-0 bg-sky-600 transition-all duration-300"
                  style={{ height: `${progressPct}%` }}
                />
              </div>
              <div className="text-right sm:text-left">
                <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {progressPct}%
                </p>
                <p className="text-xs text-slate-500">of daily goal</p>
              </div>
            </div>
          </div>

          {remainingMl === 0 && (
            <div className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-medium text-sky-900">
              <CheckCircle2 className="h-4 w-4 text-sky-700 shrink-0" aria-hidden="true" />
              <span>You have met your {dailyWaterGoalMl} ml hydration target for today.</span>
            </div>
          )}

          {/* Quick Add Buttons */}
          <div className="space-y-2.5 border-t border-slate-100 pt-5">
            <p className="text-xs font-medium text-slate-700">Quick Add Water</p>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {QUICK_AMOUNTS.map((ml) => (
                <button
                  key={ml}
                  type="button"
                  onClick={() => onAddWater(ml, 'Quick add')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-xs font-medium text-slate-800 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900 transition-colors tabular-nums whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                  {ml} ml
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount Form */}
          <form onSubmit={handleCustomSubmit} className="space-y-3 border-t border-slate-100 pt-5" noValidate>
            <p className="text-xs font-medium text-slate-700">Custom Water Entry</p>
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
              >
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label htmlFor="water-custom" className="sr-only">
                  Amount in ml
                </label>
                <input
                  id="water-custom"
                  type="number"
                  min={10}
                  max={5000}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  placeholder="Amount (ml)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="water-note" className="sr-only">
                  Optional note
                </label>
                <input
                  id="water-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Note (e.g. Bottle refill)"
                  maxLength={60}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
                >
                  Add Water
                </button>
              </div>
            </div>
          </form>
        </section>

        {/* Right Column: Water Goal & Today's Entries */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 flex flex-col gap-6">
          <form onSubmit={handleGoalSubmit} className="space-y-3 border-b border-slate-100 pb-5" noValidate>
            <label htmlFor="water-goal-input" className="block text-sm font-semibold text-slate-900">
              Daily Water Goal (ml)
            </label>
            {goalError && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {goalError}
              </p>
            )}
            <div className="flex items-center gap-2.5">
              <input
                id="water-goal-input"
                type="number"
                min={500}
                max={10000}
                step={50}
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-sky-600 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
              >
                Update Goal
              </button>
            </div>
          </form>

          <div className="flex-1">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Today&apos;s Hydration Log
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {todayLogs.length} entr{todayLogs.length === 1 ? 'y' : 'ies'}
              </span>
            </div>

            {todayLogs.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-700">No water logged today yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Use the quick-add buttons to record your first glass or bottle.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
                {todayLogs.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                        +{entry.amountMl} ml
                      </p>
                      <p className="truncate text-xs text-slate-500 tabular-nums">
                        {entry.time} · {entry.note || 'Water intake'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteWaterLog(entry.id)}
                      aria-label={`Remove ${entry.amountMl} ml entry`}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* 7-Day Hydration Consistency */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              7-Day Water Intake Trend
            </h3>
            <p className="text-xs text-slate-500">
              Darker blue bars indicate days where your {dailyWaterGoalMl} ml goal was achieved
            </p>
          </div>
        </div>
        <WaterTrendChart
          labels={chartLabels}
          volumesMl={chartVolumes}
          goalMl={dailyWaterGoalMl}
          heightClass="h-60"
        />
      </section>
    </div>
  );
}
