import type { Task, Topic, FinanceEntry, Category, Idea, Habit, ImportantDate, Workout } from '../store/types';

export interface ExportOptions {
  tasks: boolean;
  ideas: boolean;
  finances: boolean;
  habits: boolean;
  dates: boolean;
  workouts: boolean;
}

export const exportMarkdown = (
  options: ExportOptions,
  tasks: Task[],
  topics: Topic[],
  ideas: Idea[],
  finances: FinanceEntry[],
  categories: Category[],
  habits: Habit[],
  dates: ImportantDate[],
  workouts: Workout[]
) => {
  let md = `# LifeHub — Экспорт данных\n\nДата экспорта: ${new Date().toLocaleDateString('ru-RU')}\n\n`;

  if (options.tasks) {
    md += '## Задачи\n\n';
    topics.forEach(topic => {
      const topicTasks = tasks.filter(t => t.topicId === topic.id);
      if (topicTasks.length === 0) return;
      md += `### ${topic.name}\n\n`;
      topicTasks.forEach(t => {
        const check = t.done ? '[x]' : '[ ]';
        const priority = t.priority === 'high' ? ' 🔴' : t.priority === 'medium' ? ' 🟡' : '';
        md += `- ${check} ${t.title}${priority}\n`;
        if (t.dueDate) md += `  - Дата: ${t.dueDate}\n`;
        if (t.notes) md += `  - Описание: ${t.notes}\n`;
        t.subtasks.forEach(st => {
          md += `  - ${st.done ? '[x]' : '[ ]'} ${st.title}\n`;
        });
      });
      md += '\n';
    });
  }

  if (options.ideas) {
    md += '## Идеи\n\n';
    ideas.forEach(i => {
      md += `### ${i.title}\n`;
      md += `- Статус: ${i.status === 'success' ? '✅ Получилось' : i.status === 'fail' ? '❌ Не получилось' : '⏳ В процессе'}\n`;
      md += `- Описание: ${i.description || '—'}\n`;
      if (i.comments?.length) {
        md += '- Комментарии:\n';
        i.comments.forEach(c => { md += `  - ${c.date}: ${c.text}\n`; });
      }
      md += '\n';
    });
  }

  if (options.finances) {
    md += '## Финансы\n\n';
    finances.forEach(f => {
      const cat = categories.find(c => c.id === f.categoryId);
      const sign = f.type === 'income' ? '+' : '-';
      md += `- ${f.date} | ${sign}${f.amount} ₽ | ${cat?.icon || ''} ${f.source}${cat ? ` (${cat.name})` : ''}\n`;
    });
    md += '\n';
  }

  if (options.habits) {
    md += '## Привычки\n\n';
    habits.forEach(h => {
      const totalLogs = Object.values(h.logs).reduce((s, v) => s + v, 0);
      md += `- ${h.name} — ${totalLogs} отметок\n`;
    });
    md += '\n';
  }

  if (options.dates) {
    md += '## Напоминания\n\n';
    dates.forEach(d => {
      md += `- ${d.date} — ${d.title}${d.note ? ` (${d.note})` : ''}${d.phone ? ` 📞 ${d.phone}` : ''}\n`;
    });
    md += '\n';
  }

  if (options.workouts) {
    md += '## Тренировки\n\n';
    workouts.forEach(w => {
      md += `### ${w.date} — ${w.plan} (${w.slot === 'morning' ? 'Утро' : w.slot === 'day' ? 'День' : 'Вечер'})\n`;
      (w.exercises || []).forEach(ex => {
        md += `- ${ex.name}: ${ex.sets}x${ex.reps}${ex.weight ? ` × ${ex.weight} кг` : ''}\n`;
      });
      md += '\n';
    });
  }

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lifehub-export-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);
};
