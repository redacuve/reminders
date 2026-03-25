export const pt = {
  help: `📋 *Comandos Disponíveis:*

*Rotinas:*
• \`rotina adicionar <HH:MM> <nome>\` - Adicionar rotina diária
• \`rotina listar\` - Listar todas as rotinas
• \`rotina feita <id>\` - Marcar rotina como feita
• \`rotina excluir <id>\` - Excluir rotina
• \`rotina alternar <id>\` - Ativar/desativar rotina

*Lembretes:*
• \`lembre-me <tempo> <mensagem>\` - Lembrete único
• \`lembretes\` - Listar lembretes pendentes
• \`lembrete feito <id>\` - Marcar como feito
• \`lembrete excluir <id>\` - Excluir lembrete

*Lembretes Recorrentes:*
• \`a cada <N> minutos <mensagem>\` - Lembrete por intervalo
• \`toda semana <dia> <HH:MM> <mensagem>\` - Lembrete semanal
• \`todo mês <dia> <HH:MM> <mensagem>\` - Lembrete mensal
• \`recorrentes listar\` - Listar recorrentes
• \`recorrente excluir <id>\` - Excluir recorrente

*Hábitos:*
• \`hábito adicionar <nome> [diário|semanal] [HH:MM]\` - Adicionar hábito
• \`hábito listar\` - Listar hábitos com sequências
• \`hábito feito <id>\` - Registrar hábito
• \`hábito excluir <id>\` - Excluir hábito

*Pomodoro:*
• \`pomodoro <minutos> <tarefa>\` - Iniciar pomodoro
• \`pomodoro status\` - Ver pomodoro ativo

*Notas:*
• \`nota <texto>\` - Salvar nota rápida
• \`notas\` - Listar notas recentes
• \`nota excluir <id>\` - Excluir nota

*Despesas:*
• \`despesa <valor> <categoria> <descrição>\` - Registrar despesa
• \`despesas\` - Ver despesas de hoje
• \`despesas resumo\` - Resumo mensal

*Diário:*
• \`diário <texto>\` - Escrever entrada
• \`diário listar\` - Ver entradas recentes

*Tarefas:*
• \`tarefa adicionar <tarefa>\` - Adicionar tarefa
• \`tarefa listar\` - Listar tarefas
• \`tarefa feita <id>\` - Marcar tarefa feita
• \`tarefa excluir <id>\` - Excluir tarefa

*Configurações:*
• \`idioma <en|es|pt>\` - Mudar idioma
• \`ajuda\` - Ver esta ajuda`,

  unknownCommand: '❓ Comando desconhecido. Digite *ajuda* para ver os comandos disponíveis.',
  routineAdded: (name: string, time: string) => `✅ Rotina "*${name}*" adicionada para ${time}.`,
  routineList: '📋 *Rotinas Diárias:*',
  routineEmpty: '📭 Nenhuma rotina. Adicione uma com `rotina adicionar HH:MM nome`.',
  routineDone: (name: string) => `✅ Rotina "*${name}*" marcada como feita!`,
  routineDeleted: (name: string) => `🗑️ Rotina "*${name}*" excluída.`,
  routineToggled: (name: string, state: string) => `🔄 Rotina "*${name}*" agora está ${state}.`,
  routineEnabled: 'ativada',
  routineDisabled: 'desativada',
  routineNotFound: '❌ Rotina não encontrada.',

  reminderAdded: (msg: string, time: string) => `⏰ Lembrete: "*${msg}*" às ${time}.`,
  reminderList: '⏰ *Lembretes Pendentes:*',
  reminderEmpty: '📭 Nenhum lembrete pendente.',
  reminderDone: (msg: string) => `✅ Lembrete "*${msg}*" marcado como feito!`,
  reminderDeleted: (msg: string) => `🗑️ Lembrete "*${msg}*" excluído.`,
  reminderNotFound: '❌ Lembrete não encontrado.',
  reminderFired: (msg: string) => `⏰ *Lembrete:* ${msg}`,

  recurringAdded: (msg: string) => `🔁 Lembrete recorrente adicionado: "${msg}".`,
  recurringList: '🔁 *Lembretes Recorrentes:*',
  recurringEmpty: '📭 Nenhum lembrete recorrente.',
  recurringDeleted: (id: number) => `🗑️ Lembrete recorrente #${id} excluído.`,
  recurringNotFound: '❌ Lembrete recorrente não encontrado.',
  recurringFired: (msg: string) => `🔁 *Recorrente:* ${msg}`,

  habitAdded: (name: string) => `💪 Hábito "*${name}*" adicionado!`,
  habitList: '💪 *Hábitos:*',
  habitEmpty: '📭 Nenhum hábito. Adicione um com `hábito adicionar nome`.',
  habitDone: (name: string, streak: number) => `✅ Hábito "*${name}*" registrado! 🔥 Sequência: ${streak} dias`,
  habitDeleted: (name: string) => `🗑️ Hábito "*${name}*" excluído.`,
  habitNotFound: '❌ Hábito não encontrado.',
  habitAlreadyDone: '✅ Já registrado hoje!',
  habitReminder: (name: string) => `💪 Não esqueça seu hábito: *${name}*`,

  pomodoroStarted: (task: string, mins: number) => `🍅 Pomodoro iniciado para "${task}" — ${mins} minutos. Foco! 💪`,
  pomodoroStatus: (task: string, remaining: number) => `🍅 Pomodoro ativo: "${task}" — ${remaining} minutos restantes.`,
  pomodoroNoActive: '🍅 Nenhum pomodoro ativo.',
  pomodoroDone: (task: string) => `🍅 Pomodoro concluído! Ótimo trabalho em "${task}"! 🎉`,
  pomodoroAlreadyActive: '🍅 Já há um pomodoro ativo. Termine-o primeiro!',

  noteAdded: '📝 Nota salva!',
  noteList: '📝 *Notas Recentes:*',
  noteEmpty: '📭 Nenhuma nota.',
  noteDeleted: (id: number) => `🗑️ Nota #${id} excluída.`,
  noteNotFound: '❌ Nota não encontrada.',

  expenseAdded: (amount: number, cat: string) => `💸 Despesa registrada: R$${amount.toFixed(2)} (${cat}).`,
  expenseList: '💸 *Despesas de Hoje:*',
  expenseEmpty: '📭 Nenhuma despesa hoje.',
  expenseSummary: '📊 *Resumo Mensal de Despesas:*',
  expenseSummaryEmpty: '📭 Nenhuma despesa este mês.',
  expenseTotal: (total: number) => `💰 *Total: R$${total.toFixed(2)}*`,

  journalAdded: '📔 Entrada do diário salva!',
  journalList: '📔 *Entradas Recentes do Diário:*',
  journalEmpty: '📭 Nenhuma entrada no diário.',

  todoAdded: (task: string) => `✅ Tarefa adicionada: "${task}".`,
  todoList: '📋 *Lista de Tarefas:*',
  todoEmpty: '📭 Nenhuma tarefa.',
  todoDone: (task: string) => `✅ Tarefa "*${task}*" concluída!`,
  todoDeleted: (task: string) => `🗑️ Tarefa "*${task}*" excluída.`,
  todoNotFound: '❌ Tarefa não encontrada.',

  langChanged: (lang: string) => `🌐 Idioma alterado para *${lang}*.`,
  langInvalid: '❌ Idioma inválido. Use: en, es, pt.',

  weeklySummary: '📊 *Resumo Semanal:*',
  routinesDoneThisWeek: (n: number) => `✅ Rotinas concluídas: ${n}`,
  habitStreaks: '🔥 Sequências de hábitos:',

  invalidTime: '❌ Formato de tempo inválido. Use HH:MM, +N (minutos a partir de agora), "amanhã", "manhã", "tarde", "noite".',
  invalidArgs: '❌ Argumentos inválidos.',

  routineReminder: (name: string) => `⏰ *Rotina Diária:* ${name}`,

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
    `💸 *${id}.* R$${amount.toFixed(2)} — ${cat}: ${desc}`,
  journalItem: (id: number, date: string, content: string) =>
    `📔 *${id}.* [${date}] ${content}`,
  todoItem: (id: number, task: string, done: boolean) =>
    `${done ? '✅' : '⬜'} *${id}.* ${task}`,
};
