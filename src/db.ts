import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.resolve(process.cwd(), 'reminders.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initTables();
  }
  return db;
}

function initTables() {
  const d = getDb();
  d.exec(`
    CREATE TABLE IF NOT EXISTS daily_routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      time TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS routine_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      routine_id INTEGER NOT NULL,
      done_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (routine_id) REFERENCES daily_routines(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS recurring_reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      type TEXT NOT NULL,
      interval_minutes INTEGER,
      day_of_week INTEGER,
      day_of_month INTEGER,
      time TEXT,
      next_run TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      message TEXT NOT NULL,
      remind_at TEXT NOT NULL,
      done INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS habits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      frequency TEXT DEFAULT 'daily',
      reminder_time TEXT,
      streak INTEGER DEFAULT 0,
      last_checked TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS habit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      habit_id INTEGER NOT NULL,
      done_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS pomodoros (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      started_at TEXT DEFAULT (datetime('now')),
      completed INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      tags TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS journal (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      mood TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS todo_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task TEXT NOT NULL,
      done INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

// ---- Settings ----
export function getSetting(key: string): string | null {
  const d = getDb();
  const row = d.prepare('SELECT value FROM settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  getDb().prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
}

// ---- Daily Routines ----
export function addRoutine(name: string, time: string): number {
  const result = getDb().prepare('INSERT INTO daily_routines (name, time) VALUES (?, ?)').run(name, time);
  return result.lastInsertRowid as number;
}

export function getRoutines(): import('./types').DailyRoutine[] {
  return getDb().prepare('SELECT * FROM daily_routines ORDER BY time ASC').all() as import('./types').DailyRoutine[];
}

export function getRoutineById(id: number): import('./types').DailyRoutine | null {
  return (getDb().prepare('SELECT * FROM daily_routines WHERE id = ?').get(id) as import('./types').DailyRoutine) || null;
}

export function deleteRoutine(id: number): boolean {
  const result = getDb().prepare('DELETE FROM daily_routines WHERE id = ?').run(id);
  return result.changes > 0;
}

export function toggleRoutine(id: number): import('./types').DailyRoutine | null {
  const routine = getRoutineById(id);
  if (!routine) return null;
  getDb().prepare('UPDATE daily_routines SET enabled = ? WHERE id = ?').run(routine.enabled ? 0 : 1, id);
  return getRoutineById(id);
}

export function logRoutineDone(routineId: number): void {
  getDb().prepare('INSERT INTO routine_log (routine_id) VALUES (?)').run(routineId);
}

export function isRoutineDoneToday(routineId: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const row = getDb().prepare(
    'SELECT id FROM routine_log WHERE routine_id = ? AND date(done_at) = ?'
  ).get(routineId, today);
  return !!row;
}

export function getRoutinesDoneThisWeek(): number {
  const d = getDb();
  const row = d.prepare(
    "SELECT COUNT(*) as count FROM routine_log WHERE done_at >= datetime('now', '-7 days')"
  ).get() as { count: number };
  return row.count;
}

// ---- Reminders ----
export function addReminder(message: string, remindAt: string): number {
  const result = getDb().prepare('INSERT INTO reminders (message, remind_at) VALUES (?, ?)').run(message, remindAt);
  return result.lastInsertRowid as number;
}

export function getPendingReminders(): import('./types').Reminder[] {
  return getDb().prepare('SELECT * FROM reminders WHERE done = 0 ORDER BY remind_at ASC').all() as import('./types').Reminder[];
}

export function getDueReminders(): import('./types').Reminder[] {
  return getDb().prepare(
    "SELECT * FROM reminders WHERE done = 0 AND remind_at <= datetime('now')"
  ).all() as import('./types').Reminder[];
}

export function markReminderDone(id: number): import('./types').Reminder | null {
  const reminder = getDb().prepare('SELECT * FROM reminders WHERE id = ?').get(id) as import('./types').Reminder | undefined;
  if (!reminder) return null;
  getDb().prepare('UPDATE reminders SET done = 1 WHERE id = ?').run(id);
  return reminder;
}

export function deleteReminder(id: number): import('./types').Reminder | null {
  const reminder = getDb().prepare('SELECT * FROM reminders WHERE id = ?').get(id) as import('./types').Reminder | undefined;
  if (!reminder) return null;
  getDb().prepare('DELETE FROM reminders WHERE id = ?').run(id);
  return reminder;
}

// ---- Recurring Reminders ----
export function addRecurringReminder(
  message: string,
  type: 'interval' | 'weekly' | 'monthly',
  opts: { intervalMinutes?: number; dayOfWeek?: number; dayOfMonth?: number; time?: string; nextRun: string }
): number {
  const result = getDb().prepare(`
    INSERT INTO recurring_reminders (message, type, interval_minutes, day_of_week, day_of_month, time, next_run)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(message, type, opts.intervalMinutes ?? null, opts.dayOfWeek ?? null, opts.dayOfMonth ?? null, opts.time ?? null, opts.nextRun);
  return result.lastInsertRowid as number;
}

export function getRecurringReminders(): import('./types').RecurringReminder[] {
  return getDb().prepare('SELECT * FROM recurring_reminders ORDER BY id ASC').all() as import('./types').RecurringReminder[];
}

export function getDueRecurringReminders(): import('./types').RecurringReminder[] {
  return getDb().prepare(
    "SELECT * FROM recurring_reminders WHERE next_run <= datetime('now')"
  ).all() as import('./types').RecurringReminder[];
}

export function updateRecurringNextRun(id: number, nextRun: string): void {
  getDb().prepare('UPDATE recurring_reminders SET next_run = ? WHERE id = ?').run(nextRun, id);
}

export function deleteRecurringReminder(id: number): boolean {
  const result = getDb().prepare('DELETE FROM recurring_reminders WHERE id = ?').run(id);
  return result.changes > 0;
}

// ---- Habits ----
export function addHabit(name: string, frequency: 'daily' | 'weekly', reminderTime?: string): number {
  const result = getDb().prepare(
    'INSERT INTO habits (name, frequency, reminder_time) VALUES (?, ?, ?)'
  ).run(name, frequency, reminderTime ?? null);
  return result.lastInsertRowid as number;
}

export function getHabits(): import('./types').Habit[] {
  return getDb().prepare('SELECT * FROM habits ORDER BY id ASC').all() as import('./types').Habit[];
}

export function getHabitById(id: number): import('./types').Habit | null {
  return (getDb().prepare('SELECT * FROM habits WHERE id = ?').get(id) as import('./types').Habit) || null;
}

export function isHabitDoneToday(id: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const row = getDb().prepare(
    "SELECT id FROM habit_log WHERE habit_id = ? AND date(done_at) = ?"
  ).get(id, today);
  return !!row;
}

export function logHabitDone(id: number): import('./types').Habit | null {
  const habit = getHabitById(id);
  if (!habit) return null;
  const today = new Date().toISOString().slice(0, 10);
  const lastChecked = habit.last_checked ? habit.last_checked.slice(0, 10) : null;
  
  let streak = habit.streak;
  if (lastChecked === today) return null; // already done today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = yesterday.toISOString().slice(0, 10);

  if (lastChecked === yStr) {
    streak += 1;
  } else {
    streak = 1;
  }

  getDb().prepare('UPDATE habits SET streak = ?, last_checked = ? WHERE id = ?').run(streak, today, id);
  getDb().prepare('INSERT INTO habit_log (habit_id) VALUES (?)').run(id);
  return getHabitById(id);
}

export function deleteHabit(id: number): boolean {
  const result = getDb().prepare('DELETE FROM habits WHERE id = ?').run(id);
  return result.changes > 0;
}

export function getHabitsWithReminderAtTime(time: string): import('./types').Habit[] {
  return getDb().prepare('SELECT * FROM habits WHERE reminder_time = ?').all(time) as import('./types').Habit[];
}

// ---- Pomodoro ----
export function startPomodoro(task: string, durationMinutes: number): number {
  const result = getDb().prepare(
    'INSERT INTO pomodoros (task, duration_minutes) VALUES (?, ?)'
  ).run(task, durationMinutes);
  return result.lastInsertRowid as number;
}

export function getActivePomodoro(): import('./types').Pomodoro | null {
  return (getDb().prepare('SELECT * FROM pomodoros WHERE completed = 0 ORDER BY id DESC LIMIT 1').get() as import('./types').Pomodoro) || null;
}

export function completePomodoro(id: number): void {
  getDb().prepare('UPDATE pomodoros SET completed = 1 WHERE id = ?').run(id);
}

export function getDuePomodoros(): import('./types').Pomodoro[] {
  return getDb().prepare(`
    SELECT * FROM pomodoros 
    WHERE completed = 0 
    AND datetime(started_at, '+' || duration_minutes || ' minutes') <= datetime('now')
  `).all() as import('./types').Pomodoro[];
}

// ---- Notes ----
export function addNote(content: string, tags = ''): number {
  const result = getDb().prepare('INSERT INTO notes (content, tags) VALUES (?, ?)').run(content, tags);
  return result.lastInsertRowid as number;
}

export function getNotes(limit = 10): import('./types').Note[] {
  return getDb().prepare('SELECT * FROM notes ORDER BY created_at DESC LIMIT ?').all(limit) as import('./types').Note[];
}

export function deleteNote(id: number): boolean {
  const result = getDb().prepare('DELETE FROM notes WHERE id = ?').run(id);
  return result.changes > 0;
}

// ---- Expenses ----
export function addExpense(amount: number, category: string, description: string): number {
  const result = getDb().prepare(
    'INSERT INTO expenses (amount, category, description) VALUES (?, ?, ?)'
  ).run(amount, category, description);
  return result.lastInsertRowid as number;
}

export function getTodayExpenses(): import('./types').Expense[] {
  return getDb().prepare(
    "SELECT * FROM expenses WHERE date(created_at) = date('now') ORDER BY created_at DESC"
  ).all() as import('./types').Expense[];
}

export function getMonthlyExpenses(): import('./types').Expense[] {
  return getDb().prepare(
    "SELECT * FROM expenses WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now') ORDER BY created_at DESC"
  ).all() as import('./types').Expense[];
}

// ---- Journal ----
export function addJournalEntry(content: string, mood?: string): number {
  const result = getDb().prepare(
    'INSERT INTO journal (content, mood) VALUES (?, ?)'
  ).run(content, mood ?? null);
  return result.lastInsertRowid as number;
}

export function getJournalEntries(limit = 5): import('./types').JournalEntry[] {
  return getDb().prepare('SELECT * FROM journal ORDER BY created_at DESC LIMIT ?').all(limit) as import('./types').JournalEntry[];
}

// ---- Todo ----
export function addTodo(task: string): number {
  const result = getDb().prepare('INSERT INTO todo_log (task) VALUES (?)').run(task);
  return result.lastInsertRowid as number;
}

export function getTodos(): import('./types').TodoLog[] {
  return getDb().prepare('SELECT * FROM todo_log WHERE done = 0 ORDER BY id ASC').all() as import('./types').TodoLog[];
}

export function getTodoById(id: number): import('./types').TodoLog | null {
  return (getDb().prepare('SELECT * FROM todo_log WHERE id = ?').get(id) as import('./types').TodoLog) || null;
}

export function markTodoDone(id: number): import('./types').TodoLog | null {
  const todo = getTodoById(id);
  if (!todo) return null;
  getDb().prepare('UPDATE todo_log SET done = 1 WHERE id = ?').run(id);
  return todo;
}

export function deleteTodo(id: number): import('./types').TodoLog | null {
  const todo = getTodoById(id);
  if (!todo) return null;
  getDb().prepare('DELETE FROM todo_log WHERE id = ?').run(id);
  return todo;
}
