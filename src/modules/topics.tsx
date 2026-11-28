import { useState } from 'react';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { ThemeColor, Topic, Task } from '../store/types';

export default function Topics() {
  const { topics, tasks, addTopic, deleteTopic } = useStore();
  const [name, setName] = useState('');
  const [color, setColor] = useState<ThemeColor>('blue');

  const submit = () => {
    if (!name.trim()) return;
    addTopic({ name: name.trim(), color });
    setName('');
  };

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Мои темы</h1>

      <div className="flex gap-2 mb-6">
        <input
          className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800"
          placeholder="Название темы"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />
        <select className="w-20 neo-inset px-2 text-sm bg-white dark:bg-slate-800" value={color} onChange={(e) => setColor(e.target.value as ThemeColor)}>
          {Object.keys(colorMap).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="neo-accent px-4 rounded-lg text-lg shrink-0" onClick={submit}>+</button>
      </div>

      <div className="space-y-3">
        {topics.map((t: Topic) => {
          const total = tasks.filter((x: Task) => x.topicId === t.id);
          const done = total.filter((x: Task) => x.done).length;
          const c = colorMap[t.color];
          return (
            <div key={t.id} className="flex items-center justify-between p-3 neo-raised overflow-hidden">
              <a href={`#/topic/${t.id}`} className="font-semibold flex-1 min-w-0 pr-2 text-main flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full shrink-0 shadow-sm`} style={{ backgroundColor: c.hex }} />
                <span className="truncate text-sm">{t.name}</span>
                <span className="ml-1 text-[10px] font-bold text-muted bg-[var(--bg-inset)] px-1.5 py-0.5 rounded-md shrink-0">{done}/{total.length}</span>
              </a>
              <button className="text-muted hover:text-red-500 w-8 h-8 flex items-center justify-center neo-btn rounded-md shrink-0" onClick={() => confirm(`Удалить тему?`) && deleteTopic(t.id)}>✕</button>
            </div>
          );
        })}
        {topics.length === 0 && <p className="text-muted text-sm text-center py-8">Тем пока нет.</p>}
      </div>
    </div>
  );
}
