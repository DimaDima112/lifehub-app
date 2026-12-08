import type { Task, Habit, FinanceEntry, Workout, Idea } from '../store/types';

export type Period = 'week' | 'month' | 'year';

export function getPeriodStart(period: Period): Date {
  const now = new Date();
  const d = new Date(now);
  if (period === 'week') d.setDate(now.getDate() - 7);
  else if (period === 'month') d.setMonth(now.getMonth() - 1);
  else d.setFullYear(now.getFullYear() - 1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function isInPeriod(dateStr: string | undefined, start: Date): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return d >= start;
}

export function taskStats(tasks: Task[], start: Date) {
  const inPeriod = tasks.filter(t => isInPeriod(t.dueDate, start));
  const done = inPeriod.filter(t => t.done).length;
  const overdue = tasks.filter(t => !t.done && t.dueDate && new Date(t.dueDate) < new Date()).length;
  return { total: inPeriod.length, done, overdue, completionRate: inPeriod.length ? Math.round(done / inPeriod.length * 100) : 0 };
}

export function tasksByTopic(tasks: Task[], start: Date) {
  const map = new Map<string, { total: number; done: number }>();
  tasks.filter(t => isInPeriod(t.dueDate, start)).forEach(t => {
    const cur = map.get(t.topicId) || { total: 0, done: 0 };
    cur.total++;
    if (t.done) cur.done++;
    map.set(t.topicId, cur);
  });
  return Array.from(map.entries()).map(([topicId, v]) => ({ topicId, ...v }));
}

export function tasksDaily(tasks: Task[], days: number = 30) {
  const result: { date: string; created: number; done: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const created = tasks.filter(t => t.dueDate?.slice(0, 10) === key).length;
    const done = tasks.filter(t => t.done && t.dueDate?.slice(0, 10) === key).length;
    result.push({ date: key.slice(5), created, done });
  }
  return result;
}

export function habitStats(habits: Habit[], start: Date) {
  const startKey = start.toISOString().slice(0, 10);
  let totalLogs = 0;
  let activeHabits = 0;
  habits.forEach(h => {
    const logs = Object.entries(h.logs).filter(([date]) => date >= startKey);
    totalLogs += logs.reduce((s, [, v]) => s + v, 0);
    if (logs.length > 0) activeHabits++;
  });
  const bestStreak = Math.max(0, ...habits.map(h => calcStreak(h.logs)));
  return { totalLogs, activeHabits, bestStreak, habitCount: habits.length };
}

function calcStreak(logs: Record<string, number>): number {
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if ((logs[key] || 0) > 0) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

export function habitsWeekly(habits: Habit[]) {
  const result: { week: string; logs: number }[] = [];
  const now = new Date();
  for (let w = 7; w >= 0; w--) {
    const start = new Date(now);
    start.setDate(now.getDate() - w * 7 - 6);
    const end = new Date(now);
    end.setDate(now.getDate() - w * 7);
    const startKey = start.toISOString().slice(0, 10);
    const endKey = end.toISOString().slice(0, 10);
    let logs = 0;
    habits.forEach(h => {
      Object.entries(h.logs).forEach(([date, v]) => {
        if (date >= startKey && date <= endKey) logs += v;
      });
    });
    result.push({ week: `W${8 - w}`, logs });
  }
  return result;
}

export function financeStats(entries: FinanceEntry[], start: Date) {
  const filtered = entries.filter(e => isInPeriod(e.date, start));
  const income = filtered.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
  const expense = filtered.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
  return { income, expense, balance: income - expense, count: filtered.length };
}

export function financeMonthly(entries: FinanceEntry[]) {
  const map = new Map<string, { income: number; expense: number }>();
  entries.forEach(e => {
    const m = e.date?.slice(0, 7);
    if (!m) return;
    const cur = map.get(m) || { income: 0, expense: 0 };
    if (e.type === 'income') cur.income += e.amount;
    else cur.expense += e.amount;
    map.set(m, cur);
  });
  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, v]) => ({ month: month.slice(5), ...v, balance: v.income - v.expense }));
}

export function workoutStats(workouts: Workout[], start: Date) {
  const inPeriod = workouts.filter(w => isInPeriod(w.date, start));
  const done = inPeriod.filter(w => w.done).length;
  return { total: inPeriod.length, done, rate: inPeriod.length ? Math.round(done / inPeriod.length * 100) : 0 };
}

export function ideaStats(ideas: Idea[]) {
  const success = ideas.filter(i => i.status === 'success').length;
  const fail = ideas.filter(i => i.status === 'fail').length;
  const pending = ideas.filter(i => i.status === 'pending').length;
  return { total: ideas.length, success, fail, pending };
}
