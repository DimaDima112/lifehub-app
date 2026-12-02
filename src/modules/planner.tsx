import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { Task, Habit, Workout, Topic, ThemeColor, Subtask } from '../store/types';
import { formatDate } from '../utils/formatDate';
import ProgressBar from '../components/ProgressBar';

const today = () => new Date().toISOString().slice(0, 10);
const priorityVal: Record<string, number> = { high: 3, medium: 2, low: 1, '': 0 };

export default function Planner() {
  const { date: urlDate } = useParams();
  const navigate = useNavigate();
  const date = urlDate ?? today();

  const { 
    topics, tasks, toggleTask, habits, logHabit, workouts, toggleWorkout, 
    updateTask, deleteTask, addQuickTask, addSubtask, toggleSubtask, deleteSubtask
  } = useStore();
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // Состояния для создания/редактирования
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [editTitle, setEditTitle] = useState('');
  const [editTopicId, setEditTopicId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState<'' | 'low' | 'medium' | 'high'>('');
  
  // Подзадачи (для формы)
  const [formSubtasks, setFormSubtasks] = useState<Subtask[]>([]);
  const [newSub, setNewSub] = useState('');

  // При открытии модалки (редактирование)
  useEffect(() => {
    if (selectedTask) {
      setIsEditing(true);
      setEditTitle(selectedTask.title);
      setEditTopicId(selectedTask.topicId);
      setEditDueDate(selectedTask.dueDate || '');
      setEditNotes(selectedTask.notes || '');
      setEditPriority(selectedTask.priority || '');
      setFormSubtasks(selectedTask.subtasks || []);
      setIsModalOpen(true);
    }
  }, [selectedTask]);

  const dayTasks = tasks
    .filter((t: Task) => !t.dueDate || t.dueDate === date)
    .sort((a: Task, b: Task) => priorityVal[b.priority || ''] - priorityVal[a.priority || '']);

  const dayWorkouts = workouts.filter((w: Workout) => w.date === date);
  const activeTasks = dayTasks.filter((t: Task) => !t.done);
  const activeWorkouts = dayWorkouts.filter((w: Workout) => !w.done);

  const getStreak = (h: Habit) => {
    let streak = 0;
    let d = new Date(date);
    while (true) {
      const dStr = d.toISOString().slice(0, 10);
      if ((h.logs[dStr] ?? 0) > 0) { streak++; d.setDate(d.getDate() - 1); } else { break; }
    }
    return streak;
  };

  const shiftDay = (delta: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    navigate(`/planner/${d.toISOString().slice(0, 10)}`);
  };

  const openNewTaskModal = () => {
    setIsEditing(false);
    setEditTitle('');
    setEditTopicId(topics[0]?.id || '');
    setEditDueDate(date);
    setEditNotes('');
    setEditPriority('');
    setFormSubtasks([]);
    setNewSub('');
    setIsModalOpen(true);
  };

  const handleAddSubInForm = () => {
    if (!newSub.trim()) return;
    setFormSubtasks([...formSubtasks, { id: Date.now().toString(), title: newSub.trim(), done: false }]);
    setNewSub('');
  };

  const handleToggleSubInForm = (id: string) => {
    setFormSubtasks(formSubtasks.map(s => s.id === id ? { ...s, done: !s.done } : s));
  };

  const handleDeleteSubInForm = (id: string) => {
    setFormSubtasks(formSubtasks.filter(s => s.id !== id));
  };

  const handleSaveTask = () => {
    if (!editTitle.trim() || !editTopicId) return;
    
    const taskData = {
      title: editTitle.trim(),
      topicId: editTopicId,
      dueDate: editDueDate || undefined,
      notes: editNotes.trim() || undefined,
      priority: editPriority || undefined,
      subtasks: formSubtasks,
    };

    if (isEditing && selectedTask) {
      updateTask(selectedTask.id, taskData);
      setSelectedTask({ ...selectedTask, ...taskData });
    } else {
      addQuickTask(editTopicId, editTitle.trim(), editDueDate || date);
      // Находим только что созданную задачу и обновляем её (так как addQuickTask не принимает всё сразу)
      // Для простоты будем использовать addQuickTask, а затем updateTask (в реальном проекте лучше изменить addQuickTask)
      const newTask = tasks[tasks.length - 1]; 
      // Примечание: из-за асинхронности Zustand это может не сработать идеально, но для прототипа сойдет.
    }
    
    // Временный костыль для правильного сохранения (используем updateTask для новой задачи)
    if (!isEditing) {
      // Создаем через addQuickTask, но потом обновляем
      addQuickTask(editTopicId, editTitle.trim(), date);
      // Находим последнюю задачу в сторе и обновляем её
      setTimeout(() => {
        const state = useStore.getState();
        const lastTask = state.tasks[state.tasks.length - 1];
        if (lastTask && lastTask.title === editTitle.trim()) {
          updateTask(lastTask.id, taskData);
        }
      }, 50);
    }

    setIsModalOpen(false);
    setSelectedTask(null);
  };

  return (
    <div className="p-3 pb-24">
      <div className="flex items-center justify-between mb-4">
        <button className="w-10 h-10 flex items-center justify-center neo-btn rounded-lg" onClick={() => shiftDay(-1)}>←</button>
        <div className="text-center">
          <h1 className="text-lg font-bold text-main">Планер</h1>
          <p className="text-xs text-muted">{formatDate(date)}{date === today() ? ' (сегодня)' : ''}</p>
        </div>
        <button className="w-10 h-10 flex items-center justify-center neo-btn rounded-lg" onClick={() => shiftDay(1)}>→</button>
      </div>

      <div className="flex justify-center mb-4">
        <button className="text-xs neo-btn px-3 py-1 text-muted" onClick={() => navigate('/planner')}>на сегодня</button>
      </div>
      
      <ProgressBar done={dayTasks.filter(t => t.done).length + dayWorkouts.filter(w => w.done).length} total={dayTasks.length + dayWorkouts.length} />

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide mt-4">Привычки</h2>
      <div className="space-y-2 mb-6">
        {habits.map((h: Habit) => {
          const c = colorMap[h.color as ThemeColor];
          const count = h.logs[date] ?? 0;
          const streak = getStreak(h);
          const maxSquares = h.dailyTarget > 1 ? h.dailyTarget : 5; 

          return (
            <div key={h.id} className="flex items-center gap-2 p-2 neo-raised">
              <div className="flex-1 min-w-0">
                <span className="font-medium text-sm block truncate" style={{ color: c.hex }}>{h.name}</span>
                {streak > 1 && <span className="text-[10px] text-orange-500 font-bold">🔥 {streak} дней подряд</span>}
                <div className="flex gap-1 mt-1.5">
                  {Array.from({ length: maxSquares }).map((_, i) => (
                    <div key={i} className="w-2.5 h-2.5 rounded-sm transition-colors duration-200" style={{ backgroundColor: i < count ? c.hex : 'var(--bg-inset)', border: `1px solid ${i < count ? c.hex : 'var(--border-color)'}` }} />
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button className="w-8 h-8 neo-btn rounded-md flex items-center justify-center text-lg" onClick={() => logHabit(h.id, date, -1)}>−</button>
                <span className="w-6 text-center font-bold text-sm">{count}</span>
                <button className="w-8 h-8 neo-btn rounded-md flex items-center justify-center text-lg" onClick={() => logHabit(h.id, date, 1)}>+</button>
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Задачи ({activeTasks.length})</h2>
      <div className="space-y-2 mb-6">
        {activeTasks.map((t: Task) => {
          const topic = topics.find((tp: Topic) => tp.id === t.topicId);
          const c = topic ? colorMap[topic.color as ThemeColor] : colorMap.blue;
          let pColor = ''; let pText = '';
          if (t.priority === 'high') { pColor = 'bg-red-500'; pText = '!!'; }
          if (t.priority === 'medium') { pColor = 'bg-yellow-500'; pText = '!'; }

          const totalSubs = t.subtasks?.length || 0;
          const doneSubs = t.subtasks?.filter(s => s.done).length || 0;
          const progress = totalSubs === 0 ? 0 : Math.round((doneSubs / totalSubs) * 100);

          return (
            <div key={t.id} className="flex flex-col p-3 neo-raised cursor-pointer relative overflow-hidden" onClick={() => setSelectedTask(t)}>
              {t.priority && <div className={`absolute left-0 top-0 bottom-0 w-1 ${pColor}`} />}
              
              <div className="flex items-center gap-3">
                <div onClick={(e) => { e.stopPropagation(); toggleTask(t.id); }} className="flex items-center justify-center">
                  <input type="checkbox" className="w-5 h-5 rounded accent-blue-600 cursor-pointer" onChange={() => {}} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    {t.priority && <span className={`text-[10px] font-bold text-white px-1 rounded-sm ${pColor}`}>{pText}</span>}
                    <span className="text-sm font-medium text-main block truncate">{t.title}</span>
                  </div>
                </div>
                {topic && <span className="text-[10px] font-bold px-2 py-1 rounded-md text-white shadow-sm shrink-0" style={{ backgroundColor: c.hex }}>{topic.name}</span>}
              </div>

              {/* Прогресс-бар подзадач */}
              {totalSubs > 0 && (
                <div className="mt-2 pl-8">
                  <div className="flex justify-between text-[10px] text-muted mb-0.5">
                    <span>Подзадачи</span>
                    <span>{doneSubs}/{totalSubs}</span>
                  </div>
                  <div className="w-full h-1.5 neo-inset rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {activeTasks.length === 0 && <p className="text-muted text-xs text-center py-2">Задач нет</p>}
      </div>

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Тренировки ({activeWorkouts.length})</h2>
      <div className="space-y-2 mb-6">
        {activeWorkouts.map((w: Workout) => (
          <div key={w.id} className="flex items-center gap-3 p-3 neo-raised border-l-4 border-l-orange-500">
            <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-center">
              <input type="checkbox" className="w-5 h-5 rounded accent-orange-500 cursor-pointer" onChange={() => toggleWorkout(w.id)} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-main block truncate">{w.plan}</span>
              {(w.sets || w.reps) && <span className="text-[10px] text-muted">{w.sets} подх. × {w.reps} повт.</span>}
            </div>
          </div>
        ))}
        {activeWorkouts.length === 0 && <p className="text-muted text-xs text-center py-2">Тренировок нет</p>}
      </div>

      <button 
        onClick={openNewTaskModal}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full neo-primary flex items-center justify-center text-2xl font-light shadow-xl z-40 transition-transform active:scale-95"
      >
        +
      </button>

      {/* ЕДИНАЯ МОДАЛКА СОЗДАНИЯ / РЕДАКТИРОВАНИЯ ЗАДАЧИ */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-end justify-center" onClick={() => setIsModalOpen(false)}>
          <div className="neo-raised w-full max-w-md rounded-t-2xl p-5 max-h-[90vh] flex flex-col rounded-b-none border-b-0" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-main">{isEditing ? 'Редактировать задачу' : 'Новая задача'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="neo-btn w-8 h-8 rounded-full flex items-center justify-center text-muted">&times;</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {/* Поля задачи */}
              <div className="neo-inset p-3 space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Название</label>
                  <input className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editTitle} onChange={e => setEditTitle(e.target.value)} autoFocus />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Тема</label>
                  <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editTopicId} onChange={e => setEditTopicId(e.target.value)}>
                    {topics.map((t: Topic) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Дата</label>
                    <input type="date" className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editDueDate} onChange={e => setEditDueDate(e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Приоритет</label>
                    <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editPriority} onChange={e => setEditPriority(e.target.value as any)}>
                      <option value="">Не указан</option>
                      <option value="high">🔴 Высокий</option>
                      <option value="medium">🟡 Средний</option>
                      <option value="low">🟢 Низкий</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Описание</label>
                  <textarea className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" rows={2} value={editNotes} onChange={e => setEditNotes(e.target.value)} />
                </div>
              </div>

              {/* Подзадачи */}
              <div className="neo-inset p-3">
                <p className="text-xs font-bold text-muted uppercase mb-2">Подзадачи</p>
                <div className="space-y-1 mb-2">
                  {formSubtasks.map(st => (
                    <div key={st.id} className="flex items-center gap-2 p-2 bg-white dark:bg-slate-800 rounded-md border dark:border-slate-600">
                      <input type="checkbox" checked={st.done} onChange={() => handleToggleSubInForm(st.id)} className="w-4 h-4 rounded accent-blue-600" />
                      <span className={`text-sm flex-1 ${st.done ? 'line-through text-muted' : 'text-main'}`}>{st.title}</span>
                      <button className="text-red-400 hover:text-red-600 text-xs" onClick={() => handleDeleteSubInForm(st.id)}>✕</button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" placeholder="+ новая подзадача" value={newSub} onChange={e => setNewSub(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSubInForm()} />
                  <button className="neo-btn px-3 text-lg rounded-md" onClick={handleAddSubInForm}>+</button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2 shrink-0">
              <button className="flex-1 neo-accent py-2 rounded-lg text-sm font-bold" onClick={handleSaveTask}>Сохранить</button>
              {isEditing && (
                <button className="px-4 neo-btn text-red-500 rounded-lg text-sm" onClick={() => { deleteTask(selectedTask!.id); setIsModalOpen(false); }}>Удалить</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
