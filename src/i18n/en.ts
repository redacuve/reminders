export const en = {
  // General
  help: `📋 *Available Commands:*

*Routines:*
• \`routine add <HH:MM> <name>\` - Add daily routine
• \`routine list\` - List all routines
• \`routine done <id>\` - Mark routine done
• \`routine delete <id>\` - Delete routine
• \`routine toggle <id>\` - Enable/disable routine

*Reminders:*
• \`remind me <time> <message>\` - Set one-off reminder
• \`reminders\` - List pending reminders
• \`reminder done <id>\` - Mark reminder done
• \`reminder delete <id>\` - Delete reminder

*Recurring Reminders:*
• \`every <N> minutes <message>\` - Interval reminder
• \`every week <day> <HH:MM> <message>\` - Weekly reminder
• \`every month <day> <HH:MM> <message>\` - Monthly reminder
• \`recurring list\` - List recurring reminders
• \`recurring delete <id>\` - Delete recurring reminder

*Habits:*
• \`habit add <name> [daily|weekly] [HH:MM]\` - Add habit
• \`habit list\` - List habits with streaks
• \`habit done <id>\` - Log habit completion
• \`habit delete <id>\` - Delete habit

*Pomodoro:*
• \`pomodoro <minutes> <task>\` - Start pomodoro timer
• \`pomodoro status\` - Check active pomodoro

*Notes:*
• \`note <text>\` - Save a quick note
• \`notes\` - List recent notes
• \`note delete <id>\` - Delete note

*Expenses:*
• \`expense <amount> <category> <description>\` - Log expense
• \`expenses\` - Show today's expenses
• \`expenses summary\` - Monthly summary

*Journal:*
• \`journal <text>\` - Write journal entry
• \`journal list\` - List recent entries

*Todo:*
• \`todo add <task>\` - Add todo item
• \`todo list\` - List todos
• \`todo done <id>\` - Mark todo done
• \`todo delete <id>\` - Delete todo

*Settings:*
• \`lang <en|es|pt>\` - Change language
• \`help\` - Show this help`,

  unknownCommand: '❓ Unknown command. Type *help* to see available commands.',
  routineAdded: (name: string, time: string) => `✅ Routine "*${name}*" added for ${time}.`,
  routineList: '📋 *Daily Routines:*',
  routineEmpty: '📭 No routines yet. Add one with `routine add HH:MM name`.',
  routineDone: (name: string) => `✅ Routine "*${name}*" marked as done!`,
  routineDeleted: (name: string) => `🗑️ Routine "*${name}*" deleted.`,
  routineToggled: (name: string, state: string) => `🔄 Routine "*${name}*" is now ${state}.`,
  routineEnabled: 'enabled',
  routineDisabled: 'disabled',
  routineNotFound: '❌ Routine not found.',

  reminderAdded: (msg: string, time: string) => `⏰ Reminder set: "*${msg}*" at ${time}.`,
  reminderList: '⏰ *Pending Reminders:*',
  reminderEmpty: '📭 No pending reminders.',
  reminderDone: (msg: string) => `✅ Reminder "*${msg}*" marked as done!`,
  reminderDeleted: (msg: string) => `🗑️ Reminder "*${msg}*" deleted.`,
  reminderNotFound: '❌ Reminder not found.',
  reminderFired: (msg: string) => `⏰ *Reminder:* ${msg}`,

  recurringAdded: (msg: string) => `🔁 Recurring reminder added: "${msg}".`,
  recurringList: '🔁 *Recurring Reminders:*',
  recurringEmpty: '📭 No recurring reminders.',
  recurringDeleted: (id: number) => `🗑️ Recurring reminder #${id} deleted.`,
  recurringNotFound: '❌ Recurring reminder not found.',
  recurringFired: (msg: string) => `🔁 *Recurring:* ${msg}`,

  habitAdded: (name: string) => `💪 Habit "*${name}*" added!`,
  habitList: '💪 *Habits:*',
  habitEmpty: '📭 No habits yet. Add one with `habit add name`.',
  habitDone: (name: string, streak: number) => `✅ Habit "*${name}*" logged! 🔥 Streak: ${streak} days`,
  habitDeleted: (name: string) => `🗑️ Habit "*${name}*" deleted.`,
  habitNotFound: '❌ Habit not found.',
  habitAlreadyDone: '✅ Already logged today!',
  habitReminder: (name: string) => `💪 Don't forget your habit: *${name}*`,

  pomodoroStarted: (task: string, mins: number) => `🍅 Pomodoro started for "${task}" — ${mins} minutes. Focus! 💪`,
  pomodoroStatus: (task: string, remaining: number) => `🍅 Active pomodoro: "${task}" — ${remaining} minutes remaining.`,
  pomodoroNoActive: '🍅 No active pomodoro.',
  pomodoroDone: (task: string) => `🍅 Pomodoro complete! Great work on "${task}"! 🎉`,
  pomodoroAlreadyActive: '🍅 A pomodoro is already active. Finish it first!',

  noteAdded: '📝 Note saved!',
  noteList: '📝 *Recent Notes:*',
  noteEmpty: '📭 No notes yet.',
  noteDeleted: (id: number) => `🗑️ Note #${id} deleted.`,
  noteNotFound: '❌ Note not found.',

  expenseAdded: (amount: number, cat: string) => `💸 Expense logged: $${amount.toFixed(2)} (${cat}).`,
  expenseList: "💸 *Today's Expenses:*",
  expenseEmpty: '📭 No expenses today.',
  expenseSummary: '📊 *Monthly Expense Summary:*',
  expenseSummaryEmpty: '📭 No expenses this month.',
  expenseTotal: (total: number) => `💰 *Total: $${total.toFixed(2)}*`,

  journalAdded: '📔 Journal entry saved!',
  journalList: '📔 *Recent Journal Entries:*',
  journalEmpty: '📭 No journal entries yet.',

  todoAdded: (task: string) => `✅ Todo added: "${task}".`,
  todoList: '📋 *Todo List:*',
  todoEmpty: '📭 No todos yet.',
  todoDone: (task: string) => `✅ Todo "*${task}*" done!`,
  todoDeleted: (task: string) => `🗑️ Todo "*${task}*" deleted.`,
  todoNotFound: '❌ Todo not found.',

  langChanged: (lang: string) => `🌐 Language changed to *${lang}*.`,
  langInvalid: '❌ Invalid language. Use: en, es, pt.',

  weeklySummary: '📊 *Weekly Summary:*',
  routinesDoneThisWeek: (n: number) => `✅ Routines completed: ${n}`,
  habitStreaks: '🔥 Habit streaks:',
  
  invalidTime: '❌ Invalid time format. Use HH:MM, +N (minutes from now), "tomorrow", "morning", "afternoon", "night".',
  invalidArgs: '❌ Invalid arguments.',
  
  routineReminder: (name: string) => `⏰ *Daily Routine:* ${name}`,
  
  routineItem: (id: number, time: string, name: string, enabled: boolean, done: boolean) =>
    `${done ? '✅' : enabled ? '⬜' : '🔕'} *${id}.* ${time} — ${name}`,
  reminderItem: (id: number, time: string, msg: string) =>
    `⏰ *${id}.* ${time} — ${msg}`,
  recurringItem: (id: number, type: string, detail: string, msg: string) =>
    `🔁 *${id}.* [${type}] ${detail} — ${msg}`,
  habitItem: (id: number, name: string, freq: string, streak: number, reminderTime?: string) =>
    `💪 *${id}.* ${name} (${freq}) 🔥${streak}${reminderTime ? ` ⏰${reminderTime}` : ''}`,
  noteItem: (id: number, date: string, content: string) =>
    `📝 *${id}.* [${date}] ${content}`,
  expenseItem: (id: number, amount: number, cat: string, desc: string) =>
    `💸 *${id}.* $${amount.toFixed(2)} — ${cat}: ${desc}`,
  journalItem: (id: number, date: string, content: string) =>
    `📔 *${id}.* [${date}] ${content}`,
  todoItem: (id: number, task: string, done: boolean) =>
    `${done ? '✅' : '⬜'} *${id}.* ${task}`,
};

export type Locale = typeof en;
