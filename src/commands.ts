import * as db from './db';
import { getLocale } from './i18n';
import { parseTime, formatDateTime, toISOString } from './time-parser';

type SendFn = (msg: string) => Promise<void>;

function getLang(): string {
  return db.getSetting('language') || 'en';
}

function t() {
  return getLocale(getLang());
}

export async function handleCommand(text: string, send: SendFn): Promise<void> {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const loc = t();

  // help
  if (lower === 'help' || lower === 'ayuda' || lower === 'ajuda') {
    await send(loc.help);
    return;
  }

  // lang
  if (lower.startsWith('lang ')) {
    const lang = lower.slice(5).trim();
    if (!['en', 'es', 'pt'].includes(lang)) {
      await send(loc.langInvalid);
      return;
    }
    db.setSetting('language', lang);
    await send(getLocale(lang).langChanged(lang));
    return;
  }

  // routine add HH:MM name
  if (lower.startsWith('routine add ')) {
    const parts = trimmed.slice(12).trim().split(/\s+/);
    if (parts.length < 2) { await send(loc.invalidArgs); return; }
    const time = parts[0];
    if (!/^\d{1,2}:\d{2}$/.test(time)) { await send(loc.invalidArgs); return; }
    const name = parts.slice(1).join(' ');
    db.addRoutine(name, time);
    await send(loc.routineAdded(name, time));
    return;
  }

  // routine list
  if (lower === 'routine list' || lower === 'routines') {
    const routines = db.getRoutines();
    if (!routines.length) { await send(loc.routineEmpty); return; }
    const lines = [loc.routineList];
    for (const r of routines) {
      const done = db.isRoutineDoneToday(r.id);
      lines.push(loc.routineItem(r.id, r.time, r.name, !!r.enabled, done));
    }
    await send(lines.join('\n'));
    return;
  }

  // routine done <id>
  if (lower.startsWith('routine done ')) {
    const id = parseInt(lower.slice(13), 10);
    const routine = db.getRoutineById(id);
    if (!routine) { await send(loc.routineNotFound); return; }
    db.logRoutineDone(id);
    await send(loc.routineDone(routine.name));
    return;
  }

  // routine delete <id>
  if (lower.startsWith('routine delete ')) {
    const id = parseInt(lower.slice(15), 10);
    const routine = db.getRoutineById(id);
    if (!routine || !db.deleteRoutine(id)) { await send(loc.routineNotFound); return; }
    await send(loc.routineDeleted(routine.name));
    return;
  }

  // routine toggle <id>
  if (lower.startsWith('routine toggle ')) {
    const id = parseInt(lower.slice(15), 10);
    const updated = db.toggleRoutine(id);
    if (!updated) { await send(loc.routineNotFound); return; }
    const state = updated.enabled ? loc.routineEnabled : loc.routineDisabled;
    await send(loc.routineToggled(updated.name, state));
    return;
  }

  // remind me <time> <message>
  if (lower.startsWith('remind me ')) {
    const rest = trimmed.slice(10).trim();
    const spaceIdx = rest.indexOf(' ');
    if (spaceIdx === -1) { await send(loc.invalidArgs); return; }
    const timeStr = rest.slice(0, spaceIdx);
    const message = rest.slice(spaceIdx + 1);
    const date = parseTime(timeStr);
    if (!date) { await send(loc.invalidTime); return; }
    db.addReminder(message, toISOString(date));
    await send(loc.reminderAdded(message, formatDateTime(date)));
    return;
  }

  // reminders (list)
  if (lower === 'reminders') {
    const reminders = db.getPendingReminders();
    if (!reminders.length) { await send(loc.reminderEmpty); return; }
    const lines = [loc.reminderList];
    for (const r of reminders) {
      const d = new Date(r.remind_at.replace(' ', 'T'));
      lines.push(loc.reminderItem(r.id, formatDateTime(d), r.message));
    }
    await send(lines.join('\n'));
    return;
  }

  // reminder done <id>
  if (lower.startsWith('reminder done ')) {
    const id = parseInt(lower.slice(14), 10);
    const r = db.markReminderDone(id);
    if (!r) { await send(loc.reminderNotFound); return; }
    await send(loc.reminderDone(r.message));
    return;
  }

  // reminder delete <id>
  if (lower.startsWith('reminder delete ')) {
    const id = parseInt(lower.slice(16), 10);
    const r = db.deleteReminder(id);
    if (!r) { await send(loc.reminderNotFound); return; }
    await send(loc.reminderDeleted(r.message));
    return;
  }

  // every <N> minutes <message>
  const everyMinMatch = lower.match(/^every (\d+) minutes? (.+)$/);
  if (everyMinMatch) {
    const mins = parseInt(everyMinMatch[1], 10);
    const msgPart = trimmed.replace(/^every \d+ minutes? /i, '');
    const nextRun = toISOString(new Date(Date.now() + mins * 60 * 1000));
    db.addRecurringReminder(msgPart, 'interval', { intervalMinutes: mins, nextRun });
    await send(loc.recurringAdded(msgPart));
    return;
  }

  // every week <day> <HH:MM> <message>
  const everyWeekMatch = trimmed.match(/^every week (\w+) (\d{1,2}:\d{2}) (.+)$/i);
  if (everyWeekMatch) {
    const dayStr = everyWeekMatch[1].toLowerCase();
    const days: Record<string, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6, sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
    const dayOfWeek = days[dayStr];
    if (dayOfWeek === undefined) { await send(loc.invalidArgs); return; }
    const time = everyWeekMatch[2];
    const message = everyWeekMatch[3];
    const nextRun = nextWeekDay(dayOfWeek, time);
    db.addRecurringReminder(message, 'weekly', { dayOfWeek, time, nextRun });
    await send(loc.recurringAdded(message));
    return;
  }

  // every month <day> <HH:MM> <message>
  const everyMonthMatch = trimmed.match(/^every month (\d{1,2}) (\d{1,2}:\d{2}) (.+)$/i);
  if (everyMonthMatch) {
    const dayOfMonth = parseInt(everyMonthMatch[1], 10);
    const time = everyMonthMatch[2];
    const message = everyMonthMatch[3];
    const nextRun = nextMonthDay(dayOfMonth, time);
    db.addRecurringReminder(message, 'monthly', { dayOfMonth, time, nextRun });
    await send(loc.recurringAdded(message));
    return;
  }

  // recurring list
  if (lower === 'recurring list') {
    const list = db.getRecurringReminders();
    if (!list.length) { await send(loc.recurringEmpty); return; }
    const lines = [loc.recurringList];
    for (const r of list) {
      const detail = r.type === 'interval'
        ? `every ${r.interval_minutes}min`
        : r.type === 'weekly'
        ? `weekly ${r.day_of_week} ${r.time}`
        : `monthly day ${r.day_of_month} ${r.time}`;
      lines.push(loc.recurringItem(r.id, r.type, detail, r.message));
    }
    await send(lines.join('\n'));
    return;
  }

  // recurring delete <id>
  if (lower.startsWith('recurring delete ')) {
    const id = parseInt(lower.slice(17), 10);
    if (!db.deleteRecurringReminder(id)) { await send(loc.recurringNotFound); return; }
    await send(loc.recurringDeleted(id));
    return;
  }

  // habit add <name> [daily|weekly] [HH:MM]
  if (lower.startsWith('habit add ')) {
    const parts = trimmed.slice(10).trim().split(/\s+/);
    let frequency: 'daily' | 'weekly' = 'daily';
    let reminderTime: string | undefined;
    
    if (parts.length === 0) { await send(loc.invalidArgs); return; }
    
    // Find if last parts contain frequency/time
    const nameParts = [...parts];
    if (nameParts[nameParts.length - 1]?.match(/^\d{1,2}:\d{2}$/)) {
      reminderTime = nameParts.pop();
    }
    if (nameParts[nameParts.length - 1]?.toLowerCase() === 'weekly') {
      frequency = 'weekly';
      nameParts.pop();
    } else if (nameParts[nameParts.length - 1]?.toLowerCase() === 'daily') {
      nameParts.pop();
    }
    const name = nameParts.join(' ');
    if (!name) { await send(loc.invalidArgs); return; }
    
    db.addHabit(name, frequency, reminderTime);
    await send(loc.habitAdded(name));
    return;
  }

  // habit list
  if (lower === 'habit list' || lower === 'habits') {
    const habits = db.getHabits();
    if (!habits.length) { await send(loc.habitEmpty); return; }
    const lines = [loc.habitList];
    for (const h of habits) {
      lines.push(loc.habitItem(h.id, h.name, h.frequency, h.streak, h.reminder_time ?? undefined));
    }
    await send(lines.join('\n'));
    return;
  }

  // habit done <id>
  if (lower.startsWith('habit done ')) {
    const id = parseInt(lower.slice(11), 10);
    const habit = db.getHabitById(id);
    if (!habit) { await send(loc.habitNotFound); return; }
    const updated = db.logHabitDone(id);
    if (!updated) { await send(loc.habitAlreadyDone); return; }
    await send(loc.habitDone(updated.name, updated.streak));
    return;
  }

  // habit delete <id>
  if (lower.startsWith('habit delete ')) {
    const id = parseInt(lower.slice(13), 10);
    const habit = db.getHabitById(id);
    if (!habit || !db.deleteHabit(id)) { await send(loc.habitNotFound); return; }
    await send(loc.habitDeleted(habit.name));
    return;
  }

  // pomodoro status
  if (lower === 'pomodoro status') {
    const p = db.getActivePomodoro();
    if (!p) { await send(loc.pomodoroNoActive); return; }
    const endTime = new Date(new Date(p.started_at.replace(' ', 'T')).getTime() + p.duration_minutes * 60 * 1000);
    const remaining = Math.max(0, Math.ceil((endTime.getTime() - Date.now()) / 60000));
    await send(loc.pomodoroStatus(p.task, remaining));
    return;
  }

  // pomodoro <minutes> <task>
  if (lower.startsWith('pomodoro ')) {
    const rest = trimmed.slice(9).trim();
    const spaceIdx = rest.indexOf(' ');
    if (spaceIdx === -1) { await send(loc.invalidArgs); return; }
    const mins = parseInt(rest.slice(0, spaceIdx), 10);
    const task = rest.slice(spaceIdx + 1);
    if (isNaN(mins) || mins <= 0) { await send(loc.invalidArgs); return; }
    const active = db.getActivePomodoro();
    if (active) { await send(loc.pomodoroAlreadyActive); return; }
    db.startPomodoro(task, mins);
    await send(loc.pomodoroStarted(task, mins));
    return;
  }

  // note <text> (must be before "notes")
  if (lower.startsWith('note ') && !lower.startsWith('note delete ')) {
    const content = trimmed.slice(5).trim();
    db.addNote(content);
    await send(loc.noteAdded);
    return;
  }

  // notes (list)
  if (lower === 'notes') {
    const notes = db.getNotes();
    if (!notes.length) { await send(loc.noteEmpty); return; }
    const lines = [loc.noteList];
    for (const n of notes) {
      const date = n.created_at.slice(0, 10);
      lines.push(loc.noteItem(n.id, date, n.content.slice(0, 100)));
    }
    await send(lines.join('\n'));
    return;
  }

  // note delete <id>
  if (lower.startsWith('note delete ')) {
    const id = parseInt(lower.slice(12), 10);
    if (!db.deleteNote(id)) { await send(loc.noteNotFound); return; }
    await send(loc.noteDeleted(id));
    return;
  }

  // expense <amount> <category> <description>
  if (lower.startsWith('expense ') && !lower.startsWith('expenses')) {
    const parts = trimmed.slice(8).trim().split(/\s+/);
    if (parts.length < 2) { await send(loc.invalidArgs); return; }
    const amount = parseFloat(parts[0]);
    if (isNaN(amount)) { await send(loc.invalidArgs); return; }
    const category = parts[1];
    const description = parts.slice(2).join(' ');
    db.addExpense(amount, category, description);
    await send(loc.expenseAdded(amount, category));
    return;
  }

  // expenses summary
  if (lower === 'expenses summary') {
    const expenses = db.getMonthlyExpenses();
    if (!expenses.length) { await send(loc.expenseSummaryEmpty); return; }
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const byCategory: Record<string, number> = {};
    for (const e of expenses) {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
    }
    const lines = [loc.expenseSummary];
    for (const [cat, sum] of Object.entries(byCategory).sort((a, b) => b[1] - a[1])) {
      lines.push(`  • ${cat}: $${sum.toFixed(2)}`);
    }
    lines.push(loc.expenseTotal(total));
    await send(lines.join('\n'));
    return;
  }

  // expenses (today)
  if (lower === 'expenses') {
    const expenses = db.getTodayExpenses();
    if (!expenses.length) { await send(loc.expenseEmpty); return; }
    const total = expenses.reduce((s, e) => s + e.amount, 0);
    const lines = [loc.expenseList];
    for (const e of expenses) {
      lines.push(loc.expenseItem(e.id, e.amount, e.category, e.description));
    }
    lines.push(loc.expenseTotal(total));
    await send(lines.join('\n'));
    return;
  }

  // journal list
  if (lower === 'journal list') {
    const entries = db.getJournalEntries();
    if (!entries.length) { await send(loc.journalEmpty); return; }
    const lines = [loc.journalList];
    for (const j of entries) {
      const date = j.created_at.slice(0, 10);
      lines.push(loc.journalItem(j.id, date, j.content.slice(0, 120)));
    }
    await send(lines.join('\n'));
    return;
  }

  // journal <text>
  if (lower.startsWith('journal ')) {
    const content = trimmed.slice(8).trim();
    if (!content) { await send(loc.invalidArgs); return; }
    db.addJournalEntry(content);
    await send(loc.journalAdded);
    return;
  }

  // todo add <task>
  if (lower.startsWith('todo add ')) {
    const task = trimmed.slice(9).trim();
    db.addTodo(task);
    await send(loc.todoAdded(task));
    return;
  }

  // todo list
  if (lower === 'todo list' || lower === 'todos') {
    const todos = db.getTodos();
    if (!todos.length) { await send(loc.todoEmpty); return; }
    const lines = [loc.todoList];
    for (const todo of todos) {
      lines.push(loc.todoItem(todo.id, todo.task, !!todo.done));
    }
    await send(lines.join('\n'));
    return;
  }

  // todo done <id>
  if (lower.startsWith('todo done ')) {
    const id = parseInt(lower.slice(10), 10);
    const todo = db.markTodoDone(id);
    if (!todo) { await send(loc.todoNotFound); return; }
    await send(loc.todoDone(todo.task));
    return;
  }

  // todo delete <id>
  if (lower.startsWith('todo delete ')) {
    const id = parseInt(lower.slice(12), 10);
    const todo = db.deleteTodo(id);
    if (!todo) { await send(loc.todoNotFound); return; }
    await send(loc.todoDeleted(todo.task));
    return;
  }

  await send(loc.unknownCommand);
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
