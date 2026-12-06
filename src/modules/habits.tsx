import { useState } from 'react';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { ThemeColor, Habit } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);

function getStreak(h: Habit): number {
  let streak = 0;
  const d = new Date();
  while (true) {
    const dStr = d.toISOString().slice(0, 10);
    if ((h.logs[dStr] ?? 0) > 0) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function formatMinutes(mins: number): string {
  if (mins >= 60) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} ч ${m} мин` : `${h} ч`;
  }
  return `${mins} мин`;
}

export default function Habits() {
  const { habits, addHabit, deleteHabit } = useStore();
  const [name, setName] = useState('');
  const [color, setColor] = useState<ThemeColor>('blue');
  const [category, setCategory] = useState<'mind' | 'strength' | 'endurance' | 'other'>('mind');

  const submit = () => {
    if (!name.trim()) return;
    addHabit({ name: name.trim(), category, color, dailyTarget: 1, logs: {} });
    setName('');
  };

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Мои привычки</h1>

      <div className="neo-inset p-4 mb-6 space-y-3">
        <p className="text-sm font-bold text-main uppercase tracking-wide">Создать привычку</p>
        <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
        <div className="flex gap-2">
          <select className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
            <option value="mind">🧠 Ум</option><option value="strength">💪 Сила</option><option value="endurance">🏃 Выносливость</option><option value="other">🌟 Другое</option>
          </select>
          <select className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={color} onChange={(e) => setColor(e.target.value as ThemeColor)}>
            {Object.entries(colorMap).map(([key, c]) => <option key={key} value={key}>{c.label}</option>)}
          </select>
          <button className="neo-accent px-4 rounded-lg text-lg shrink-0" onClick={submit}>+</button>
        </div>
      </div>

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Список привычек</h2>
      <div className="space-y-2">
        {habits.map((h: Habit) => {
          const c = colorMap[h.color];
          const count = h.logs[today()] ?? 0;
          const streak = getStreak(h);
          return (
            <div key={h.id} className="flex items-center gap-3 p-3 neo-raised overflow-hidden">
              <span className="w-3 h-3 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: c.hex }} />
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sm block truncate" style={{ color: c.hex }}>{h.name}</span>
                <span className="text-[10px] text-orange-500 font-bold block truncate">
                  🔥 {streak} дн. подряд | {formatMinutes(count * 30)}
                </span>
              </div>
              <button className="text-muted hover:text-red-500 w-8 h-8 flex items-center justify-center neo-btn rounded-md shrink-0" onClick={() => deleteHabit(h.id)}>✕</button>
            </div>
          );
        })}
        {habits.length === 0 && <p className="text-muted text-sm text-center py-4">Привычек пока нет</p>}
      </div>
    </div>
  );
}
