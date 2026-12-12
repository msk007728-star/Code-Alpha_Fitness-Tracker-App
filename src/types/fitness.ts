export type ActivityCategory =
  | 'Walking'
  | 'Running'
  | 'Cycling'
  | 'Yoga'
  | 'Workout'
  | 'Other';

export type WorkoutType =
  | 'Strength Training'
  | 'HIIT'
  | 'Cardio'
  | 'Core & Mobility'
  | 'Circuit'
  | 'Stretching'
  | 'Other';

export type WorkoutIntensity = 'Light' | 'Moderate' | 'Vigorous';

export type FitnessFocus =
  | 'General Fitness'
  | 'Endurance'
  | 'Strength & Conditioning'
  | 'Flexibility & Mobility'
  | 'Daily Movement';

export interface ActivityEntry {
  id: string;
  name: string;
  category: ActivityCategory;
  duration: number;
  date: string;
  notes: string;
  createdAt: number;
}

export interface WorkoutEntry {
  id: string;
  title: string;
  type: WorkoutType;
  duration: number;
  intensity: WorkoutIntensity;
  date: string;
  notes: string;
  createdAt: number;
}

export interface WaterEntry {
  id: string;
  amountMl: number;
  date: string;
  time: string;
  note: string;
  createdAt: number;
}

export interface UserProfile {
  displayName: string;
  fitnessFocus: FitnessFocus;
  dailyActivityGoalMinutes: number;
  dailyActivityCountGoal: number;
  dailyWorkoutGoalMinutes: number;
  dailyWaterGoalMl: number;
  weeklyActiveDaysGoal: number;
}

export interface FitnessState {
  activities: ActivityEntry[];
  workouts: WorkoutEntry[];
  waterLogs: WaterEntry[];
  profile: UserProfile;
}

export type AppView =
  | 'dashboard'
  | 'activities'
  | 'workouts'
  | 'water'
  | 'goals'
  | 'reports'
  | 'profile';
