{(idea.comments || []).map((comment: any) =>import { useState } from 'react';
{(idea.comments || []).map((comment: any) =>import { useStore } from '../store/appStore';
{(idea.comments || []).map((comment: any) =>import { colorMap } from '../utils/colors';
{(idea.comments || []).map((comment: any) =>import type { Idea, ThemeColor } from '../store/types';
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>const statusStyle: Record<Idea['status'], { label: string; cls: string }> = {
{(idea.comments || []).map((comment: any) =>  success: { label: '✅ Получилось', cls: 'bg-green-600 text-white' },
{(idea.comments || []).map((comment: any) =>  fail:    { label: '❌ Не получилось', cls: 'bg-red-600 text-white' },
{(idea.comments || []).map((comment: any) =>  pending: { label: '⏳ В процессе', cls: 'bg-yellow-500 text-white' },
{(idea.comments || []).map((comment: any) =>};
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>export default function IdeaCard({ idea, color }: { idea: Idea; color: ThemeColor }) {
{(idea.comments || []).map((comment: any) =>  const { topics, updateIdea, deleteIdea, addIdeaPhoto, deleteIdeaPhoto, updateIdeaInfo, addIdeaComment, deleteIdeaComment } = useStore();
{(idea.comments || []).map((comment: any) =>  
{(idea.comments || []).map((comment: any) =>  const [open, setOpen] = useState(false);
{(idea.comments || []).map((comment: any) =>  const [isEditing, setIsEditing] = useState(false);
{(idea.comments || []).map((comment: any) =>  
{(idea.comments || []).map((comment: any) =>  // Стейты для редактирования
{(idea.comments || []).map((comment: any) =>  const [editTitle, setEditTitle] = useState(idea.title);
{(idea.comments || []).map((comment: any) =>  const [editDesc, setEditDesc] = useState(idea.description);
{(idea.comments || []).map((comment: any) =>  const [editTopicId, setEditTopicId] = useState(idea.topicId);
{(idea.comments || []).map((comment: any) =>  
{(idea.comments || []).map((comment: any) =>  // Стейт для нового комментария
{(idea.comments || []).map((comment: any) =>  const [newComment, setNewComment] = useState('');
{(idea.comments || []).map((comment: any) =>  
{(idea.comments || []).map((comment: any) =>  const c = colorMap[color];
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>  const fileToBase64 = (file: File) =>
{(idea.comments || []).map((comment: any) =>    new Promise<string>((res) => {
{(idea.comments || []).map((comment: any) =>      const r = new FileReader();
{(idea.comments || []).map((comment: any) =>      r.onload = () => res(r.result as string);
{(idea.comments || []).map((comment: any) =>      r.readAsDataURL(file);
{(idea.comments || []).map((comment: any) =>    });
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
{(idea.comments || []).map((comment: any) =>    const f = e.target.files?.[0];
{(idea.comments || []).map((comment: any) =>    if (!f) return;
{(idea.comments || []).map((comment: any) =>    addIdeaPhoto(idea.id, await fileToBase64(f));
{(idea.comments || []).map((comment: any) =>    e.target.value = '';
{(idea.comments || []).map((comment: any) =>  };
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>  const handleSaveInfo = () => {
{(idea.comments || []).map((comment: any) =>    if (!editTitle.trim()) return;
{(idea.comments || []).map((comment: any) =>    updateIdeaInfo(idea.id, editTitle.trim(), editDesc.trim(), editTopicId);
{(idea.comments || []).map((comment: any) =>    setIsEditing(false);
{(idea.comments || []).map((comment: any) =>  };
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>  const handleAddComment = () => {
{(idea.comments || []).map((comment: any) =>    if (!newComment.trim()) return;
{(idea.comments || []).map((comment: any) =>    addIdeaComment(idea.id, newComment.trim());
{(idea.comments || []).map((comment: any) =>    setNewComment('');
{(idea.comments || []).map((comment: any) =>  };
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>  return (
{(idea.comments || []).map((comment: any) =>    <div className={`border rounded-lg p-3 ${c.bg} ${c.border}`}>
{(idea.comments || []).map((comment: any) =>      {/* Заголовок карточки */}
{(idea.comments || []).map((comment: any) =>      <div className="flex items-center gap-2">
{(idea.comments || []).map((comment: any) =>        <span className={`flex-1 font-medium cursor-pointer ${c.text}`} onClick={() => setOpen((v) => !v)}>
{(idea.comments || []).map((comment: any) =>          {idea.title}
{(idea.comments || []).map((comment: any) =>        </span>
{(idea.comments || []).map((comment: any) =>        <span className={`text-xs px-2 py-0.5 rounded ${statusStyle[idea.status].cls}`}>
{(idea.comments || []).map((comment: any) =>          {statusStyle[idea.status].label}
{(idea.comments || []).map((comment: any) =>        </span>
{(idea.comments || []).map((comment: any) =>        <button className="text-red-600 text-sm" onClick={() => deleteIdea(idea.id)}>✕</button>
{(idea.comments || []).map((comment: any) =>      </div>
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>      {open && (
{(idea.comments || []).map((comment: any) =>        <div className="mt-3 space-y-4 text-sm">
{(idea.comments || []).map((comment: any) =>          
{(idea.comments || []).map((comment: any) =>          {/* Блок редактирования / просмотра */}
{(idea.comments || []).map((comment: any) =>          {isEditing ? (
{(idea.comments || []).map((comment: any) =>            <div className="space-y-2 bg-white dark:bg-slate-800 p-2 rounded border dark:border-slate-600">
{(idea.comments || []).map((comment: any) =>              <input className="w-full border rounded px-2 py-1" value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="Заголовок" />
{(idea.comments || []).map((comment: any) =>              <textarea className="w-full border rounded px-2 py-1" rows={3} value={editDesc} onChange={e => setEditDesc(e.target.value)} placeholder="Описание" />
{(idea.comments || []).map((comment: any) =>              <select className="w-full border rounded px-2 py-1" value={editTopicId} onChange={e => setEditTopicId(e.target.value)}>
{(idea.comments || []).map((comment: any) =>                {topics.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
{(idea.comments || []).map((comment: any) =>              </select>
{(idea.comments || []).map((comment: any) =>              <div className="flex gap-2">
{(idea.comments || []).map((comment: any) =>                <button className="bg-blue-600 text-white px-3 py-1 rounded text-xs" onClick={handleSaveInfo}>Сохранить</button>
{(idea.comments || []).map((comment: any) =>                <button className="px-3 py-1 border rounded text-xs" onClick={() => setIsEditing(false)}>Отмена</button>
{(idea.comments || []).map((comment: any) =>              </div>
{(idea.comments || []).map((comment: any) =>            </div>
{(idea.comments || []).map((comment: any) =>          ) : (
{(idea.comments || []).map((comment: any) =>            <div className="relative group">
{(idea.comments || []).map((comment: any) =>              <p className="whitespace-pre-wrap text-gray-700 dark:text-gray-300 pr-8">{idea.description || '— без описания —'}</p>
{(idea.comments || []).map((comment: any) =>              <button onClick={() => setIsEditing(true)} className="absolute top-0 right-0 text-blue-600 text-xs opacity-50 hover:opacity-100">
{(idea.comments || []).map((comment: any) =>                ✏️ Ред.
{(idea.comments || []).map((comment: any) =>              </button>
{(idea.comments || []).map((comment: any) =>            </div>
{(idea.comments || []).map((comment: any) =>          )}
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>          {/* Статусы */}
{(idea.comments || []).map((comment: any) =>          <div className="flex gap-1 flex-wrap">
{(idea.comments || []).map((comment: any) =>            {(Object.keys(statusStyle) as Idea['status'][]).map((st) => (
{(idea.comments || []).map((comment: any) =>              <button
{(idea.comments || []).map((comment: any) =>                key={st}
{(idea.comments || []).map((comment: any) =>                onClick={() => updateIdea(idea.id, { status: st })}
{(idea.comments || []).map((comment: any) =>                className={`text-xs px-2 py-1 rounded border ${idea.status === st ? statusStyle[st].cls : 'bg-white dark:bg-slate-700'}`}
{(idea.comments || []).map((comment: any) =>              >
{(idea.comments || []).map((comment: any) =>                {statusStyle[st].label}
{(idea.comments || []).map((comment: any) =>              </button>
{(idea.comments || []).map((comment: any) =>            ))}
{(idea.comments || []).map((comment: any) =>          </div>
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>          {/* Комментарии */}
{(idea.comments || []).map((comment: any) =>          <div className="bg-white dark:bg-slate-800 rounded border dark:border-slate-600 p-2">
{(idea.comments || []).map((comment: any) =>            <p className="font-semibold mb-2 text-xs text-gray-500 uppercase tracking-wide">Комментарии</p>
{(idea.comments || []).map((comment: any) =>            
{(idea.comments || []).map((comment: any) =>            <div className="space-y-3 mb-3 max-h-48 overflow-y-auto pr-1">
{(idea.comments || []).map((comment: any) =>              {(idea.comments || []).length === 0 && <p className="text-xs text-gray-400">Пока нет комментариев</p>}
{(idea.comments || []).map((comment: any) =>              {(idea.comments || []).map((comment) => (
{(idea.comments || []).map((comment: any) =>                <div key={comment.id} className="border-l-2 border-gray-300 dark:border-slate-500 pl-2">
{(idea.comments || []).map((comment: any) =>                  <p className="text-gray-800 dark:text-gray-200">{comment.text}</p>
{(idea.comments || []).map((comment: any) =>                  <div className="flex justify-between items-center mt-0.5">
{(idea.comments || []).map((comment: any) =>                    <span className="text-[10px] text-gray-400">{comment.date}</span>
{(idea.comments || []).map((comment: any) =>                    <button onClick={() => deleteIdeaComment(idea.id, comment.id)} className="text-red-400 hover:text-red-600 text-[10px]">Удалить</button>
{(idea.comments || []).map((comment: any) =>                  </div>
{(idea.comments || []).map((comment: any) =>                </div>
{(idea.comments || []).map((comment: any) =>              ))}
{(idea.comments || []).map((comment: any) =>            </div>
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>            <div className="flex gap-1">
{(idea.comments || []).map((comment: any) =>              <input 
{(idea.comments || []).map((comment: any) =>                className="flex-1 border rounded px-2 py-1 text-xs" 
{(idea.comments || []).map((comment: any) =>                placeholder="Добавить комментарий..." 
{(idea.comments || []).map((comment: any) =>                value={newComment}
{(idea.comments || []).map((comment: any) =>                onChange={e => setNewComment(e.target.value)}
{(idea.comments || []).map((comment: any) =>                onKeyDown={e => e.key === 'Enter' && handleAddComment()}
{(idea.comments || []).map((comment: any) =>              />
{(idea.comments || []).map((comment: any) =>              <button className="bg-gray-800 text-white px-2 rounded text-xs" onClick={handleAddComment}>OK</button>
{(idea.comments || []).map((comment: any) =>            </div>
{(idea.comments || []).map((comment: any) =>          </div>
{(idea.comments || []).map((comment: any) =>
{(idea.comments || []).map((comment: any) =>          {/* Фотографии */}
{(idea.comments || []).map((comment: any) =>          <div>
{(idea.comments || []).map((comment: any) =>            <p className="font-semibold mb-1 text-xs text-gray-500 uppercase tracking-wide">Фотографии</p>
{(idea.comments || []).map((comment: any) =>            <div className="flex gap-2 flex-wrap">
{(idea.comments || []).map((comment: any) =>              {idea.photos.map((url, idx) => (
{(idea.comments || []).map((comment: any) =>                <div key={idx} className="relative">
{(idea.comments || []).map((comment: any) =>                  <img src={url} className="w-16 h-16 object-cover rounded" />
{(idea.comments || []).map((comment: any) =>                  <button className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] rounded-full w-4 h-4" onClick={() => deleteIdeaPhoto(idea.id, idx)}>✕</button>
{(idea.comments || []).map((comment: any) =>                </div>
{(idea.comments || []).map((comment: any) =>              ))}
{(idea.comments || []).map((comment: any) =>            </div>
{(idea.comments || []).map((comment: any) =>            <label className="inline-block mt-1 text-blue-600 text-xs cursor-pointer">
{(idea.comments || []).map((comment: any) =>              + добавить фото
{(idea.comments || []).map((comment: any) =>              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
{(idea.comments || []).map((comment: any) =>            </label>
{(idea.comments || []).map((comment: any) =>          </div>
{(idea.comments || []).map((comment: any) =>        </div>
{(idea.comments || []).map((comment: any) =>      )}
{(idea.comments || []).map((comment: any) =>    </div>
{(idea.comments || []).map((comment: any) =>  );
{(idea.comments || []).map((comment: any) =>}
