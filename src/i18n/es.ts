export const es = {
  help: `📋 *Comandos Disponibles:*

*Rutinas:*
• \`rutina agregar <HH:MM> <nombre>\` - Agregar rutina diaria
• \`rutina listar\` - Listar todas las rutinas
• \`rutina hecha <id>\` - Marcar rutina como hecha
• \`rutina eliminar <id>\` - Eliminar rutina
• \`rutina alternar <id>\` - Activar/desactivar rutina

*Recordatorios:*
• \`recuérdame <tiempo> <mensaje>\` - Recordatorio único
• \`recordatorios\` - Listar recordatorios pendientes
• \`recordatorio hecho <id>\` - Marcar como hecho
• \`recordatorio eliminar <id>\` - Eliminar recordatorio

*Recordatorios Recurrentes:*
• \`cada <N> minutos <mensaje>\` - Recordatorio por intervalo
• \`cada semana <día> <HH:MM> <mensaje>\` - Recordatorio semanal
• \`cada mes <día> <HH:MM> <mensaje>\` - Recordatorio mensual
• \`recurrentes listar\` - Listar recurrentes
• \`recurrente eliminar <id>\` - Eliminar recurrente

*Hábitos:*
• \`hábito agregar <nombre> [diario|semanal] [HH:MM]\` - Agregar hábito
• \`hábito listar\` - Listar hábitos con rachas
• \`hábito hecho <id>\` - Registrar hábito
• \`hábito eliminar <id>\` - Eliminar hábito

*Pomodoro:*
• \`pomodoro <minutos> <tarea>\` - Iniciar pomodoro
• \`pomodoro estado\` - Ver pomodoro activo

*Notas:*
• \`nota <texto>\` - Guardar nota rápida
• \`notas\` - Listar notas recientes
• \`nota eliminar <id>\` - Eliminar nota

*Gastos:*
• \`gasto <monto> <categoría> <descripción>\` - Registrar gasto
• \`gastos\` - Ver gastos de hoy
• \`gastos resumen\` - Resumen mensual

*Diario:*
• \`diario <texto>\` - Escribir entrada
• \`diario listar\` - Ver entradas recientes

*Tareas:*
• \`tarea agregar <tarea>\` - Agregar tarea
• \`tarea listar\` - Listar tareas
• \`tarea hecha <id>\` - Marcar tarea hecha
• \`tarea eliminar <id>\` - Eliminar tarea

*Configuración:*
• \`idioma <en|es|pt>\` - Cambiar idioma
• \`ayuda\` - Ver esta ayuda`,

  unknownCommand: '❓ Comando desconocido. Escribe *ayuda* para ver los comandos disponibles.',
  routineAdded: (name: string, time: string) => `✅ Rutina "*${name}*" agregada para las ${time}.`,
  routineList: '📋 *Rutinas Diarias:*',
  routineEmpty: '📭 No hay rutinas. Agrega una con `rutina agregar HH:MM nombre`.',
  routineDone: (name: string) => `✅ Rutina "*${name}*" marcada como hecha!`,
  routineDeleted: (name: string) => `🗑️ Rutina "*${name}*" eliminada.`,
  routineToggled: (name: string, state: string) => `🔄 Rutina "*${name}*" ahora está ${state}.`,
  routineEnabled: 'activada',
  routineDisabled: 'desactivada',
  routineNotFound: '❌ Rutina no encontrada.',

  reminderAdded: (msg: string, time: string) => `⏰ Recordatorio: "*${msg}*" a las ${time}.`,
  reminderList: '⏰ *Recordatorios Pendientes:*',
  reminderEmpty: '📭 No hay recordatorios pendientes.',
  reminderDone: (msg: string) => `✅ Recordatorio "*${msg}*" marcado como hecho!`,
  reminderDeleted: (msg: string) => `🗑️ Recordatorio "*${msg}*" eliminado.`,
  reminderNotFound: '❌ Recordatorio no encontrado.',
  reminderFired: (msg: string) => `⏰ *Recordatorio:* ${msg}`,

  recurringAdded: (msg: string) => `🔁 Recordatorio recurrente agregado: "${msg}".`,
  recurringList: '🔁 *Recordatorios Recurrentes:*',
  recurringEmpty: '📭 No hay recordatorios recurrentes.',
  recurringDeleted: (id: number) => `🗑️ Recordatorio recurrente #${id} eliminado.`,
  recurringNotFound: '❌ Recordatorio recurrente no encontrado.',
  recurringFired: (msg: string) => `🔁 *Recurrente:* ${msg}`,

  habitAdded: (name: string) => `💪 Hábito "*${name}*" agregado!`,
  habitList: '💪 *Hábitos:*',
  habitEmpty: '📭 No hay hábitos. Agrega uno con `hábito agregar nombre`.',
  habitDone: (name: string, streak: number) => `✅ Hábito "*${name}*" registrado! 🔥 Racha: ${streak} días`,
  habitDeleted: (name: string) => `🗑️ Hábito "*${name}*" eliminado.`,
  habitNotFound: '❌ Hábito no encontrado.',
  habitAlreadyDone: '✅ ¡Ya registrado hoy!',
  habitReminder: (name: string) => `💪 No olvides tu hábito: *${name}*`,

  pomodoroStarted: (task: string, mins: number) => `🍅 Pomodoro iniciado para "${task}" — ${mins} minutos. ¡Enfócate! 💪`,
  pomodoroStatus: (task: string, remaining: number) => `🍅 Pomodoro activo: "${task}" — ${remaining} minutos restantes.`,
  pomodoroNoActive: '🍅 No hay pomodoro activo.',
  pomodoroDone: (task: string) => `🍅 ¡Pomodoro completado! ¡Buen trabajo en "${task}"! 🎉`,
  pomodoroAlreadyActive: '🍅 Ya hay un pomodoro activo. ¡Termínalo primero!',

  noteAdded: '📝 ¡Nota guardada!',
  noteList: '📝 *Notas Recientes:*',
  noteEmpty: '📭 No hay notas.',
  noteDeleted: (id: number) => `🗑️ Nota #${id} eliminada.`,
  noteNotFound: '❌ Nota no encontrada.',

  expenseAdded: (amount: number, cat: string) => `💸 Gasto registrado: $${amount.toFixed(2)} (${cat}).`,
  expenseList: '💸 *Gastos de Hoy:*',
  expenseEmpty: '📭 No hay gastos hoy.',
  expenseSummary: '📊 *Resumen Mensual de Gastos:*',
  expenseSummaryEmpty: '📭 No hay gastos este mes.',
  expenseTotal: (total: number) => `💰 *Total: $${total.toFixed(2)}*`,

  journalAdded: '📔 ¡Entrada de diario guardada!',
  journalList: '📔 *Entradas Recientes del Diario:*',
  journalEmpty: '📭 No hay entradas en el diario.',

  todoAdded: (task: string) => `✅ Tarea agregada: "${task}".`,
  todoList: '📋 *Lista de Tareas:*',
  todoEmpty: '📭 No hay tareas.',
  todoDone: (task: string) => `✅ Tarea "*${task}*" completada!`,
  todoDeleted: (task: string) => `🗑️ Tarea "*${task}*" eliminada.`,
  todoNotFound: '❌ Tarea no encontrada.',

  langChanged: (lang: string) => `🌐 Idioma cambiado a *${lang}*.`,
  langInvalid: '❌ Idioma inválido. Usa: en, es, pt.',

  weeklySummary: '📊 *Resumen Semanal:*',
  routinesDoneThisWeek: (n: number) => `✅ Rutinas completadas: ${n}`,
  habitStreaks: '🔥 Rachas de hábitos:',

  invalidTime: '❌ Formato de tiempo inválido. Usa HH:MM, +N (minutos desde ahora), "mañana" (tomorrow), "por la mañana" (morning), "tarde" (afternoon), "noche" (night).',
  invalidArgs: '❌ Argumentos inválidos.',

  routineReminder: (name: string) => `⏰ *Rutina Diaria:* ${name}`,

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
