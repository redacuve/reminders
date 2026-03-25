import cron from 'node-cron';
import * as db from './db';
import { getLocale } from './i18n';
import { toISOString } from './time-parser';

type SendFn = (msg: string) => Promise<void>;

function getLang(): string {
  return db.getSetting('language') || 'en';
}

function t() {
  return getLocale(getLang());
}

export function startScheduler(send: SendFn): void {
  // Check reminders every minute
  cron.schedule('* * * * *', async () => {
    await checkReminders(send);
    await checkRecurring(send);
    await checkPomodoros(send);
  });

  // Check daily routines every minute
  cron.schedule('* * * * *', async () => {
    await checkRoutines(send);
  });

  // Weekly summary every Monday at 8:00 AM
  cron.schedule('0 8 * * 1', async () => {
    await sendWeeklySummary(send);
  });

  // Habit reminders every minute
  cron.schedule('* * * * *', async () => {
    await checkHabitReminders(send);
  });
}

async function checkReminders(send: SendFn): Promise<void> {
  const due = db.getDueReminders();
  const loc = t();
  for (const r of due) {
    db.markReminderDone(r.id);
    await send(loc.reminderFired(r.message));
  }
}

async function checkRecurring(send: SendFn): Promise<void> {
  const due = db.getDueRecurringReminders();
  const loc = t();
  for (const r of due) {
    await send(loc.recurringFired(r.message));
    let nextRun: string;
    if (r.type === 'interval' && r.interval_minutes) {
      nextRun = toISOString(new Date(Date.now() + r.interval_minutes * 60 * 1000));
    } else if (r.type === 'weekly' && r.day_of_week !== undefined && r.time) {
      nextRun = nextWeekDay(r.day_of_week, r.time);
    } else if (r.type === 'monthly' && r.day_of_month !== undefined && r.time) {
      nextRun = nextMonthDay(r.day_of_month, r.time);
    } else {
      nextRun = toISOString(new Date(Date.now() + 60 * 1000));
    }
    db.updateRecurringNextRun(r.id, nextRun);
  }
}

async function checkPomodoros(send: SendFn): Promise<void> {
  const due = db.getDuePomodoros();
  const loc = t();
  for (const p of due) {
    db.completePomodoro(p.id);
    await send(loc.pomodoroDone(p.task));
  }
}

async function checkRoutines(send: SendFn): Promise<void> {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const routines = db.getRoutines();
  const loc = t();
  for (const r of routines) {
    if (r.enabled && r.time === currentTime) {
      const doneTodayAlready = db.isRoutineDoneToday(r.id);
      if (!doneTodayAlready) {
        await send(loc.routineReminder(r.name));
      }
    }
  }
}

async function checkHabitReminders(send: SendFn): Promise<void> {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const habits = db.getHabits();
  const loc = t();
  for (const h of habits) {
    if (h.reminder_time === currentTime) {
      await send(loc.habitReminder(h.name));
    }
  }
}

async function sendWeeklySummary(send: SendFn): Promise<void> {
  const loc = t();
  const doneTasks = db.getRoutinesDoneThisWeek();
  const habits = db.getHabits();
  
  const lines = [loc.weeklySummary, loc.routinesDoneThisWeek(doneTasks)];
  if (habits.length) {
    lines.push(loc.habitStreaks);
    for (const h of habits) {
      lines.push(`  • ${h.name}: 🔥${h.streak}`);
    }
  }
  await send(lines.join('\n'));
}

function nextWeekDay(dayOfWeek: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  const d = new Date(now);
  d.setHours(h, m, 0, 0);
  const diff = (dayOfWeek - now.getDay() + 7) % 7 || 7;
  d.setDate(now.getDate() + diff);
  return toISOString(d);
}

function nextMonthDay(dayOfMonth: number, time: string): string {
  const [h, m] = time.split(':').map(Number);
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), dayOfMonth, h, m, 0);
  if (d <= now) d.setMonth(d.getMonth() + 1);
  return toISOString(d);
}
