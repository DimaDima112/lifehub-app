import { useState } from 'react';
import { useStore } from '../store/appStore';
import type { ImportantDate } from '../store/types';
import { formatDate } from '../utils/formatDate';

const today = () => new Date().toISOString().slice(0, 10);

const typeConfig: Record<string, { label: string, icon: string }> = {
  birthday: { label: 'День рождения', icon: '🎂' },
  wedding: { label: 'Свадьба', icon: '💍' },
  payment: { label: 'Оплата', icon: '💸' },
  other: { label: 'Другое', icon: '📌' },
};

export default function Dates() {
  const { dates, addDate, deleteDate } = useStore();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today());
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [reminderDays, setReminderDays] = useState(7);
  const [recurring, setRecurring] = useState<ImportantDate['recurring']>('none');
  const [type, setType] = useState<'birthday' | 'wedding' | 'payment' | 'other'>('other');

  const submit = () => {
    if (!title.trim() || !date) return;
    addDate({ title: title.trim(), date, phone: phone.trim() || undefined, note: note.trim() || undefined, reminderDays, recurring, type });
    setTitle(''); setPhone(''); setNote(''); setReminderDays(7); setRecurring('none'); setType('other');
  };

  const sorted = [...dates].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Напоминания</h1>

      <div className="neo-inset p-4 mb-6 space-y-2">
        <p className="text-sm font-bold text-main uppercase tracking-wide">Добавить напоминание</p>
        <div className="flex gap-2">
          <select className="w-28 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={type} onChange={(e) => setType(e.target.value as any)}>
            {Object.entries(typeConfig).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
          </select>
          <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <input className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <input className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Телефон" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Пометка (необяз.)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2 items-center text-sm flex-wrap">
          <label className="flex items-center gap-1 text-muted">Напомнить за
            <input type="number" min={0} max={365} className="neo-inset px-2 py-1 w-12 text-center bg-white dark:bg-slate-800" value={reminderDays} onChange={(e) => setReminderDays(Number(e.target.value))} />
          </label>
          <select className="flex-1 min-w-0 neo-inset px-2 py-1 bg-white dark:bg-slate-800" value={recurring} onChange={(e) => setRecurring(e.target.value as ImportantDate['recurring'])}>
            <option value="none">Один раз</option>
            <option value="weekly">Каждую неделю</option>
            <option value="monthly">Ежемесячно</option>
            <option value="yearly">Ежегодно</option>
          </select>
          <button className="neo-accent px-4 py-1.5 rounded-lg font-bold shrink-0" onClick={submit}>+</button>
        </div>
      </div>

      <div className="space-y-2">
        {sorted.length === 0 && <p className="text-muted text-sm text-center py-4">Дат пока нет</p>}
        {sorted.map((d) => {
          const conf = typeConfig[d.type || 'other'] || typeConfig.other;
          return (
            <div key={d.id} className="neo-raised p-3 overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="text-xl shrink-0">{conf.icon}</span>
                <span className="flex-1 font-bold text-main truncate">{d.title}</span>
                <span className="text-xs font-bold text-muted shrink-0">{formatDate(d.date)}</span>
                {d.recurring !== 'none' && <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded shrink-0">{d.recurring === 'yearly' ? 'год' : d.recurring === 'monthly' ? 'мес' : 'нед'}</span>}
                <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn shrink-0" onClick={() => deleteDate(d.id)}>✕</button>
              </div>
              {(d.phone || d.note) && (
                <div className="mt-2 text-xs text-muted flex gap-3 flex-wrap pl-8">
                  {d.phone && <a href={`tel:${d.phone}`} className="text-blue-600 font-medium">📞 {d.phone}</a>}
                  {d.note && <span>📝 {d.note}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
