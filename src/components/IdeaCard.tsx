import { useState } from 'react';
import { useStore } from '../store/appStore';
import { colorMap } from '../utils/colors';
import { compressImage } from '../utils/imageUtils';
import type { Idea, ThemeColor } from '../store/types';

const statusStyle: Record<Idea['status'], { label: string; cls: string }> = {
  success: { label: '✅ Получилось', cls: 'bg-green-600 text-white' },
  fail:    { label: '❌ Не получилось', cls: 'bg-red-600 text-white' },
  pending: { label: '⏳ В процессе', cls: 'bg-yellow-500 text-white' },
};

export default function IdeaCard({ idea, color }: { idea: Idea; color: ThemeColor }) {
  const { topics, tasks, updateIdea, deleteIdea, addIdeaPhoto, deleteIdeaPhoto, updateIdeaInfo, addIdeaComment, deleteIdeaComment, addTask, archiveIdea } = useStore();
  
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(idea.title);
  const [editDesc, setEditDesc] = useState(idea.description);
  const [editTopicId, setEditTopicId] = useState(idea.topicId);
  const [newComment, setNewComment] = useState('');
  const [commentPhotos, setCommentPhotos] = useState<string[]>([]);
  
  const c = colorMap[color];

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    addIdeaPhoto(idea.id, await compressImage(f));
    e.target.value = '';
  };

  const onCommentFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setCommentPhotos([...commentPhotos, await compressImage(f)]);
    e.target.value = '';
  };

  const handleSaveInfo = () => {
    if (!editTitle.trim()) return;
    updateIdeaInfo(idea.id, editTitle.trim(), editDesc.trim(), editTopicId);
    setIsEditing(false);
  };

  const handleAddComment = () => {
    if (!newComment.trim() && commentPhotos.length === 0) return;
    addIdeaComment(idea.id, newComment.trim(), commentPhotos);
    setNewComment('');
    setCommentPhotos([]);
  };

  const createTaskFromIdea = (e: React.MouseEvent) => {
    e.stopPropagation();
    addTask({
      topicId: idea.topicId,
      title: idea.title,
      done: false,
      notes: idea.description,
      subtasks: [],
      attachments: [],
    });
    updateIdea(idea.id, { taskId: 'created' });
  };

  const linkedTask = idea.taskId ? tasks.find(t => t.title === idea.title) : null;
  const taskStatus = linkedTask ? (linkedTask.done ? '✅ Выполнена' : '⏳ В работе') : null;

  return (
    <div className={`border rounded-lg p-3 ${c.bg} ${c.border}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`flex-1 font-medium cursor-pointer ${c.text}`} onClick={() => setOpen((v) => !v)}>
          {idea.title}
        </span>
        <span className={`text-xs px-2 py-0.5 rounded ${statusStyle[idea.status].cls}`}>
          {statusStyle[idea.status].label}
        </span>
        {taskStatus && <span className="text-[10px] text-muted">{taskStatus}</span>}
        {idea.reminderDate && <span className="text-[10px] text-purple-500">🔔 {idea.reminderDate}</span>}
        {!idea.taskId ? (
          <button className="text-blue-600 text-xs px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 rounded" onClick={createTaskFromIdea}>+ Задача</button>
        ) : (
          <span className="text-[10px] text-green-600 font-bold">✅ В задачах</span>
        )}
        <button className="text-muted text-xs" onClick={() => archiveIdea(idea.id, !idea.archived)}>{idea.archived ? '📤' : '📥'}</button>
        <button className="text-red-600 text-sm" onClick={() => deleteIdea(idea.id)}>✕</button>
      </div>

      {open && (
        <div className="mt-3 space-y-4 text-sm">
          {isEditing ? (
            <div className="space-y-2 bg-white dark:bg-slate-800 p-2 rounded border dark:border-slate-600">
              <input className="w-full border rounded px-2 py-1" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Заголовок" />
              <textarea className="w-full border rounded px-2 py-1" rows={3} value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Описание" />
              <select className="w-full border rounded px-2 py-1" value={editTopicId} onChange={e => setEditTopicId(e.target.value)}>
                {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <div className="flex gap-2">
                <button className="bg-blue-600 text-white px-3 py-1 rounded text-xs" onClick={handleSaveInfo}>Сохранить</button>
                <button className="px-3 py-1 border rounded text-xs" onClick={() => setIsEditing(false)}>Отмена</button>
              </div>
            </div>
          ) : (
            <div className="relative group">
              <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 pr-8">{idea.description || '— без описания —'}</p>
              <button onClick={() => setIsEditing(true)} className="absolute top-0 right-0 text-blue-600 text-xs opacity-50 hover:opacity-100">✏️ Ред.</button>
            </div>
          )}

          <div className="flex gap-2">
            <input type="date" className="neo-inset px-2 py-1 text-xs" value={idea.reminderDate || ''} onChange={e => updateIdea(idea.id, { reminderDate: e.target.value || undefined })} />
            <span className="text-[10px] text-muted self-center">Напомнить</span>
          </div>

          <div className="flex gap-1 flex-wrap">
            {(Object.keys(statusStyle) as Idea['status'][]).map((st) => (
              <button key={st} onClick={() => { updateIdea(idea.id, { status: st }); }} className={`text-xs px-2 py-1 rounded border ${idea.status === st ? statusStyle[st].cls : 'bg-white dark:bg-slate-700'}`}>
                {statusStyle[st].label}
              </button>
            ))}
          </div>

          {/* История изменений */}
          {(idea.history || []).length > 0 && (
            <div className="bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-600 p-2">
              <p className="font-semibold mb-1 text-xs text-gray-500 uppercase">История</p>
              {(idea.history || []).slice(-5).map((h, i) => (
                <div key={i} className="text-[10px] text-muted">{h.date} — {h.text}</div>
              ))}
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded border dark:border-slate-600 p-2">
            <p className="font-semibold mb-2 text-xs text-gray-500 uppercase tracking-wide">Комментарии</p>
            <div className="space-y-3 mb-3 max-h-48 overflow-y-auto pr-1">
              {(idea.comments || []).length === 0 && <p className="text-xs text-gray-400">Пока нет комментариев</p>}
              {(idea.comments || []).map((comment: any) => (
                <div key={comment.id} className="border-l-2 border-gray-300 dark:border-slate-500 pl-2">
                  <p className="text-gray-800 dark:text-gray-200">{comment.text}</p>
                  {comment.photos && comment.photos.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {comment.photos.map((url: string, i: number) => <img key={i} src={url} className="w-12 h-12 object-cover rounded" />)}
                    </div>
                  )}
                  <div className="flex justify-between items-center mt-0.5">
                    <span className="text-[10px] text-gray-400">{comment.date}</span>
                    <button onClick={() => deleteIdeaComment(idea.id, comment.id)} className="text-red-400 hover:text-red-600 text-[10px]">Удалить</button>
                  </div>
                </div>
              ))}
            </div>
            {commentPhotos.length > 0 && (
              <div className="flex gap-1 mb-2">
                {commentPhotos.map((url, i) => (
                  <div key={i} className="relative">
                    <img src={url} className="w-10 h-10 object-cover rounded" />
                    <button onClick={() => setCommentPhotos(commentPhotos.filter((_, idx) => idx !== i))} className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] rounded-full w-3 h-3">✕</button>
                  </div>
                ))}
              </div>
            )}
            <div className="flex gap-1">
              <input className="flex-1 border rounded px-2 py-1 text-xs" placeholder="Комментарий..." value={newComment} onChange={e => setNewComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddComment()} />
              <label className="text-blue-600 text-xs cursor-pointer px-2 flex items-center">📷<input type="file" accept="image/*" className="hidden" onChange={onCommentFile} /></label>
              <button className="bg-gray-800 text-white px-2 rounded text-xs" onClick={handleAddComment}>OK</button>
            </div>
          </div>

          <div>
            <p className="font-semibold mb-1 text-xs text-gray-500 uppercase tracking-wide">Фотографии</p>
            <div className="flex gap-2 flex-wrap">
              {idea.photos.map((url, idx) => (
                <div key={idx} className="relative">
                  <img src={url} className="w-16 h-16 object-cover rounded" />
                  <button className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] rounded-full w-4 h-4" onClick={() => deleteIdeaPhoto(idea.id, idx)}>✕</button>
                </div>
              ))}
            </div>
            <label className="inline-block mt-1 text-blue-600 text-xs cursor-pointer">
              + добавить фото
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
