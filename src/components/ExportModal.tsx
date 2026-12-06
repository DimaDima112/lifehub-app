import { useState } from 'react';
import { useStore } from '../store/appStore';
import { exportMarkdown } from '../utils/exportMarkdown';
import type { ExportOptions } from '../utils/exportMarkdown';
import { toast } from 'sonner';

export default function ExportModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const store = useStore();
  const [options, setOptions] = useState<ExportOptions>({
    tasks: true,
    ideas: true,
    finances: true,
    habits: true,
    dates: true,
    workouts: true,
  });

  if (!isOpen) return null;

  const toggle = (key: keyof ExportOptions) => setOptions(prev => ({ ...prev, [key]: !prev[key] }));

  const handleExportMarkdown = () => {
    exportMarkdown(options, store.tasks, store.topics, store.ideas, store.finances, store.categories, store.habits, store.dates, store.workouts);
    toast.success('Markdown-файл скачан');
    onClose();
  };

  const handleExportJSON = () => {
    const data: any = { exportedAt: new Date().toISOString() };
    if (options.tasks) { data.topics = store.topics; data.tasks = store.tasks; }
    if (options.ideas) data.ideas = store.ideas;
    if (options.finances) { data.finances = store.finances; data.categories = store.categories; data.accounts = store.accounts; }
    if (options.habits) data.habits = store.habits;
    if (options.dates) data.dates = store.dates;
    if (options.workouts) { data.workouts = store.workouts; data.workoutTemplates = store.workoutTemplates; }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifehub-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('JSON-файл скачан');
    onClose();
  };

  const items: { key: keyof ExportOptions; label: string; icon: string }[] = [
    { key: 'tasks', label: 'Задачи и темы', icon: '📋' },
    { key: 'ideas', label: 'Идеи', icon: '💡' },
    { key: 'finances', label: 'Финансы и категории', icon: '💰' },
    { key: 'habits', label: 'Привычки', icon: '🔥' },
    { key: 'dates', label: 'Напоминания', icon: '🔔' },
    { key: 'workouts', label: 'Тренировки', icon: '💪' },
  ];

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4" onClick={onClose}>
      <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-main mb-4">Экспорт данных</h3>
        <div className="space-y-2 mb-4">
          {items.map(it => (
            <label key={it.key} className="flex items-center gap-2 p-2 rounded border dark:border-slate-600 cursor-pointer">
              <input type="checkbox" checked={options[it.key]} onChange={() => toggle(it.key)} className="w-4 h-4 rounded accent-blue-600" />
              <span className="text-sm">{it.icon} {it.label}</span>
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <button className="neo-accent py-2 rounded-lg font-bold text-sm" onClick={handleExportMarkdown}>📝 Скачать Markdown</button>
          <button className="neo-primary py-2 rounded-lg font-bold text-sm" onClick={handleExportJSON}>📦 Скачать JSON</button>
          <button className="neo-btn py-2 rounded-lg text-muted text-sm" onClick={onClose}>Отмена</button>
        </div>
      </div>
    </div>
  );
}
