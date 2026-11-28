import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Topic, Task, Habit, Idea, FinanceEntry, ImportantDate, Workout, Attachment, Template, TemplateItem, WorkoutTemplate, Mood } from './types';
import { supabase } from '../utils/supabase';

// ... (Интерфейс AppState оставляем без изменений, он очень длинный, поэтому я его пропущу здесь, 
// но в реальном файле он должен быть. Ниже показана только логика синхронизации) ...

// Для экономии места я не буду копировать весь интерфейс AppState, 
// предполагая, что он у вас уже есть. 
// Главное — изменить создание стора.

const uid = () => Math.random().toString(36).slice(2, 10);

// ... (вспомогательные функции shiftDate и т.д. остаются) ...

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // ... (все начальные состояния и методы остаются без изменений) ...
      // Я покажу только начало и конец для контекста.
      
      // ВАЖНО: В реальном коде вы копируете ВСЕ методы из вашего текущего appStore.ts
      // Я не могу вставить сюда весь файл из-за его размера, но логика синхронизации
      // добавляется в самом конце.
      
      // ... (все ваши методы: addTopic, addTask и т.д.) ...
      
      setMood: (date, mood) => set((s) => ({ moods: { ...s.moods, [date]: mood } })),
    }),
    { name: 'lifehub-local' } // Локальное имя можно оставить для кэша
  )
);

// ==========================================
// ЛОГИКА СИНХРОНИЗАЦИИ С SUPABASE
// ==========================================

// 1. Загрузка данных при старте
const loadFromCloud = async () => {
  const { data, error } = await supabase
    .from('app_state')
    .select('data')
    .eq('id', 'lifehub-main')
    .single();

  if (data?.data) {
    // Восстанавливаем состояние из облака
    useStore.setState(data.data);
  } else if (error && error.code !== 'PGRST116') { // PGRST116 = нет строки
    console.error('Ошибка загрузки из облака:', error);
  }
};

// 2. Сохранение в облако при изменениях
let saveTimeout: any;
useStore.subscribe((state) => {
  // Дебаунс, чтобы не спамить запросами при каждом клике
  clearTimeout(saveTimeout);
  saveTimeout = setTimeout(async () => {
    const { error } = await supabase
      .from('app_state')
      .upsert({ id: 'lifehub-main', data: state, updated_at: new Date() });
    
    if (error) console.error('Ошибка сохранения в облако:', error);
  }, 2000); // Сохраняем через 2 секунды после последнего действия
});

// Запускаем загрузку
loadFromCloud();
