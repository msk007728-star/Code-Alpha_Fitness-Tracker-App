import type {
  ActivityCategory,
  ActivityEntry,
  FitnessState,
  UserProfile,
  WaterEntry,
  WorkoutEntry,
  WorkoutType,
} from '../types/fitness';

export const STORAGE_KEYS = {
  INITIALIZED: 'stridelog_initialized_v1',
  ACTIVITIES: 'stridelog_activities_v1',
  WORKOUTS: 'stridelog_workouts_v1',
  WATER: 'stridelog_water_v1',
  PROFILE: 'stridelog_profile_v1',
} as const;

export const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Walking',
  'Running',
  'Cycling',
  'Yoga',
  'Workout',
  'Other',
];

export const WORKOUT_TYPES: WorkoutType[] = [
  'Strength Training',
  'HIIT',
  'Cardio',
  'Core & Mobility',
  'Circuit',
  'Stretching',
  'Other',
];

export const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Alex Morgan',
  fitnessFocus: 'General Fitness',
  dailyActivityGoalMinutes: 60,
  dailyActivityCountGoal: 2,
  dailyWorkoutGoalMinutes: 30,
  dailyWaterGoalMl: 2500,
  weeklyActiveDaysGoal: 5,
};

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDate(): string {
  return formatLocalDate(new Date());
}

export function getShiftDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return formatLocalDate(d);
}

