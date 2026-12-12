import { useState, type FormEvent } from 'react';
import { Dumbbell, Pencil, Plus, Trash2, X } from 'lucide-react';
import type { WorkoutEntry, WorkoutIntensity, WorkoutType } from '../types/fitness';
import { formatDisplayDate, getTodayDate, WORKOUT_TYPES } from '../utils/storage';

interface WorkoutTrackerViewProps {
  workouts: WorkoutEntry[];
  onAddWorkout: (data: Omit<WorkoutEntry, 'id' | 'createdAt'>) => void;
  onUpdateWorkout: (id: string, data: Omit<WorkoutEntry, 'id' | 'createdAt'>) => void;
  onDeleteWorkout: (id: string) => void;
}

const INTENSITIES: WorkoutIntensity[] = ['Light', 'Moderate', 'Vigorous'];

export function WorkoutTrackerView({
  workouts,
  onAddWorkout,
  onUpdateWorkout,
  onDeleteWorkout,
}: WorkoutTrackerViewProps) {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<WorkoutType>('Strength Training');
  const [duration, setDuration] = useState('35');
  const [intensity, setIntensity] = useState<WorkoutIntensity>('Moderate');
  const [date, setDate] = useState(getTodayDate());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'All' | WorkoutType>('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setTitle('');
    setType('Strength Training');
    setDuration('35');
    setIntensity('Moderate');
    setDate(getTodayDate());
    setNotes('');
    setError('');
    setEditingId(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const parsedDuration = Number(duration);

    if (!trimmedTitle) {
      setError('Please enter a workout session name.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0 || parsedDuration > 1440) {
      setError('Workout duration must be between 1 and 1440 minutes.');
      return;
    }
    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      type,
      duration: Math.round(parsedDuration),
      intensity,
      date,
      notes: notes.trim(),
    };

    if (editingId) {
      onUpdateWorkout(editingId, payload);
    } else {
      onAddWorkout(payload);
    }
    resetForm();
  };

  const startEdit = (entry: WorkoutEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setType(entry.type);
    setDuration(String(entry.duration));
    setIntensity(entry.intensity);
    setDate(entry.date);
    setNotes(entry.notes);
    setError('');
  };

  const filteredWorkouts = workouts
    .filter((w) => (filterType === 'All' ? true : w.type === filterType))
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });

  const totalMinutes = filteredWorkouts.reduce((sum, w) => sum + w.duration, 0);
  const avgDuration =
    filteredWorkouts.length > 0 ? Math.round(totalMinutes / filteredWorkouts.length) : 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add / Edit Workout Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 h-fit">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {editingId ? 'Edit Workout Session' : 'Add Workout Session'}
            </h2>
            <p className="text-xs text-slate-500">
              Track structured training sets, HIIT, cardio, or mobility work
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cancel editing workout"
            >
              <X className="h-4 w-4" />
            </button>
          )}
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

          <div>
            <label htmlFor="wrk-type" className="block text-xs font-medium text-slate-700 mb-1.5">
              Workout Type
            </label>
            <select
              id="wrk-type"
              value={type}
              onChange={(e) => setType(e.target.value as WorkoutType)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              {WORKOUT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="wrk-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Session Title
            </label>
            <input
              id="wrk-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g. ${type} Session`}
              maxLength={80}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="wrk-duration" className="block text-xs font-medium text-slate-700 mb-1.5">
                Duration (min)
              </label>
              <input
                id="wrk-duration"
                type="number"
                min={1}
                max={1440}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>

            <div>
              <label htmlFor="wrk-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Date
              </label>
              <input
                id="wrk-date"
                type="date"
                value={date}
                max={getTodayDate()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Intensity</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1">
              {INTENSITIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setIntensity(level)}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    intensity === level
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="wrk-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              Notes (optional)
            </label>
            <textarea
              id="wrk-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={240}
              placeholder="Exercises, sets, reps, or target focus..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Save Workout' : 'Add Workout'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Workout History & Summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Workout History</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {filteredWorkouts.length} session{filteredWorkouts.length === 1 ? '' : 's'} ·{' '}
              {totalMinutes} min total · {avgDuration} min avg
            </p>
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as 'All' | WorkoutType)}
            aria-label="Filter workout history by type"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-teal-700 focus:bg-white focus:outline-none"
          >
            <option value="All">All Workout Types</option>
            {WORKOUT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {filteredWorkouts.length === 0 ? (
          <div className="py-14 text-center">
            <Dumbbell className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              {workouts.length === 0
                ? 'No workouts recorded yet'
                : 'No workouts found for this workout type'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {workouts.length === 0
                ? 'Log your first training session using the workout form.'
                : 'Switch back to All Workout Types to view your full history.'}
            </p>
            {workouts.length > 0 && (
              <button
                type="button"
                onClick={() => setFilterType('All')}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Show All Workouts
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-2 divide-y divide-slate-100">
            {filteredWorkouts.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium text-slate-900">{entry.title}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {entry.type} · {entry.intensity} intensity · {entry.duration} min ·{' '}
                    {formatDisplayDate(entry.date)}
                  </p>
                  {entry.notes && <p className="text-xs text-slate-600 pt-0.5">{entry.notes}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {confirmDeleteId === entry.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteWorkout(entry.id);
                          setConfirmDeleteId(null);
                          if (editingId === entry.id) resetForm();
                        }}
                        className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-red-700 whitespace-nowrap"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => startEdit(entry)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(entry.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 hover:border-red-200 whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
