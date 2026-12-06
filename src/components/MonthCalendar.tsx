import type { Task, Habit } from '../store/types';

interface Props {
  year: number;
  month: number;
  tasks: Task[];
  habits: Habit[];
  onPickDay: (date: string) => void;
  selectedDate?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function MonthCalendar({ year, month, tasks, habits, onPickDay, selectedDate }: Props) {
  const first = new Date(year, month, 1);
  const startWeekday = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  // Считаем "интенсивность" дня: сколько выполнено задач + сколько привычек отмечено
  const getIntensity = (date: string) => {
    const doneTasks = tasks.filter(t => t.done && t.dueDate === date).length;
    const doneHabits = habits.reduce((s, h) => s + (h.logs[date] ?? 0), 0);
    return doneTasks + doneHabits;
  };

  const getColor = (level: number) => {
    if (level === 0) return 'bg-gray-100 dark:bg-slate-800';
    if (level <= 2) return 'bg-green-200 dark:bg-green-900';
    if (level <= 5) return 'bg-green-400 dark:bg-green-700';
    if (level <= 8) return 'bg-green-600 dark:bg-green-500';
    return 'bg-green-800 dark:bg-green-300';
  };

  return (
    <div>
      <div className="grid grid-cols-7 gap-0.5 mb-1 text-[9px] text-muted text-center">
        {weekdays.map((w) => <div key={w}>{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} />;
          const date = fmt(year, month, d);
          const level = getIntensity(date);
          const isSelected = selectedDate === date;
          return (
            <button
              key={i}
              onClick={() => onPickDay(date)}
              className={`aspect-square rounded-sm text-[9px] flex items-center justify-center ${getColor(level)} ${isSelected ? 'ring-1 ring-blue-500' : ''}`}
              title={`${level} выполнено`}
            >
              {d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
