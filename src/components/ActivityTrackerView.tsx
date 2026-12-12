import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { ActivityCategory, ActivityEntry } from '../types/fitness';
import { ACTIVITY_CATEGORIES, formatDisplayDate, getTodayDate } from '../utils/storage';

interface ActivityTrackerViewProps {
  activities: ActivityEntry[];
  onAddActivity: (data: Omit<ActivityEntry, 'id' | 'createdAt'>) => void;
  onUpdateActivity: (id: string, data: Omit<ActivityEntry, 'id' | 'createdAt'>) => void;
  onDeleteActivity: (id: string) => void;
}

export function ActivityTrackerView({
  activities,
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
}: ActivityTrackerViewProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Walking');
  const [duration, setDuration] = useState('30');
  const [date, setDate] = useState(getTodayDate());
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'All' | ActivityCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setCategory('Walking');
    setDuration('30');
    setDate(getTodayDate());
    setNotes('');
    setError('');
    setEditingId(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedDuration = Number(duration);

    if (!trimmedName) {
      setError('Please enter an activity name.');
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0 || parsedDuration > 1440) {
      setError('Duration must be between 1 and 1440 minutes.');
      return;
    }
    if (!date) {
      setError('Please select a valid date.');
      return;
    }

    const payload = {
      name: trimmedName,
      category,
      duration: Math.round(parsedDuration),
      date,
      notes: notes.trim(),
    };

    if (editingId) {
      onUpdateActivity(editingId, payload);
    } else {
      onAddActivity(payload);
    }
    resetForm();
  };

  const startEdit = (entry: ActivityEntry) => {
    setEditingId(entry.id);
    setName(entry.name);
    setCategory(entry.category);
    setDuration(String(entry.duration));
    setDate(entry.date);
    setNotes(entry.notes);
    setError('');
  };

  const filteredActivities = activities
    .filter((item) => {
      if (filterCategory !== 'All' && item.category !== filterCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });

  const totalFilteredMinutes = filteredActivities.reduce((sum, a) => sum + a.duration, 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: Add / Edit Activity Form */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4 h-fit">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {editingId ? 'Edit Activity' : 'Record Activity'}
            </h2>
            <p className="text-xs text-slate-500">
              Log walking, running, cycling, yoga, or other movement
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cancel editing"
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
            <label htmlFor="act-category" className="block text-xs font-medium text-slate-700 mb-1.5">
              Activity Type
            </label>
            <select
              id="act-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ActivityCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            >
              {ACTIVITY_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="act-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Activity Name
            </label>
            <input
              id="act-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`e.g. Evening ${category}`}
              maxLength={80}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="act-duration" className="block text-xs font-medium text-slate-700 mb-1.5">
                Duration (min)
              </label>
              <input
                id="act-duration"
                type="number"
                min={1}
                max={1440}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>

            <div>
              <label htmlFor="act-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                Date
              </label>
              <input
                id="act-date"
                type="date"
                value={date}
                max={getTodayDate()}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              />
            </div>
          </div>

          <div>
            <label htmlFor="act-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
              Notes (optional)
            </label>
            <textarea
              id="act-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={240}
              placeholder="Pace, route, or how the session felt..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {editingId ? 'Save Changes' : 'Add Activity'}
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

      {/* Right Column: Activity History & Filters */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">Activity Log</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {filteredActivities.length} record{filteredActivities.length === 1 ? '' : 's'} ·{' '}
              {totalFilteredMinutes} total minutes
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search activities..."
              aria-label="Search activities"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Interactive Category Filter Bar */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 p-1">
          {(['All', ...ACTIVITY_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterCategory === cat
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* List / Empty State */}
        {filteredActivities.length === 0 ? (
          <div className="py-14 text-center">
            <p className="text-sm font-medium text-slate-800">
              {activities.length === 0
                ? 'No activities logged yet'
                : 'No activities match your current filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {activities.length === 0
                ? 'Use the form on the left to record your first walk, run, ride, or yoga session.'
                : 'Try selecting All categories or clearing your search query.'}
            </p>
            {activities.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFilterCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {filteredActivities.map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-sm font-medium text-slate-900">{entry.name}</p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {entry.category} · {entry.duration} min · {formatDisplayDate(entry.date)}
                  </p>
                  {entry.notes && <p className="text-xs text-slate-600 pt-0.5">{entry.notes}</p>}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {confirmDeleteId === entry.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteActivity(entry.id);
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
