import { useState } from 'react';
import { useStore } from '../store/appStore';
import HealthChart from '../components/HealthChart';
import { toast } from 'sonner';
import type { Workout, WorkoutExercise } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const slotConfig: Record<string, { label: string, color: string, bg: string, text: string }> = {
  morning: { label: '🌅 Утро', color: '#f59e0b', bg: 'bg-amber-100', text: 'text-amber-700' },
  day: { label: '☀️ День', color: '#3b82f6', bg: 'bg-blue-100', text: 'text-blue-700' },
  evening: { label: '🌙 Вечер', color: '#8b5cf6', bg: 'bg-purple-100', text: 'text-purple-700' },
};

export default function Health() {
  const { 
    workouts, addWorkout, toggleWorkout, deleteWorkout,
    workoutTemplates, addWorkoutTemplate, deleteWorkoutTemplate, updateWorkoutTemplate, applyWorkoutTemplate 
  } = useStore();
  
  const [tab, setTab] = useState<'plan' | 'templates'>('plan');
  
  // Стейты для плана на день (ВЫБОР ИЗ ШАБЛОНОВ)
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [date, setDate] = useState(today());

  // Стейты для шаблонов
  const [wName, setWName] = useState('');
  const [wSlot, setWSlot] = useState<'morning' | 'day' | 'evening'>('morning'); // Новое поле
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('10');
  const [editId, setEditId] = useState<string | null>(null);

  const submitPlan = () => {
    if (!selectedTemplateId) return toast.error('Выберите тренировку из шаблонов');
    applyWorkoutTemplate(selectedTemplateId, date);
    toast.success('Тренировка добавлена в план');
    setSelectedTemplateId('');
  };

  const addExercise = () => {
    if (!exName.trim()) return;
    setExercises([...exercises, { name: exName.trim(), sets: Number(exSets) || 3, reps: Number(exReps) || 10 }]);
    setExName(''); setExSets('3'); setExReps('10');
  };

  const submitTemplate = () => {
    if (!wName.trim() || exercises.length === 0) return;
    if (editId) {
      updateWorkoutTemplate(editId, { name: wName.trim(), slot: wSlot, exercises });
      setEditId(null);
      toast.success('Шаблон обновлен');
    } else {
      addWorkoutTemplate({ name: wName.trim(), slot: wSlot, exercises });
      toast.success('Шаблон создан');
    }
    setWName(''); setExercises([]); setWSlot('morning');
  };

  const dayList = workouts.filter((w) => w.date === date);

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Спорт</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl">
        <button onClick={() => setTab('plan')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'plan' ? 'neo-raised text-main' : 'text-muted'}`}>План на день</button>
        <button onClick={() => setTab('templates')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${tab === 'templates' ? 'neo-raised text-main' : 'text-muted'}`}>Шаблоны</button>
      </div>

      {tab === 'plan' && (
        <>
          <HealthChart workouts={workouts} />

          <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Добавить тренировку в день</h2>
          <div className="flex flex-col gap-2 mb-6">
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800 font-bold" value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)}>
              <option value="">-- Выберите шаблон тренировки --</option>
              {workoutTemplates.map(t => <option key={t.id} value={t.id}>{t.name} ({slotConfig[t.slot]?.label || 'День'})</option>)}
            </select>
            <div className="flex gap-2">
              <input className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg font-bold" onClick={submitPlan}>Добавить</button>
            </div>
          </div>

          <div className="space-y-4">
            {dayList.map((w) => {
              const sc = slotConfig[w.slot] || slotConfig.day;
              return (
                <div key={w.id} className="flex flex-col p-3 neo-raised border-l-4" style={{ borderLeftColor: sc.color }}>
                  <div className="flex items-center gap-3 mb-2">
                    <input type="checkbox" className="w-5 h-5 rounded cursor-pointer" style={{ accentColor: sc.color }} checked={w.done} onChange={() => toggleWorkout(w.id)} />
                    <div className="flex-1">
                      <span className={`block text-sm font-bold ${w.done ? 'line-through text-muted' : 'text-main'}`}>{w.plan}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sc.bg} ${sc.text}`}>{sc.label}</span>
                    </div>
                    <button className="text-muted hover:text-red-500 w-8 h-8 flex items-center justify-center neo-btn rounded-md" onClick={() => deleteWorkout(w.id)}>✕</button>
                  </div>
                  {/* ПОЛНЫЙ СПИСОК УПРАЖНЕНИЙ В СПОРТЕ */}
                  {w.exercises && w.exercises.length > 0 && (
                    <ul className="text-xs text-muted pl-8 space-y-1">
                      {w.exercises.map((ex, idx) => (
                        <li key={idx}>• {ex.name} ({ex.sets} подх. × {ex.reps} повт.)</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {dayList.length === 0 && <p className="text-muted text-sm text-center py-4">На этот день тренировок нет</p>}
          </div>
        </>
      )}

      {tab === 'templates' && (
        <>
          <div className="neo-inset p-3 mb-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editId ? 'Редактировать шаблон' : 'Новый шаблон'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название тренировки (напр. 'Спина')" value={wName} onChange={(e) => setWName(e.target.value)} />
            
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={wSlot} onChange={e => setWSlot(e.target.value as any)}>
              <option value="morning">🌅 Утро</option>
              <option value="day">☀️ День</option>
              <option value="evening">🌙 Вечер</option>
            </select>

            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <label className="text-[10px] text-muted ml-1 mb-0.5 block">Упражнение</label>
                <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Жим лежа" value={exName} onChange={(e) => setExName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addExercise()} />
              </div>
              <div className="w-14">
                <label className="text-[10px] text-muted ml-1 mb-0.5 block">Подх.</label>
                <input type="number" className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 text-center" value={exSets} onChange={(e) => setExSets(e.target.value)} />
              </div>
              <div className="w-14">
                <label className="text-[10px] text-muted ml-1 mb-0.5 block">Повт.</label>
                <input type="number" className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 text-center" value={exReps} onChange={(e) => setExReps(e.target.value)} />
              </div>
              <button className="neo-btn px-3 h-[38px] text-lg" onClick={addExercise}>+</button>
            </div>

            {exercises.length > 0 && (
              <ul className="text-sm pl-1 space-y-1 mt-2">
                {exercises.map((ex, idx) => (
                  <li key={idx} className="flex justify-between text-main bg-[var(--bg-inset)] p-2 rounded">
                    <span>{ex.name} <span className="text-muted text-xs">({ex.sets}x{ex.reps})</span></span>
                    <button className="text-red-500 text-xs" onClick={() => setExercises(exercises.filter((_, n) => n !== idx))}>✕</button>
                  </li>
                ))}
              </ul>
            )}
            
            <button className={`w-full py-2 text-sm mt-2 ${editId ? 'neo-primary' : 'neo-accent'}`} onClick={submitTemplate} disabled={!wName.trim() || exercises.length === 0}>
              {editId ? 'Сохранить изменения' : 'Сохранить шаблон'}
            </button>
            {editId && <button className="w-full py-2 text-sm neo-btn text-muted mt-2" onClick={() => { setEditId(null); setWName(''); setExercises([]); setWSlot('morning'); }}>Отмена</button>}
          </div>

          <div className="space-y-3">
            {workoutTemplates.map((t) => {
              const sc = slotConfig[t.slot] || slotConfig.day;
              return (
                <div key={t.id} className="neo-raised p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-bold flex-1 text-main">{t.name}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sc.bg} ${sc.text}`}>{sc.label}</span>
                    <button className="neo-btn px-2 py-1 text-xs text-blue-600 font-bold" onClick={() => { setEditId(t.id); setWName(t.name); setWSlot(t.slot); setExercises(t.exercises); window.scrollTo(0,0); }}>Ред.</button>
                    <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => deleteWorkoutTemplate(t.id)}>✕</button>
                  </div>
                  <ul className="text-sm text-muted pl-5 list-disc">
                    {t.exercises.map((ex, idx) => <li key={idx}>{ex.name} — {ex.sets} x {ex.reps}</li>)}
                  </ul>
                </div>
              );
            })}
            {workoutTemplates.length === 0 && <p className="text-muted text-sm text-center py-4">Шаблонов пока нет</p>}
          </div>
        </>
      )}
    </div>
  );
}