export function getCurrentTimeString(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDateRangeArray(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = endDate.split('-').map(Number);
  if (!sy || !sm || !sd || !ey || !em || !ed) return dates;

  const cursor = new Date(sy, sm - 1, sd);
  const end = new Date(ey, em - 1, ed);
  let guard = 0;
  while (cursor <= end && guard < 366) {
    dates.push(formatLocalDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return dates;
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createSampleSeedData(): FitnessState {
  const today = getTodayDate();
  const d1 = getShiftDate(-1);
  const d2 = getShiftDate(-2);
  const d3 = getShiftDate(-3);
  const d4 = getShiftDate(-4);
  const d5 = getShiftDate(-5);
  const d6 = getShiftDate(-6);

  const activities: ActivityEntry[] = [
    {
      id: 'act_seed_1',
      name: 'Morning Brisk Walk',
      category: 'Walking',
      duration: 28,
      date: today,
      notes: 'Neighborhood loop before work',
      createdAt: Date.now() - 1000 * 60 * 180,
    },
    {
      id: 'act_seed_2',
      name: 'Evening Mobility Flow',
      category: 'Yoga',
      duration: 20,
      date: d1,
      notes: 'Hip and shoulder recovery routine',
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      id: 'act_seed_3',
      name: '5K Riverside Run',
      category: 'Running',
      duration: 32,
      date: d2,
      notes: 'Steady aerobic pace',
      createdAt: Date.now() - 1000 * 60 * 60 * 48,
    },
    {
      id: 'act_seed_4',
      name: 'Commute Bike Ride',
      category: 'Cycling',
      duration: 40,
      date: d3,
      notes: 'Round-trip park trail',
      createdAt: Date.now() - 1000 * 60 * 60 * 72,
    },
    {
      id: 'act_seed_5',
      name: 'Lunchtime Walk',
      category: 'Walking',
      duration: 25,
      date: d4,
      notes: 'Outdoor step break',
      createdAt: Date.now() - 1000 * 60 * 60 * 96,
    },
    {
      id: 'act_seed_6',
      name: 'Weekend Trail Jog',
      category: 'Running',
      duration: 45,
      date: d6,
      notes: 'Easy hills with light cooldown',
      createdAt: Date.now() - 1000 * 60 * 60 * 144,
    },
  ];

  const workouts: WorkoutEntry[] = [
    {
      id: 'wrk_seed_1',
      title: 'Upper Body Strength',
      type: 'Strength Training',
      duration: 35,
      intensity: 'Moderate',
      date: today,
      notes: 'Push-ups, rows, overhead press, 3 sets each',
      createdAt: Date.now() - 1000 * 60 * 90,
    },
    {
      id: 'wrk_seed_2',
      title: 'Core & Stability Circuit',
      type: 'Core & Mobility',
      duration: 25,
      intensity: 'Moderate',
      date: d1,
      notes: 'Planks, dead bugs, bird-dogs',
      createdAt: Date.now() - 1000 * 60 * 60 * 26,
    },
    {
      id: 'wrk_seed_3',
      title: 'Interval Conditioning',
      type: 'HIIT',
      duration: 22,
      intensity: 'Vigorous',
      date: d3,
      notes: '30s work / 30s rest intervals',
      createdAt: Date.now() - 1000 * 60 * 60 * 75,
    },
    {
      id: 'wrk_seed_4',
      title: 'Lower Body Resistance',
      type: 'Strength Training',
      duration: 40,
      intensity: 'Vigorous',
      date: d5,
      notes: 'Squats, lunges, calf raises',
      createdAt: Date.now() - 1000 * 60 * 60 * 120,
    },
  ];

  const waterLogs: WaterEntry[] = [
    {
      id: 'wat_seed_1',
      amountMl: 500,
      date: today,
      time: '07:45',
      note: 'Morning bottle',
      createdAt: Date.now() - 1000 * 60 * 240,
    },
    {
      id: 'wat_seed_2',
      amountMl: 500,
      date: today,
      time: '11:15',
      note: 'Post-walk hydration',
      createdAt: Date.now() - 1000 * 60 * 140,
    },
    {
      id: 'wat_seed_3',
      amountMl: 500,
      date: today,
      time: '14:30',
      note: 'Afternoon glass',
      createdAt: Date.now() - 1000 * 60 * 60,
    },
    {
      id: 'wat_seed_4',
      amountMl: 2200,
      date: d1,
      time: '19:00',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 24,
    },
    {
      id: 'wat_seed_5',
      amountMl: 2600,
      date: d2,
      time: '20:00',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 48,
    },
    {
      id: 'wat_seed_6',
      amountMl: 2100,
      date: d3,
      time: '19:30',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 72,
    },
    {
      id: 'wat_seed_7',
      amountMl: 2500,
      date: d4,
      time: '20:15',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 96,
    },
    {
      id: 'wat_seed_8',
      amountMl: 1900,
      date: d5,
      time: '18:45',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 120,
    },
    {
      id: 'wat_seed_9',
      amountMl: 2700,
      date: d6,
      time: '20:30',
      note: 'Daily total',
      createdAt: Date.now() - 1000 * 60 * 60 * 144,
    },
  ];

  return {
    activities,
    workouts,
    waterLogs,
    profile: { ...DEFAULT_PROFILE },
  };
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadFitnessState(): FitnessState {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!initialized) {
      const seed = createSampleSeedData();
      saveFitnessState(seed);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      return seed;
    }

    const activities = safeParseJson<ActivityEntry[]>(
      localStorage.getItem(STORAGE_KEYS.ACTIVITIES),
      []
    );
    const workouts = safeParseJson<WorkoutEntry[]>(
      localStorage.getItem(STORAGE_KEYS.WORKOUTS),
      []
    );
    const waterLogs = safeParseJson<WaterEntry[]>(
      localStorage.getItem(STORAGE_KEYS.WATER),
      []
    );
    const profile = safeParseJson<UserProfile>(
      localStorage.getItem(STORAGE_KEYS.PROFILE),
      DEFAULT_PROFILE
    );

    return {
      activities: Array.isArray(activities) ? activities : [],
      workouts: Array.isArray(workouts) ? workouts : [],
      waterLogs: Array.isArray(waterLogs) ? waterLogs : [],
      profile: { ...DEFAULT_PROFILE, ...profile },
    };
  } catch {
    return createSampleSeedData();
  }
}

export function saveFitnessState(state: FitnessState): void {
  try {
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(state.activities));
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(state.workouts));
    localStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify(state.waterLogs));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
