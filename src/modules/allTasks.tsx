import { useState } from 'react';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import { formatDate } from '../utils/formatDate';
import type { Task, ThemeColor, Topic } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const weekLater = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
};

export default function AllTasks() {
  const { tasks, topics, toggleTask } = useStore();
  const [filter, setFilter] = useState<'all' | 'overdue' | 'week' | 'noDate'>('all');
  const [search, setSearch] = useState('');

  const filtered = tasks.filter((t: Task) => {
    if (t.done) return false;
    if (filter === 'overdue' && t.dueDate && t.dueDate < today()) return true;
    if (filter === 'week' && t.dueDate && t.dueDate >= today() && t.dueDate <= weekLater()) return true;
    if (filter === 'noDate' && !t.dueDate) return true;
    if (filter === 'all') return true;
    return false;
  }).filter((t: Task) => t.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Все задачи</h1>
      <div className="flex gap-1 mb-3 neo-inset p-1 rounded-lg overflow-x-auto no-scrollbar">
        {(['all', 'overdue', 'week', 'noDate'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`flex-1 py-1.5 px-2 text-xs font-bold rounded whitespace-nowrap ${filter === f ? 'neo-raised text-main' : 'text-muted'}`}>
            {f === 'all' ? 'Все' : f === 'overdue' ? 'Просроченные' : f === 'week' ? 'На неделю' : 'Без даты'}
          </button>
        ))}
      </div>
      <input className="w-full neo-inset px-3 py-2 text-sm mb-4" placeholder="🔍 Поиск..." value={search} onChange={e => setSearch(e.target.value)} />
      <div className="space-y-2">
        {filtered.map((t: Task) => {
          const topic = topics.find((tp: Topic) => tp.id === t.topicId);
          const c = topic ? colorMap[topic.color as ThemeColor] : colorMap.blue;
          const isOverdue = t.dueDate && t.dueDate < today();
          return (
            <div key={t.id} className="flex items-center gap-3 p-3 neo-raised cursor-pointer">
              <input type="checkbox" className="w-5 h-5 rounded accent-blue-600" onChange={() => toggleTask(t.id)} />
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-main block truncate">{t.title}</span>
                <div className="text-[10px] text-muted flex gap-2">
                  {t.dueDate && <span className={isOverdue ? 'text-red-500 font-bold' : ''}>📅 {formatDate(t.dueDate)}</span>}
                  {t.location && <span>📍 {t.location}</span>}
                </div>
              </div>
              {topic && <span className="text-[10px] font-bold px-2 py-1 rounded-md text-white" style={{ backgroundColor: c.hex }}>{topic.name}</span>}
            </div>
          );
        })}
        {filtered.length === 0 && <p className="text-muted text-sm text-center py-4">Задач не найдено</p>}
      </div>
    </div>
  );
}
