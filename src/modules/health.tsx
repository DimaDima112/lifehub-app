import { useState } from 'react';
import { useStore } from '../store/appStore';
import HealthChart from '../components/HealthChart';
import { toast } from 'sonner';
import type { Workout, WorkoutExercise } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const slotLabel: Record<'morning' | 'day' | 'evening', string> = {
  morning: '🌅 Утро',
  day: '☀️ День',
  evening: '🌙 Вечер',
};

export default function Health() {
  const { 
    workouts, addWorkout, toggleWorkout, deleteWorkout,
    workoutTemplates, addWorkoutTemplate, deleteWorkoutTemplate, updateWorkoutTemplate, applyWorkoutTemplate 
  } = useStore();
  
  const [tab, setTab] = useState<'plan' | 'templates'>('plan');
  
  // Стейты для плана на день
  const [plan, setPlan] = useState('');
  const [slot, setSlot] = useState<'morning' | 'day' | 'evening'>('morning');
  const [date, setDate] = useState(today());

  // Стейты для шаблонов
  const [wName, setWName] = useState('');
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('10');
  const [editId, setEditId] = useState<string | null>(null);
  
  // Стейты для применения шаблона
  const [applyTplId, setApplyTplId] = useState<string | null>(null);
  const [applyDate, setApplyDate] = useState(new Date().toISOString().slice(0, 10));

  const submitWorkout = () => {
    if (!plan.trim()) return;
    addWorkout({ plan: plan.trim(), slot, date, done: false });
    setPlan('');
    toast.success('Тренировка добавлена');
  };

  const addExercise = () => {
    if (!exName.trim()) return;
    setExercises([...exercises, { name: exName.trim(), sets: Number(exSets) || 3, reps: Number(exReps) || 10 }]);
    setExName(''); setExSets('3'); setExReps('10');
  };

  const submitTemplate = () => {
    if (!wName.trim() || exercises.length === 0) return;
    if (editId) {
      updateWorkoutTemplate(editId, { name: wName.trim(), exercises });
      setEditId(null);
      toast.success('Шаблон обновлен');
    } else {
      addWorkoutTemplate({ name: wName.trim(), exercises });
      toast.success('Шаблон создан');
    }
    setWName(''); setExercises([]);
  };

  const handleApply = () => {
    if (!applyTplId) return;
    applyWorkoutTemplate(applyTplId, applyDate);
    setApplyTplId(null);
    toast.success('Тренировка добавлена в Спорт');
  };

  const dayList = workouts.filter((w) => w.date === date);
  const slots: ('morning' | 'day' | 'evening')[] = ['morning', 'day', 'evening'];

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

          <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Добавить тренировку</h2>
          <div className="flex gap-2 mb-4 flex-wrap">
            <input className="flex-1 min-w-[120px] neo-inset px-3 py-2 text-sm" placeholder="Упражнение"
              value={plan} onChange={(e) => setPlan(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitWorkout()} />
            <select className="neo-inset px-2 py-2 text-sm" value={slot}
              onChange={(e) => setSlot(e.target.value as typeof slot)}>
              <option value="morning">Утро</option>
              <option value="day">День</option>
              <option value="evening">Вечер</option>
            </select>
            <input className="neo-inset px-2 py-2 text-sm" type="date" value={date}
              onChange={(e) => setDate(e.target.value)} />
            <button className="neo-accent px-4 rounded-lg font-bold" onClick={submitWorkout}>+</button>
          </div>

          <div className="space-y-4">
            {slots.map((s) => {
              const items = dayList.filter((w) => w.slot === s);
              if (items.length === 0) return null;
              return (
                <div key={s}>
                  <p className="font-bold text-xs text-muted uppercase tracking-wide mb-2">{slotLabel[s]}</p>
                  {items.map((w) => (
                    <div key={w.id} className="flex items-center gap-3 p-3 neo-raised mb-2">
                      <input type="checkbox" className="w-5 h-5 rounded accent-blue-600" checked={w.done}
                        onChange={() => toggleWorkout(w.id)} />
                      <div className="flex-1">
                        <span className={`block text-sm font-medium ${w.done ? 'line-through text-muted' : 'text-main'}`}>
                          {w.plan}
                        </span>
                        {(w.sets || w.reps) && (
                          <span className="text-xs text-muted">{w.sets} подх. × {w.reps} повт.</span>
                        )}
                      </div>
                      <button className="text-muted hover:text-red-500 w-8 h-8 flex items-center justify-center neo-btn rounded-md" onClick={() => deleteWorkout(w.id)}>✕</button>
                    </div>
                  ))}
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
            {editId && <button className="w-full py-2 text-sm neo-btn text-muted mt-2" onClick={() => { setEditId(null); setWName(''); setExercises([]); }}>Отмена</button>}
          </div>

          <div className="space-y-3">
            {workoutTemplates.map((t) => (
              <div key={t.id} className="neo-raised p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold flex-1 text-main">{t.name}</span>
                  <button className="neo-btn px-3 py-1.5 text-xs text-blue-600 font-bold" onClick={() => { setEditId(t.id); setWName(t.name); setExercises(t.exercises); window.scrollTo(0,0); }}>Ред.</button>
                  <button className="neo-btn px-3 py-1.5 text-xs text-green-600 font-bold" onClick={() => setApplyTplId(t.id)}>В Спорт</button>
                  <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => deleteWorkoutTemplate(t.id)}>✕</button>
                </div>
                <ul className="text-sm text-muted pl-5 list-disc">
                  {t.exercises.map((ex, idx) => <li key={idx}>{ex.name} — {ex.sets} x {ex.reps}</li>)}
                </ul>
              </div>
            ))}
            {workoutTemplates.length === 0 && <p className="text-muted text-sm text-center py-4">Шаблонов пока нет</p>}
          </div>
        </>
      )}

      {applyTplId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setApplyTplId(null)}>
          <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 text-main">На какой день добавить?</h3>
            <input type="date" className="w-full neo-inset px-4 py-3 text-lg mb-4 bg-white dark:bg-slate-800 text-main" value={applyDate} onChange={e => setApplyDate(e.target.value)} />
            <div className="flex gap-2">
              <button className="flex-1 neo-accent py-3 rounded-lg font-bold" onClick={handleApply}>Добавить</button>
              <button className="flex-1 neo-btn py-3 rounded-lg text-muted" onClick={() => setApplyTplId(null)}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
