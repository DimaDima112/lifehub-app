import { useState } from 'react';
import { useStore } from '../store/appStore';
import VoiceInput from '../components/VoiceInput';
import { toast } from 'sonner';

export default function Shopping() {
  const { shoppingList, addShoppingItem, toggleShoppingItem, deleteShoppingItem, clearShoppingList } = useStore();
  const [input, setInput] = useState('');

  const handleAdd = (text: string) => {
    if (!text.trim()) return;
    // Можно разделять по запятым, если надиктовали "молоко, хлеб, яйца"
    text.split(',').forEach(item => {
      if (item.trim()) addShoppingItem(item.trim());
    });
    setInput('');
    toast.success('Добавлено');
  };

  return (
    <div className="p-4 pb-24">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-main tracking-tight">Список покупок</h1>
        {shoppingList.length > 0 && (
          <button onClick={() => { if(confirm('Очистить весь список?')) clearShoppingList(); }} className="text-xs text-red-500 font-bold">Очистить</button>
        )}
      </div>

      <div className="flex gap-2 mb-6">
        <input 
          className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" 
          placeholder="Что купить? (через запятую)" 
          value={input} 
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd(input)}
        />
        <VoiceInput onResult={(text: string) => { setInput(text); handleAdd(text); }} />
        <button className="neo-accent px-4 rounded-lg" onClick={() => handleAdd(input)}>+</button>
      </div>

      <div className="space-y-2">
        {shoppingList.map(item => (
          <div key={item.id} className="flex items-center gap-3 p-3 neo-raised">
            <input 
              type="checkbox" 
              checked={item.done} 
              onChange={() => toggleShoppingItem(item.id)} 
              className="w-5 h-5 rounded accent-blue-600 cursor-pointer" 
            />
            <span className={`flex-1 text-sm ${item.done ? 'line-through text-muted' : 'text-main font-medium'}`}>{item.name}</span>
            <button onClick={() => deleteShoppingItem(item.id)} className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn">✕</button>
          </div>
        ))}
        {shoppingList.length === 0 && <p className="text-muted text-sm text-center py-4">Список пуст. Надиктуйте или введите покупки.</p>}
      </div>
    </div>
  );
}
