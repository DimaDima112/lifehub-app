import { useState, useEffect } from 'react';
import { useStore } from '../store/appStore';
import HealthChart from '../components/HealthChart';
import { toast } from 'sonner';
import type { WorkoutExercise } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const slotConfig: Record<string, { label: string, color: string, bg: string, text: string }> = {
  morning: { label: '🌅 Утро', color: '#f59e0b', bg: 'bg-amber-100', text: 'text-amber-700' },
  day: { label: '☀️ День', color: '#3b82f6', bg: 'bg-blue-100', text: 'text-blue-700' },
  evening: { label: '🌙 Вечер', color: '#8b5cf6', bg: 'bg-purple-100', text: 'text-purple-700' },
};

export default function Health() {
  const { 
    workouts, toggleWorkout, deleteWorkout,
    workoutTemplates, addWorkoutTemplate, deleteWorkoutTemplate, updateWorkoutTemplate, applyWorkoutTemplate 
  } = useStore();
  
  const [tab, setTab] = useState<'plan' | 'templates'>('plan');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [date, setDate] = useState(today());

  const [wName, setWName] = useState('');
  const [wSlot, setWSlot] = useState<'morning' | 'day' | 'evening'>('morning');
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('10');
  const [exWeight, setExWeight] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  // Таймер
  const [restTime, setRestTime] = useState(60);
  const [restActive, setRestActive] = useState(false);

  useEffect(() => {
    if (!restActive) return;
    if (restTime <= 0) { setRestActive(false); toast.success('Отдых завершён!'); return; }
    const t = setTimeout(() => setRestTime(restTime - 1), 1000);
    return () => clearTimeout(t);
  }, [restActive, restTime]);

  const submitPlan = () => {
    if (!selectedTemplateId) return toast.error('Выберите тренировку из шаблонов');
    applyWorkoutTemplate(selectedTemplateId, date);
    toast.success('Тренировка добавлена в план');
    setSelectedTemplateId('');
  };

  const addExercise = () => {
    if (!exName.trim()) return;
    setExercises([...exercises, { name: exName.trim(), sets: Number(exSets) || 3, reps: Number(exReps) || 10, weight: Number(exWeight) || 0 }]);
    setExName(''); setExSets('3'); setExReps('10'); setExWeight('');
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

  // Личные рекорды (по названиям упражнений)
  const personalRecords = workouts
    .flatMap(w => w.exercises || [])
    .reduce((acc, ex) => {
      if (!acc[ex.name] || (ex.weight && ex.weight > acc[ex.name].weight)) {
        acc[ex.name] = ex;
      }
      return acc;
    }, {} as Record<string, WorkoutExercise>);

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Спорт</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl">
        <button onClick={() => setTab('plan')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${tab === 'plan' ? 'neo-raised text-main' : 'text-muted'}`}>План на день</button>
        <button onClick={() => setTab('templates')} className={`flex-1 py-2 text-sm font-bold rounded-lg ${tab === 'templates' ? 'neo-raised text-main' : 'text-muted'}`}>Шаблоны</button>
      </div>

      {tab === 'plan' && (
        <>
          <HealthChart workouts={workouts} />

          <h2 className="font-bold text-sm mb-2 text-main uppercase">Добавить тренировку</h2>
          <div className="flex flex-col gap-2 mb-6">
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800 font-bold" value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)}>
              <option value="">-- Выберите шаблон --</option>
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
                  {w.exercises && w.exercises.length > 0 && (
                    <ul className="text-xs text-muted pl-8 space-y-1">
                      {w.exercises.map((ex, idx) => (
                        <li key={idx}>• {ex.name} ({ex.sets} подх. × {ex.reps} повт.{ex.weight ? ` × ${ex.weight} кг` : ''})</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
            {dayList.length === 0 && <p className="text-muted text-sm text-center py-4">На этот день тренировок нет</p>}
          </div>

          {/* Таймер отдыха */}
          <div className="neo-raised p-3 mt-4">
            <p className="text-sm font-bold text-main mb-2">Таймер отдыха</p>
            <div className="flex items-center gap-2">
              <input type="number" className="w-20 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={restTime} onChange={e => { if (!restActive) setRestTime(Number(e.target.value)); }} disabled={restActive} />
              <span className="text-sm text-muted">сек</span>
              <button className="neo-accent px-4 py-1 rounded-lg text-sm font-bold" onClick={() => { if (!restActive) { setRestActive(true); setRestTime(restTime || 60); } }}>
                {restActive ? `⏱ ${restTime}` : 'Старт'}
              </button>
              {restActive && <button className="neo-btn px-3 py-1 rounded-lg text-xs text-muted" onClick={() => { setRestActive(false); setRestTime(60); }}>Стоп</button>}
            </div>
          </div>

          {/* Личные рекорды */}
          {Object.keys(personalRecords).length > 0 && (
            <div className="neo-raised p-3 mt-4">
              <p className="text-sm font-bold text-main mb-2">🏆 Личные рекорды</p>
              <div className="space-y-1">
                {Object.entries(personalRecords).slice(0, 5).map(([name, ex]) => (
                  <div key={name} className="flex justify-between text-xs">
                    <span className="text-muted truncate">{name}</span>
                    <span className="font-bold text-orange-500">{ex.weight} кг × {ex.reps}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {tab === 'templates' && (
        <>
          <div className="neo-inset p-3 mb-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editId ? 'Редактировать шаблон' : 'Новый шаблон'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название тренировки" value={wName} onChange={(e) => setWName(e.target.value)} />
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={wSlot} onChange={e => setWSlot(e.target.value as any)}>
              <option value="morning">🌅 Утро</option>
              <option value="day">☀️ День</option>
              <option value="evening">🌙 Вечер</option>
            </select>

            <div className="flex gap-1 items-end">
              <div className="flex-1">
                <label className="text-[10px] text-muted ml-1">Упражнение</label>
                <input className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Жим" value={exName} onChange={(e) => setExName(e.target.value)} />
              </div>
              <div className="w-12">
                <label className="text-[10px] text-muted ml-1">Подх.</label>
                <input type="number" className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 text-center" value={exSets} onChange={(e) => setExSets(e.target.value)} />
              </div>
              <div className="w-12">
                <label className="text-[10px] text-muted ml-1">Повт.</label>
                <input type="number" className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 text-center" value={exReps} onChange={(e) => setExReps(e.target.value)} />
              </div>
              <div className="w-14">
                <label className="text-[10px] text-muted ml-1">Вес, кг</label>
                <input type="number" className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 text-center" value={exWeight} onChange={(e) => setExWeight(e.target.value)} />
              </div>
              <button className="neo-btn px-3 h-[38px] text-lg" onClick={addExercise}>+</button>
            </div>

            {exercises.length > 0 && (
              <ul className="text-sm pl-1 space-y-1 mt-2">
                {exercises.map((ex, idx) => (
                  <li key={idx} className="flex justify-between text-main bg-[var(--bg-inset)] p-2 rounded">
                    <span>{ex.name} <span className="text-muted text-xs">({ex.sets}x{ex.reps}{ex.weight ? `, ${ex.weight} кг` : ''})</span></span>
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
                    {t.exercises.map((ex, idx) => <li key={idx}>{ex.name} — {ex.sets} x {ex.reps}{ex.weight ? ` (${ex.weight} кг)` : ''}</li>)}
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
