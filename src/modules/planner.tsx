import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { Task, Habit, Workout, Topic, ThemeColor } from '../store/types';
import { formatDate } from '../utils/formatDate';
import ProgressBar from '../components/ProgressBar';
import VoiceInput from '../components/VoiceInput';

const today = () => new Date().toISOString().slice(0, 10);
const priorityVal: Record<string, number> = { high: 3, medium: 2, low: 1, '': 0 };

export default function Planner() {
  const { date: urlDate } = useParams();
  const navigate = useNavigate();
  const date = urlDate ?? today();

  const { 
    topics, tasks, toggleTask, habits, logHabit, workouts, toggleWorkout, 
    updateTask, deleteTask, addQuickTask, addSubtask, deleteSubtask, moods, setMood
  } = useStore();
  
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTopicId, setNewTopicId] = useState(topics[0]?.id ?? '');

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editTopicId, setEditTopicId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState<'' | 'low' | 'medium' | 'high'>('');
  const [newSub, setNewSub] = useState('');

  useEffect(() => {
    if (selectedTask) {
      setIsEditing(false);
      setEditTitle(selectedTask.title);
      setEditTopicId(selectedTask.topicId);
      setEditDueDate(selectedTask.dueDate || '');
      setEditNotes(selectedTask.notes || '');
      setEditPriority(selectedTask.priority || '');
      setNewSub('');
    }
  }, [selectedTask]);

  // Сортировка задач по приоритету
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
      if ((h.logs[dStr] ?? 0) > 0) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const shiftDay = (delta: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    navigate(`/planner/${d.toISOString().slice(0, 10)}`);
  };

  const handleAddTask = () => {
    if (!newTitle.trim() || !newTopicId) return;
    addQuickTask(newTopicId, newTitle.trim(), date);
    setNewTitle('');
    setShowAdd(false);
  };

  const handleSaveEdit = () => {
    if (!selectedTask) return;
    updateTask(selectedTask.id, {
      title: editTitle.trim(),
      topicId: editTopicId,
      dueDate: editDueDate || undefined,
      notes: editNotes.trim() || undefined,
      priority: editPriority || undefined,
    });
    setSelectedTask({
      ...selectedTask,
      title: editTitle.trim(),
      topicId: editTopicId,
      dueDate: editDueDate || undefined,
      notes: editNotes.trim() || undefined,
      priority: editPriority || undefined,
    });
    setIsEditing(false);
  };

  const handleAddSub = () => {
    if (!selectedTask || !newSub.trim()) return;
    addSubtask(selectedTask.id, newSub.trim());
    const updatedSubs = [...selectedTask.subtasks, { id: Date.now().toString(), title: newSub.trim(), done: false }];
    setSelectedTask({ ...selectedTask, subtasks: updatedSubs });
    setNewSub('');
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

      <div className="flex justify-between items-center mb-4 mt-2">
        <p className="text-xs font-bold text-muted uppercase tracking-wide">Настроение на день</p>
        <div className="flex gap-2">
          {(['sad', 'neutral', 'happy'] as const).map(m => (
            <button key={m} onClick={() => setMood(date, m)} className={`w-10 h-10 rounded-full text-xl neo-btn ${moods[date] === m ? 'neo-primary ring-2 ring-blue-400' : ''}`}>
              {m === 'sad' ? '😞' : m === 'neutral' ? '😐' : '😃'}
            </button>
          ))}
        </div>
      </div>

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Привычки</h2>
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
                    <div 
                      key={i} 
                      className="w-2.5 h-2.5 rounded-sm transition-colors duration-200"
                      style={{ 
                        backgroundColor: i < count ? c.hex : 'var(--bg-inset)',
                        border: `1px solid ${i < count ? c.hex : 'var(--border-color)'}`
                      }}
                    />
                  ))}
                  {count > maxSquares && <span className="text-[10px] text-muted ml-1">+{count - maxSquares}</span>}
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
          
          // Цвет и иконка приоритета
          let pColor = '';
          let pText = '';
          if (t.priority === 'high') { pColor = 'bg-red-500'; pText = '!!'; }
          if (t.priority === 'medium') { pColor = 'bg-yellow-500'; pText = '!'; }

          return (
            <div key={t.id} className="flex items-center gap-3 p-3 neo-raised cursor-pointer relative overflow-hidden" onClick={() => setSelectedTask(t)}>
              {t.priority && <div className={`absolute left-0 top-0 bottom-0 w-1 ${pColor}`} />}
              
              <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-center">
                <input type="checkbox" className="w-5 h-5 rounded accent-blue-600 cursor-pointer" onChange={() => toggleTask(t.id)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  {t.priority && <span className={`text-[10px] font-bold text-white px-1 rounded-sm ${pColor}`}>{pText}</span>}
                  <span className="text-sm font-medium text-main block truncate">{t.title}</span>
                </div>
                {t.subtasks.length > 0 && <span className="text-[10px] text-muted">{t.subtasks.filter((s: any) => s.done).length}/{t.subtasks.length} подзадач</span>}
              </div>
              {topic && <span className="text-[10px] font-bold px-2 py-1 rounded-md text-white shadow-sm shrink-0" style={{ backgroundColor: c.hex }}>{topic.name}</span>}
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
        onClick={() => setShowAdd(true)}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full neo-primary flex items-center justify-center text-2xl font-light shadow-xl z-40 transition-transform active:scale-95"
      >
        +
      </button>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4" onClick={() => setShowAdd(false)}>
          <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4 text-main">Новая задача на {formatDate(date)}</h3>
            <input 
              autoFocus 
              className="w-full neo-inset px-3 py-2 text-sm mb-3 bg-white dark:bg-slate-800" 
              placeholder="Название задачи..." 
              value={newTitle} 
              onChange={(e) => setNewTitle(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleAddTask()} 
            />
            <select className="w-full neo-inset px-3 py-2 text-sm mb-4 bg-white dark:bg-slate-800" value={newTopicId} onChange={(e) => setNewTopicId(e.target.value)}>
              <option value="">Выберите тему...</option>
              {topics.map((t: Topic) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <div className="flex gap-2">
              <button className="flex-1 neo-accent py-2 rounded-lg font-bold text-sm" onClick={handleAddTask}>Добавить</button>
              <button className="flex-1 neo-btn py-2 rounded-lg text-muted text-sm" onClick={() => setShowAdd(false)}>Отмена</button>
            </div>
          </div>
        </div>
      )}

      {selectedTask && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-end justify-center" onClick={() => setSelectedTask(null)}>
          <div className="neo-raised w-full max-w-md rounded-t-2xl p-5 max-h-[90vh] flex flex-col rounded-b-none border-b-0" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1 min-w-0">
                {isEditing ? (
                  <input className="w-full neo-inset px-2 py-1 text-lg font-bold bg-white dark:bg-slate-800" value={editTitle} onChange={e => setEditTitle(e.target.value)} />
                ) : (
                  <h2 className="text-lg font-bold text-main truncate">{selectedTask.title}</h2>
                )}
                <p className="text-xs text-muted mt-1">{selectedTask.dueDate ? `Дедлайн: ${formatDate(selectedTask.dueDate)}` : 'Без даты'}</p>
              </div>
              <button onClick={() => setSelectedTask(null)} className="neo-btn w-8 h-8 rounded-full flex items-center justify-center text-muted ml-2 shrink-0">&times;</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {!isEditing && (
                <div className="flex gap-2 flex-wrap">
                  <button className={`flex-1 py-2 rounded-lg text-sm font-medium ${selectedTask.done ? 'neo-btn text-green-600' : 'neo-primary'}`} onClick={() => { toggleTask(selectedTask.id); setSelectedTask(null); }}>
                    {selectedTask.done ? 'Вернуть в работу' : 'Выполнено'}
                  </button>
                  <button className="neo-btn px-3 py-2 text-sm font-medium text-main" onClick={() => setIsEditing(true)}>Изменить</button>
                  <button className="neo-btn px-3 py-2 text-red-500 rounded-lg text-sm" onClick={() => { deleteTask(selectedTask.id); setSelectedTask(null); }}>Удалить</button>
                </div>
              )}

              {isEditing && (
                <div className="neo-inset p-3 space-y-3 mb-2">
                  <div>
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Тема</label>
                    <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editTopicId} onChange={e => setEditTopicId(e.target.value)}>
                      {topics.map((t: Topic) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Дата (Дедлайн)</label>
                    <input type="date" className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editDueDate} onChange={e => setEditDueDate(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Приоритет</label>
                    <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editPriority} onChange={e => setEditPriority(e.target.value as any)}>
                      <option value="">Не указан</option>
                      <option value="high">🔴 Высокий</option>
                      <option value="medium">🟡 Средний</option>
                      <option value="low">🟢 Низкий</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Пометки / Описание</label>
                    <div className="flex gap-2 items-start">
                      <textarea className="flex-1 min-w-0 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" rows={3} value={editNotes} onChange={e => setEditNotes(e.target.value)} />
                      <VoiceInput onResult={(text: string) => setEditNotes(prev => prev ? prev + ' ' + text : text)} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 neo-accent py-2 rounded-lg text-sm" onClick={handleSaveEdit}>Сохранить</button>
                    <button className="flex-1 neo-btn py-2 rounded-lg text-sm text-muted" onClick={() => setIsEditing(false)}>Отмена</button>
                  </div>
                </div>
              )}

              {!isEditing && (
                <>
                  {selectedTask.priority && (
                    <div className="text-sm">
                      <span className="text-muted">Приоритет: </span>
                      <span className="font-bold">{selectedTask.priority === 'high' ? '🔴 Высокий' : selectedTask.priority === 'medium' ? '🟡 Средний' : '🟢 Низкий'}</span>
                    </div>
                  )}
                  
                  <div>
                    <p className="text-xs font-bold text-muted uppercase mb-2">Подзадачи</p>
                    <div className="space-y-1 mb-2">
                      {selectedTask.subtasks.map((st: any) => (
                        <div key={st.id} className="flex items-center gap-2 p-2 neo-inset rounded-md">
                          <input type="checkbox" checked={st.done} onChange={() => {
                            const updated = selectedTask.subtasks.map((s: any) => s.id === st.id ? { ...s, done: !s.done } : s);
                            updateTask(selectedTask.id, { subtasks: updated });
                            setSelectedTask({ ...selectedTask, subtasks: updated });
                          }} className="w-4 h-4 rounded accent-blue-600" />
                          <span className={`text-sm flex-1 ${st.done ? 'line-through text-muted' : 'text-main'}`}>{st.title}</span>
                          <button className="text-red-400 hover:text-red-600 text-[10px]" onClick={() => {
                            deleteSubtask(selectedTask.id, st.id);
                            setSelectedTask({ ...selectedTask, subtasks: selectedTask.subtasks.filter((s: any) => s.id !== st.id) });
                          }}>✕</button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-1">
                      <input className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" placeholder="+ новая подзадача" value={newSub} onChange={e => setNewSub(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddSub()} />
                      <button className="neo-btn px-3 text-lg rounded-md" onClick={handleAddSub}>+</button>
                    </div>
                  </div>

                  {selectedTask.notes && (
                    <div>
                      <p className="text-xs font-bold text-muted uppercase mb-2">Пометки</p>
                      <p className="text-sm text-main whitespace-pre-wrap neo-inset p-3">{selectedTask.notes}</p>
                    </div>
                  )}
                  
                  {selectedTask.attachments.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-muted uppercase mb-2">Фотографии</p>
                      <div className="flex gap-2 flex-wrap">
                        {selectedTask.attachments.map((a: any) => a.url && <img key={a.id} src={a.url} className="w-20 h-20 object-cover rounded-lg shadow-sm" />)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
