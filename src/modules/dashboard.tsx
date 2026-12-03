import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { Task, Topic, ThemeColor, Workout } from '../store/types';

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => new Date().toISOString().slice(0, 10);
const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];

export default function Dashboard() {
  const { topics, tasks, workouts, dayColors, setDayColor } = useStore();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [paintColor, setPaintColor] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const first = new Date(year, month, 1);
  const startWeekday = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#64748b', ''];

  const handleDayClick = (dateStr: string) => {
    if (paintColor !== null) {
      setDayColor(dateStr, paintColor);
    } else {
      navigate(`/planner/${dateStr}`);
    }
  };

  return (
    <div className="p-3 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between mb-3 px-1">
        <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="w-8 h-8 flex items-center justify-center neo-btn rounded-lg">←</button>
        <h1 className="text-sm font-bold uppercase tracking-wider text-muted">{monthNames[month]} {year}</h1>
        <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="w-8 h-8 flex items-center justify-center neo-btn rounded-lg">→</button>
      </div>

      <div className="flex gap-1 mb-2 px-1 overflow-x-auto no-scrollbar">
        {colors.map(c => (
          <button 
            key={c || 'none'} 
            onClick={() => setPaintColor(paintColor === c ? null : c)}
            className={`w-6 h-6 rounded-full border-2 shrink-0 ${paintColor === c ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent'}`}
            style={{ backgroundColor: c || 'var(--bg-inset)' }}
          >
            {c === '' && <span className="text-[10px] text-muted">✕</span>}
          </button>
        ))}
        <span className="text-[10px] text-muted ml-2 flex items-center">Кисть</span>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1 text-[10px] text-muted text-center font-bold">
        {weekdays.map((w: string) => <div key={w}>{w}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-1 flex-1 auto-rows-fr overflow-hidden">
        {cells.map((d, i) => {
          if (d === null) return <div key={i} className="rounded-lg bg-black/5 dark:bg-white/5" />;
          const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
          const isToday = dateStr === today();
          
          // ИСПРАВЛЕННАЯ ЛОГИКА ДЛЯ ЗАДАЧ (учитываем endDate)
          const dayTasks = tasks.filter((t: Task) => {
            if (!t.dueDate && !t.endDate) return false;
            if (t.dueDate === dateStr) return true;
            if (t.dueDate && t.endDate && dateStr >= t.dueDate && dateStr <= t.endDate) return true;
            return false;
          });

          const dayWorkouts = workouts.filter((w: Workout) => w.date === dateStr);
          const bgColor = dayColors[dateStr];

          return (
            <div key={i} onClick={() => handleDayClick(dateStr)}
              className={`neo-inset p-1 flex flex-col overflow-hidden cursor-pointer relative ${isToday ? 'ring-1 ring-blue-500 border-blue-500' : ''}`}
              style={bgColor ? { backgroundColor: bgColor + '30', borderColor: bgColor } : {}}>
              <span className={`text-[10px] font-bold leading-none mb-1 ${isToday ? 'text-blue-600' : 'text-muted'}`}>{d}</span>
              <div className="flex-1 overflow-y-auto no-scrollbar space-y-1">
                {dayWorkouts.map((w: Workout) => (
                  <div key={w.id} className="text-[7px] leading-tight px-1 py-0.5 rounded-sm truncate shadow-sm bg-orange-500 text-white">💪 {w.plan}</div>
                ))}
                {dayTasks.slice(0, 4).map((t: Task) => {
                  const topic = topics.find((tp: Topic) => tp.id === t.topicId);
                  const color = topic ? colorMap[topic.color as ThemeColor].hex : '#3b82f6';
                  return (
                    <div key={t.id} className={`text-[7px] leading-tight px-1 py-0.5 rounded-sm truncate shadow-sm ${t.done ? 'opacity-40 line-through' : ''}`} style={{ backgroundColor: color, color: '#fff' }}>
                      {t.title}
                    </div>
                  );
                })}
                {dayTasks.length > 4 && <div className="text-[7px] text-muted text-center">+{dayTasks.length - 4}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
