import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import type { Task, Habit, Workout, Topic, ThemeColor, Subtask, ImportantDate } from '../store/types';
import { formatDate } from '../utils/formatDate';
import ProgressBar from '../components/ProgressBar';
import VoiceInput from '../components/VoiceInput';

const today = () => new Date().toISOString().slice(0, 10);
const priorityVal: Record<string, number> = { high: 3, medium: 2, low: 1, '': 0 };

const slotConfig: Record<string, { label: string, color: string, bg: string, text: string }> = {
  morning: { label: 'Утро', color: '#f59e0b', bg: 'bg-amber-100', text: 'text-amber-700' },
  day: { label: 'День', color: '#3b82f6', bg: 'bg-blue-100', text: 'text-blue-700' },
  evening: { label: 'Вечер', color: '#8b5cf6', bg: 'bg-purple-100', text: 'text-purple-700' },
};

export default function Planner() {
  const { date: urlDate } = useParams();
  const navigate = useNavigate();
  const date = urlDate ?? today();

  const { 
    topics, tasks, toggleTask, habits, logHabit, workouts, toggleWorkout, 
    updateTask, deleteTask, addTaskWithEndDate, toggleSubtask, dates
  } = useStore();
  
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
  const [taskFilter, setTaskFilter] = useState<'active' | 'done'>('active');

  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [editTitle, setEditTitle] = useState('');
  const [editTopicId, setEditTopicId] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editPriority, setEditPriority] = useState<'' | 'low' | 'medium' | 'high'>('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editAllDay, setEditAllDay] = useState(false);
  const [editRecurrence, setEditRecurrence] = useState<Task['recurrence']>('none');
  const [editLocation, setEditLocation] = useState('');
  const [formSubtasks, setFormSubtasks] = useState<Subtask[]>([]);
  const [newSub, setNewSub] = useState('');

  const dayTasks = tasks
    .filter((t: Task) => {
      if (!t.dueDate && !t.endDate) return true; 
      if (t.dueDate === date) return true; 
      if (t.dueDate && t.endDate && date >= t.dueDate && date <= t.endDate) return true;
      return false;
    })
    .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i)
    .sort((a: Task, b: Task) => priorityVal[b.priority || ''] - priorityVal[a.priority || '']);

  const dayWorkouts = workouts.filter((w: Workout) => w.date === date);
  const visibleTasks = dayTasks.filter((t: Task) => taskFilter === 'active' ? !t.done : t.done);
  const activeWorkouts = dayWorkouts.filter((w: Workout) => !w.done);
  const dayReminders = dates.filter((d: ImportantDate) => d.date === date);

  const getStreak = (h: Habit) => {
    let streak = 0;
    let d = new Date(date);
    while (true) {
      const dStr = d.toISOString().slice(0, 10);
      if ((h.logs[dStr] ?? 0) > 0) { streak++; d.setDate(d.getDate() - 1); } else break;
    }
    return streak;
  };

  const shiftDay = (delta: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    navigate(`/planner/${d.toISOString().slice(0, 10)}`);
  };

  const toggleSelectTask = (id: string) => {
    setSelectedTasks(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const deleteSelected = () => {
    if (confirm(`Удалить ${selectedTasks.length} задач?`)) {
      selectedTasks.forEach(id => deleteTask(id));
      setSelectedTasks([]);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setEditTitle('');
    setEditTopicId(topics[0]?.id || '');
    setEditDueDate(date);
    setEditEndDate(date);
    setEditNotes('');
    setEditPriority('');
    setEditStartTime('');
    setEditEndTime('');
    setEditAllDay(false);
    setEditRecurrence('none');
    setEditLocation('');
    setFormSubtasks([]);
    setNewSub('');
    setShowAdd(true);
  };

  const openEditModal = (e: React.MouseEvent, t: Task) => {
    e.stopPropagation();
    setEditingId(t.id);
    setEditTitle(t.title);
    setEditTopicId(t.topicId);
    setEditDueDate(t.dueDate || '');
    setEditEndDate(t.endDate || t.dueDate || '');
    setEditNotes(t.notes || '');
    setEditPriority(t.priority || '');
    setEditStartTime(t.startTime || '');
    setEditEndTime(t.endTime || '');
    setEditAllDay(t.allDay || false);
    setEditRecurrence(t.recurrence || 'none');
    setEditLocation(t.location || '');
    setFormSubtasks(t.subtasks || []);
    setNewSub('');
    setShowAdd(true);
  };

  const handleSaveTask = () => {
    if (!editTitle.trim() || !editTopicId) return;
    const taskData = {
      title: editTitle.trim(), topicId: editTopicId, 
      dueDate: editDueDate || undefined,
      endDate: editEndDate || undefined,
      notes: editNotes.trim() || undefined, priority: editPriority || undefined,
      startTime: editStartTime || undefined, endTime: editEndTime || undefined,
      allDay: editAllDay, recurrence: editRecurrence, location: editLocation.trim() || undefined,
      subtasks: formSubtasks,
      attachments: [],
    };

    if (editingId) {
      updateTask(editingId, taskData);
    } else {
      addTaskWithEndDate({ ...taskData, done: false });
    }
    setShowAdd(false);
    setEditingId(null);
  };

  const handleDuplicate = () => {
    if (!editTitle.trim() || !editTopicId) return;
    const taskData = {
      title: editTitle.trim(), topicId: editTopicId, 
      dueDate: editDueDate || undefined,
      endDate: editEndDate || undefined,
      notes: editNotes.trim() || undefined, priority: editPriority || undefined,
      startTime: editStartTime || undefined, endTime: editEndTime || undefined,
      allDay: editAllDay, recurrence: editRecurrence, location: editLocation.trim() || undefined,
      subtasks: formSubtasks,
      attachments: [],
      done: false,
    };
    addTaskWithEndDate(taskData);
    setShowAdd(false);
  };

  const handlePostpone = () => {
    if (!editingId || !editDueDate) return;
    const d = new Date(editDueDate);
    d.setDate(d.getDate() + 1);
    updateTask(editingId, { dueDate: d.toISOString().slice(0, 10) });
    setShowAdd(false);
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

      {dayReminders.length > 0 && (
        <div className="mb-4">
          <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide text-orange-500">Напоминания</h2>
          <div className="space-y-1">
            {dayReminders.map(r => (
              <div key={r.id} className="flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg text-sm">
                <span>🔔</span>
                <span className="font-medium text-orange-700 dark:text-orange-300">{r.title}</span>
                {r.note && <span className="text-xs text-orange-600/70 ml-auto truncate">{r.note}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide mt-4">Привычки</h2>
      <div className="space-y-2 mb-6">
        {habits.map((h: Habit) => {
          const c = colorMap[h.color as ThemeColor];
          const count = h.logs[date] ?? 0;
          const streak = getStreak(h);
          const maxSquares = h.dailyTarget > 1 ? h.dailyTarget : 5;
          const minutes = count * 30;
          const timeStr = minutes >= 60
            ? `${Math.floor(minutes / 60)} ч${minutes % 60 > 0 ? ` ${minutes % 60} мин` : ''}`
            : `${minutes} мин`;
          return (
            <div key={h.id} className="flex items-center gap-2 p-2 neo-raised">
              <div className="flex-1 min-w-0">
                <span className="font-medium text-sm block truncate" style={{ color: c.hex }}>{h.name}</span>
                <span className="text-[10px] text-orange-500 font-bold block">🔥 {streak} дн. подряд | {timeStr}</span>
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

      <div className="flex gap-1 mb-2 neo-inset p-1 rounded-lg">
        <button onClick={() => setTaskFilter('active')} className={`flex-1 py-1 text-xs font-bold rounded ${taskFilter === 'active' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-muted'}`}>Активные</button>
        <button onClick={() => setTaskFilter('done')} className={`flex-1 py-1 text-xs font-bold rounded ${taskFilter === 'done' ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-muted'}`}>Выполненные</button>
      </div>

      <div className="flex justify-between items-center mb-2">
        <h2 className="font-bold text-sm text-main uppercase tracking-wide">Задачи ({visibleTasks.length})</h2>
        {visibleTasks.length > 0 && (
          <button onClick={() => setSelectedTasks(selectedTasks.length === visibleTasks.length ? [] : visibleTasks.map(t => t.id))} className="text-[10px] neo-btn px-2 py-1 text-muted">
            {selectedTasks.length > 0 ? 'Отменить' : 'Выбрать все'}
          </button>
        )}
      </div>

      {selectedTasks.length > 0 && (
        <div className="mb-3">
          <button className="w-full bg-red-500 text-white py-2 rounded-lg text-sm font-bold" onClick={deleteSelected}>
            Удалить выбранные ({selectedTasks.length})
          </button>
        </div>
      )}

      <div className="space-y-4 mb-6">
        {topics.map(topic => {
          const topicTasks = visibleTasks.filter(t => t.topicId === topic.id);
          if (topicTasks.length === 0) return null;
          return (
            <div key={topic.id}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: colorMap[topic.color as ThemeColor].hex }} />
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: colorMap[topic.color as ThemeColor].hex }}>{topic.name}</span>
              </div>
              <div className="space-y-2">
                {topicTasks.map(t => {
                  const totalSubs = t.subtasks?.length || 0;
                  const doneSubs = t.subtasks?.filter(s => s.done).length || 0;
                  const isExpanded = expandedTask === t.id;
                  const isSelected = selectedTasks.includes(t.id);
                  let pColor = ''; let pText = '';
                  if (t.priority === 'high') { pColor = 'bg-red-500'; pText = '!!'; }
                  if (t.priority === 'medium') { pColor = 'bg-yellow-500'; pText = '!'; }
                  return (
                    <div key={t.id} className={`flex flex-col neo-raised overflow-hidden relative ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
                      {t.priority && <div className={`absolute left-0 top-0 bottom-0 w-1 ${pColor}`} />}
                      <div className="flex items-center gap-2 p-3 cursor-pointer" onClick={() => setExpandedTask(isExpanded ? null : t.id)}>
                        <input type="checkbox" checked={isSelected} onChange={() => toggleSelectTask(t.id)} className="w-4 h-4 rounded accent-blue-600" onClick={e => e.stopPropagation()} />
                        <div onClick={(e) => { e.stopPropagation(); toggleTask(t.id); }}><input type="checkbox" className="w-5 h-5 rounded accent-blue-600 cursor-pointer" /></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1">
                            {t.priority && <span className={`text-[10px] font-bold text-white px-1 rounded-sm ${pColor}`}>{pText}</span>}
                            <span className="text-sm font-medium text-main block truncate">{t.title}</span>
                          </div>
                          <div className="text-[10px] text-muted flex flex-wrap gap-2 mt-0.5">
                            {t.allDay ? <span>Весь день</span> : t.startTime ? <span>⏰ {t.startTime}{t.endTime ? `-${t.endTime}` : ''}</span> : null}
                            {t.location && <span className="truncate">📍 {t.location}</span>}
                          </div>
                        </div>
                        <button onClick={(e) => openEditModal(e, t)} className="text-muted hover:text-blue-500 w-8 h-8 flex items-center justify-center neo-btn rounded-md shrink-0">⚙️</button>
                      </div>
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 bg-gray-50 dark:bg-slate-800/50 border-t dark:border-slate-700">
                          {t.notes && <p className="text-xs text-muted italic mb-2 pb-2 border-b dark:border-slate-700">{t.notes}</p>}
                          {totalSubs > 0 && (
                            <>
                              <div className="flex justify-between text-[10px] text-muted mb-1"><span>Подзадачи</span><span>{doneSubs}/{totalSubs}</span></div>
                              <div className="w-full h-1.5 neo-inset rounded-full overflow-hidden mb-2"><div className="h-full bg-blue-500" style={{ width: `${(doneSubs/totalSubs)*100}%` }} /></div>
                              {t.subtasks.map(st => (
                                <div key={st.id} className="flex items-center justify-between py-1">
                                  <div className="flex items-center gap-2">
                                    <input type="checkbox" checked={st.done} onChange={() => toggleSubtask(t.id, st.id, date)} className="w-4 h-4 rounded accent-blue-600" />
                                    <span className={`text-xs ${st.done ? 'line-through text-muted' : 'text-main'}`}>{st.title}</span>
                                  </div>
                                  {st.done && st.completedDate && <span className="text-[9px] text-muted">{formatDate(st.completedDate)}</span>}
                                </div>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {visibleTasks.length === 0 && <p className="text-muted text-xs text-center py-4">{taskFilter === 'active' ? 'Активных задач нет' : 'Выполненных задач нет'}</p>}
      </div>

      <h2 className="font-bold text-sm mb-2 text-main uppercase tracking-wide">Тренировки ({activeWorkouts.length})</h2>
      <div className="space-y-2 mb-6">
        {activeWorkouts.map((w: Workout) => {
          const sc = slotConfig[w.slot] || slotConfig.day;
          return (
            <div key={w.id} className="flex items-center gap-3 p-3 neo-raised border-l-4" style={{ borderLeftColor: sc.color }}>
              <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-center">
                <input type="checkbox" className="w-5 h-5 rounded cursor-pointer" style={{ accentColor: sc.color }} onChange={() => toggleWorkout(w.id)} />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium text-main block truncate">{w.plan}</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-md shrink-0 ${sc.bg} ${sc.text}`}>{sc.label}</span>
            </div>
          );
        })}
        {activeWorkouts.length === 0 && <p className="text-muted text-xs text-center py-2">Тренировок нет</p>}
      </div>

      <button onClick={openAddModal} className="fixed bottom-24 right-4 w-14 h-14 rounded-full neo-primary flex items-center justify-center text-2xl font-light shadow-xl z-40 transition-transform active:scale-95">+</button>

      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-end justify-center" onClick={() => setShowAdd(false)}>
          <div className="neo-raised w-full max-w-md rounded-t-2xl p-5 max-h-[90vh] flex flex-col rounded-b-none border-b-0" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-main">{editingId ? 'Редактировать задачу' : 'Новая задача'}</h3>
              <button onClick={() => setShowAdd(false)} className="neo-btn w-8 h-8 rounded-full flex items-center justify-center text-muted">&times;</button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="neo-inset p-3 space-y-3">
                <input className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800 font-bold" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Название" autoFocus />
                <div className="flex gap-2">
                  <select className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editTopicId} onChange={e => setEditTopicId(e.target.value)}>
                    {topics.map((t: Topic) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Дата начала</label>
                    <input type="date" className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editDueDate} onChange={e => setEditDueDate(e.target.value)} />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-muted uppercase mb-1 block">Дата окончания</label>
                    <input type="date" className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editEndDate} onChange={e => setEditEndDate(e.target.value)} />
                  </div>
                </div>

                <div className="flex gap-2 items-center">
                  <label className="text-xs flex items-center gap-1"><input type="checkbox" checked={editAllDay} onChange={e => setEditAllDay(e.target.checked)} /> Весь день</label>
                  {!editAllDay && (
                    <>
                      <input type="time" className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editStartTime} onChange={e => setEditStartTime(e.target.value)} />
                      <input type="time" className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editEndTime} onChange={e => setEditEndTime(e.target.value)} />
                    </>
                  )}
                </div>

                <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editRecurrence} onChange={e => setEditRecurrence(e.target.value as any)}>
                  <option value="none">Без повтора</option>
                  <option value="daily">Каждый день</option>
                  <option value="weekly">Каждую неделю</option>
                  <option value="monthly">Каждый месяц</option>
                  <option value="yearly">Каждый год</option>
                </select>

                <input className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editLocation} onChange={e => setEditLocation(e.target.value)} placeholder="📍 Место / Адрес" />
                <select className="w-full neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" value={editPriority} onChange={e => setEditPriority(e.target.value as any)}>
                  <option value="">Приоритет: не указан</option>
                  <option value="high">🔴 Высокий</option>
                  <option value="medium">🟡 Средний</option>
                  <option value="low">🟢 Низкий</option>
                </select>
                <div className="flex gap-2 items-start">
                  <textarea className="flex-1 min-w-0 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" rows={2} value={editNotes} onChange={e => setEditNotes(e.target.value)} placeholder="Описание" />
                  <VoiceInput onResult={(text: string) => setEditNotes(prev => prev ? prev + ' ' + text : text)} />
                </div>
              </div>

              <div className="neo-inset p-3">
                <p className="text-xs font-bold text-muted uppercase mb-2">Подзадачи</p>
                <div className="space-y-1 mb-2">
                  {formSubtasks.map(st => (
                    <div key={st.id} className="flex items-center gap-2 p-2 bg-white dark:bg-slate-800 rounded-md border dark:border-slate-600">
                      <input type="checkbox" checked={st.done} onChange={() => setFormSubtasks(formSubtasks.map(s => s.id === st.id ? { ...s, done: !s.done } : s))} className="w-4 h-4 rounded accent-blue-600" />
                      <span className={`text-sm flex-1 ${st.done ? 'line-through text-muted' : 'text-main'}`}>{st.title}</span>
                      <button className="text-red-400 hover:text-red-600 text-xs" onClick={() => setFormSubtasks(formSubtasks.filter(s => s.id !== st.id))}>✕</button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input className="flex-1 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-800" placeholder="+ новая подзадача" value={newSub} onChange={e => setNewSub(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && newSub.trim()) { setFormSubtasks([...formSubtasks, { id: Date.now().toString(), title: newSub.trim(), done: false }]); setNewSub(''); } }} />
                  <button className="neo-btn px-3 text-lg rounded-md" onClick={() => { if(newSub.trim()) { setFormSubtasks([...formSubtasks, { id: Date.now().toString(), title: newSub.trim(), done: false }]); setNewSub(''); } }}>+</button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex gap-2 shrink-0 flex-wrap">
              <button className="flex-1 neo-accent py-2 rounded-lg text-sm font-bold" onClick={handleSaveTask}>Сохранить</button>
              {editingId && (
                <>
                  <button className="px-3 neo-btn text-red-500 rounded-lg text-sm" onClick={() => { deleteTask(editingId); setShowAdd(false); }}>Удалить</button>
                  <button className="px-3 neo-btn text-blue-500 rounded-lg text-sm" onClick={handleDuplicate}>📋 Копия</button>
                  <button className="px-3 neo-btn text-orange-500 rounded-lg text-sm" onClick={handlePostpone}>⏩ +1</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
