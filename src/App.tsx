import { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Droplets,
  Dumbbell,
  LayoutDashboard,
  Menu,
  Plus,
  Target,
  User,
  X,
} from 'lucide-react';
import { ActivityTrackerView } from './components/ActivityTrackerView';
import { DailyGoalsView } from './components/DailyGoalsView';
import { DashboardView } from './components/DashboardView';
import { ProfileView } from './components/ProfileView';
import { ProgressReportsView } from './components/ProgressReportsView';
import { WaterTrackerView } from './components/WaterTrackerView';
import { WorkoutTrackerView } from './components/WorkoutTrackerView';
import type {
  ActivityEntry,
  AppView,
  FitnessState,
  UserProfile,
  WorkoutEntry,
} from './types/fitness';
import {
  createSampleSeedData,
  generateId,
  getCurrentTimeString,
  getTodayDate,
  loadFitnessState,
  saveFitnessState,
} from './utils/storage';

const NAV_ITEMS: Array<{ id: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'activities', label: 'Activity Tracker', icon: Activity },
  { id: 'workouts', label: 'Workout Tracker', icon: Dumbbell },
  { id: 'water', label: 'Water Intake', icon: Droplets },
  { id: 'goals', label: 'Daily Goals', icon: Target },
  { id: 'reports', label: 'Progress Reports', icon: BarChart3 },
  { id: 'profile', label: 'User Profile', icon: User },
];

export default function App() {
  const [state, setState] = useState<FitnessState>(() => loadFitnessState());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    saveFitnessState(state);
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const navigateTo = (view: AppView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  // Activity handlers
  const handleAddActivity = (data: Omit<ActivityEntry, 'id' | 'createdAt'>) => {
    const newEntry: ActivityEntry = {
      ...data,
      id: generateId('act'),
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      activities: [newEntry, ...prev.activities],
    }));
    showToast(`Recorded "${data.name}" (${data.duration} min)`);
  };

  const handleUpdateActivity = (id: string, data: Omit<ActivityEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.map((a) => (a.id === id ? { ...a, ...data } : a)),
    }));
    showToast(`Updated "${data.name}"`);
  };

  const handleDeleteActivity = (id: string) => {
    setState((prev) => ({
      ...prev,
      activities: prev.activities.filter((a) => a.id !== id),
    }));
    showToast('Activity deleted');
  };

  // Workout handlers
  const handleAddWorkout = (data: Omit<WorkoutEntry, 'id' | 'createdAt'>) => {
    const newEntry: WorkoutEntry = {
      ...data,
      id: generateId('wrk'),
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      workouts: [newEntry, ...prev.workouts],
    }));
    showToast(`Added workout "${data.title}" (${data.duration} min)`);
  };

  const handleUpdateWorkout = (id: string, data: Omit<WorkoutEntry, 'id' | 'createdAt'>) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.map((w) => (w.id === id ? { ...w, ...data } : w)),
    }));
    showToast(`Updated workout "${data.title}"`);
  };

  const handleDeleteWorkout = (id: string) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== id),
    }));
    showToast('Workout deleted');
  };

  // Water handlers
  const handleAddWater = (amountMl: number, note = 'Water intake') => {
    const entry = {
      id: generateId('wat'),
      amountMl,
      date: getTodayDate(),
      time: getCurrentTimeString(),
      note,
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      waterLogs: [entry, ...prev.waterLogs],
    }));
    showToast(`Logged +${amountMl} ml water`);
  };

  const handleDeleteWaterLog = (id: string) => {
    setState((prev) => ({
      ...prev,
      waterLogs: prev.waterLogs.filter((w) => w.id !== id),
    }));
    showToast('Water entry removed');
  };

  const handleUpdateWaterGoal = (goalMl: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        dailyWaterGoalMl: goalMl,
      },
    }));
    showToast(`Daily water goal updated to ${goalMl} ml`);
  };

  // Goals & Profile handlers
  const handleUpdateGoals = (partial: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...partial,
      },
    }));
    showToast('Daily goals saved');
  };

  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setState((prev) => ({
      ...prev,
      profile: updatedProfile,
    }));
    showToast('Profile settings saved');
  };

  const handleResetSampleData = () => {
    const sample = createSampleSeedData();
    setState((prev) => ({
      ...sample,
      profile: {
        ...sample.profile,
        displayName: prev.profile.displayName || sample.profile.displayName,
      },
    }));
    showToast('7-day sample data restored');
  };

  const handleClearAllData = () => {
    setState((prev) => ({
      activities: [],
      workouts: [],
      waterLogs: [],
      profile: prev.profile,
    }));
    showToast('All activity, workout, and water records cleared');
  };

  const currentNav = NAV_ITEMS.find((item) => item.id === activeView) ?? NAV_ITEMS[0];
  const userInitials =
    state.profile.displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('') || 'U';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center px-6 border-b border-slate-100">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap"
          >
            StrideLog
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={() => navigateTo('profile')}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 font-display text-xs font-semibold text-white shrink-0">
              {userInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {state.profile.displayName}
              </p>
              <p className="truncate text-xs text-slate-500">{state.profile.fitnessFocus}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-xl flex flex-col">
            <div className="flex h-14 items-center justify-between border-b border-slate-100 px-5">
              <span className="font-display text-lg font-bold text-slate-900">StrideLog</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-teal-50 text-teal-800'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex flex-1 flex-col lg:pl-60 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400">StrideLog</span>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo(activeView === 'workouts' ? 'workouts' : 'activities')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log Activity
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {activeView === 'dashboard' && (
            <DashboardView
              activities={state.activities}
              workouts={state.workouts}
              waterLogs={state.waterLogs}
              profile={state.profile}
              onNavigate={navigateTo}
              onQuickAddWater={(ml) => handleAddWater(ml, 'Quick add')}
            />
          )}

          {activeView === 'activities' && (
            <ActivityTrackerView
              activities={state.activities}
              onAddActivity={handleAddActivity}
              onUpdateActivity={handleUpdateActivity}
              onDeleteActivity={handleDeleteActivity}
            />
          )}

          {activeView === 'workouts' && (
            <WorkoutTrackerView
              workouts={state.workouts}
              onAddWorkout={handleAddWorkout}
              onUpdateWorkout={handleUpdateWorkout}
              onDeleteWorkout={handleDeleteWorkout}
            />
          )}

          {activeView === 'water' && (
            <WaterTrackerView
              waterLogs={state.waterLogs}
              dailyWaterGoalMl={state.profile.dailyWaterGoalMl}
              onAddWater={handleAddWater}
              onDeleteWaterLog={handleDeleteWaterLog}
              onUpdateWaterGoal={handleUpdateWaterGoal}
            />
          )}

          {activeView === 'goals' && (
            <DailyGoalsView
              activities={state.activities}
              workouts={state.workouts}
              waterLogs={state.waterLogs}
              profile={state.profile}
              onUpdateGoals={handleUpdateGoals}
            />
          )}

          {activeView === 'reports' && (
            <ProgressReportsView
              activities={state.activities}
              workouts={state.workouts}
              waterLogs={state.waterLogs}
              profile={state.profile}
            />
          )}

          {activeView === 'profile' && (
            <ProfileView
              profile={state.profile}
              totalActivities={state.activities.length}
              totalWorkouts={state.workouts.length}
              totalWaterEntries={state.waterLogs.length}
              onUpdateProfile={handleUpdateProfile}
              onResetSampleData={handleResetSampleData}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500">
            <span>StrideLog Personal Fitness Tracker · Local browser storage</span>
            <span>Personal activity tracker for informational logging only — not a medical device.</span>
          </div>
        </footer>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
