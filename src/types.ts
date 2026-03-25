export interface DailyRoutine {
  id: number;
  name: string;
  time: string; // HH:MM
  enabled: number; // 0 or 1
  created_at: string;
}

export interface RecurringReminder {
  id: number;
  message: string;
  type: 'interval' | 'weekly' | 'monthly';
  interval_minutes?: number;
  day_of_week?: number; // 0=Sun, 6=Sat
  day_of_month?: number;
  time?: string; // HH:MM for weekly/monthly
  next_run: string; // ISO datetime
  created_at: string;
}

export interface Reminder {
  id: number;
  message: string;
  remind_at: string; // ISO datetime
  done: number; // 0 or 1
  created_at: string;
}

export interface Habit {
  id: number;
  name: string;
  frequency: 'daily' | 'weekly';
  reminder_time?: string; // HH:MM
  streak: number;
  last_checked: string | null;
  created_at: string;
}

export interface Pomodoro {
  id: number;
  task: string;
  duration_minutes: number;
  started_at: string;
  completed: number; // 0 or 1
}

export interface Note {
  id: number;
  content: string;
  tags: string;
  created_at: string;
}

export interface Expense {
  id: number;
  amount: number;
  category: string;
  description: string;
  created_at: string;
}

export interface JournalEntry {
  id: number;
  content: string;
  mood: string | null;
  created_at: string;
}

export interface Settings {
  key: string;
  value: string;
}

export interface TodoLog {
  id: number;
  task: string;
  done: number;
  created_at: string;
}
