import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import { formatDate } from '../utils/formatDate';
import type { Task, Topic, ThemeColor, Workout } from '../store/types';

const pad = (n: number) => String(n).padStart(2, '0');
const today = () => new Date().toISOString().slice(0, 10);
const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const weekdays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

export default function Dashboard() {
  const { topics, tasks, workouts, dates, habits, dayColors, setDayColor } = useStore();
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [paintColor, setPaintColor] = useState<string | null>(null);
  const [view, setView] = useState<'month' | 'week'>('month');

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

  const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7', '#64748b', ''];

  const handleDayClick = (dateStr: string) => {
    if (paintColor !== null) {
      setDayColor(dateStr, paintColor);
    } else {
      navigate(`/planner/${dateStr}`);
    }
  };

  const getDayData = (dateStr: string) => {
    const dayTasks = tasks.filter((t: Task) => {
      if (!t.dueDate && !t.endDate) return false;
      if (t.dueDate === dateStr) return true;
      if (t.dueDate && t.endDate && dateStr >= t.dueDate && dateStr <= t.endDate) return true;
      return false;
    });
    const dayWorkouts = workouts.filter((w: Workout) => w.date === dateStr);
    const dayReminders = dates.filter(d => d.date === dateStr);
    return { dayTasks, dayWorkouts, dayReminders };
  };

  // Проверка, были ли привычки отмечены в этот день
  const hasHabits = (dateStr: string) => habits.some(h => (h.logs[dateStr] ?? 0) > 0);

  const weekStart = new Date(currentDate);
  const dayOfWeek = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - dayOfWeek);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="p-3 h-[calc(100vh-4rem)] flex flex-col">
      <div className="flex items-center justify-between mb-3 px-1">
        <button onClick={() => { const d = new Date(currentDate); if(view === 'month') d.setMonth(d.getMonth() - 1); else d.setDate(d.getDate() - 7); setCurrentDate(d); }} className="w-8 h-8 flex items-center justify-center neo-btn rounded-lg">←</button>
        <div className="text-center">
          <h1 className="text-sm font-bold uppercase tracking-wider text-muted">{view === 'month' ? `${monthNames[month]} ${year}` : `Неделя ${weekStart.getDate()}.${pad(weekStart.getMonth()+1)} - ${weekDays[6].getDate()}.${pad(weekDays[6].getMonth()+1)}`}</h1>
        </div>
        <button onClick={() => { const d = new Date(currentDate); if(view === 'month') d.setMonth(d.getMonth() + 1); else d.setDate(d.getDate() + 7); setCurrentDate(d); }} className="w-8 h-8 flex items-center justify-center neo-btn rounded-lg">→</button>
      </div>

      <div className="flex gap-1 mb-2">
        <button onClick={() => setView('month')} className={`flex-1 py-1 text-xs font-bold rounded ${view === 'month' ? 'neo-raised text-main' : 'text-muted'}`}>Месяц</button>
        <button onClick={() => setView('week')} className={`flex-1 py-1 text-xs font-bold rounded ${view === 'week' ? 'neo-raised text-main' : 'text-muted'}`}>Неделя</button>
      </div>

      {view === 'month' && (
        <>
          <div className="flex gap-1 mb-2 px-1 overflow-x-auto no-scrollbar">
            {colors.map(c => (
              <button key={c || 'none'} onClick={() => setPaintColor(paintColor === c ? null : c)} className={`w-6 h-6 rounded-full border-2 shrink-0 ${paintColor === c ? 'border-gray-800 dark:border-white scale-110' : 'border-transparent'}`} style={{ backgroundColor: c || 'var(--bg-inset)' }}>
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
              const { dayTasks, dayWorkouts, dayReminders } = getDayData(dateStr);
              const bgColor = dayColors[dateStr];
              const habitDone = hasHabits(dateStr);

              return (
                <div key={i} onClick={() => handleDayClick(dateStr)} className={`neo-inset p-1 flex flex-col overflow-hidden cursor-pointer relative ${isToday ? 'ring-1 ring-blue-500 border-blue-500' : ''}`} style={bgColor ? { backgroundColor: bgColor + '30', borderColor: bgColor } : {}}>
                  <div className="flex justify-between items-start">
                    <span className={`text-[10px] font-bold leading-none ${isToday ? 'text-blue-600' : 'text-muted'}`}>{d}</span>
                    <div className="flex gap-0.5">
                      {habitDone && <span className="w-1 h-1 rounded-full bg-orange-500" />}
                      {dayReminders.length > 0 && <span className="w-1 h-1 rounded-full bg-purple-500" />}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto no-scrollbar space-y-1 mt-1">
                    {dayWorkouts.map((w: Workout) => (
                      <div key={w.id} className="text-[7px] leading-tight px-1 py-0.5 rounded-sm truncate shadow-sm bg-orange-500 text-white">💪 {w.plan}</div>
                    ))}
                    {dayTasks.slice(0, 3).map((t: Task) => {
                      const topic = topics.find((tp: Topic) => tp.id === t.topicId);
                      const color = topic ? colorMap[topic.color as ThemeColor].hex : '#3b82f6';
                      return (
                        <div key={t.id} className={`text-[7px] leading-tight px-1 py-0.5 rounded-sm truncate shadow-sm ${t.done ? 'opacity-40 line-through' : ''}`} style={{ backgroundColor: color, color: '#fff' }}>
                          {t.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {view === 'week' && (
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto">
          {weekDays.map(d => {
            const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
            const isToday = dateStr === today();
            const { dayTasks, dayWorkouts, dayReminders } = getDayData(dateStr);
            const bgColor = dayColors[dateStr];
            return (
              <div key={dateStr} onClick={() => handleDayClick(dateStr)} className={`p-3 rounded-lg border cursor-pointer ${isToday ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800'}`} style={bgColor ? { backgroundColor: bgColor + '30', borderColor: bgColor } : {}}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-main">{weekdays[(d.getDay() + 6) % 7]}, {d.getDate()} {monthNames[d.getMonth()].slice(0, 3)}</span>
                  <span className="text-xs text-muted">{dayTasks.length + dayWorkouts.length} дел{dayReminders.length > 0 ? ` • ${dayReminders.length} напом.` : ''}</span>
                </div>
                <div className="space-y-1">
                  {dayWorkouts.map((w: Workout) => <div key={w.id} className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">💪 {w.plan}</div>)}
                  {dayReminders.map(r => <div key={r.id} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">🔔 {r.title}</div>)}
                  {dayTasks.map((t: Task) => {
                    const topic = topics.find((tp: Topic) => tp.id === t.topicId);
                    const color = topic ? colorMap[topic.color as ThemeColor].hex : '#3b82f6';
                    return <div key={t.id} className="text-xs text-white px-2 py-1 rounded" style={{ backgroundColor: color }}>{t.title}</div>;
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
