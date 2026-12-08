import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Topic, Task, Habit, Idea, FinanceEntry, ImportantDate, Workout, Attachment, Template, TemplateItem, WorkoutTemplate, Mood, Account, CategoryBudget, Asset, Category, AssetPayment, ShoppingItem, RecurringFinance, Debt, DebtPayment, Goal, Settings, Scope } from './types';

interface AppState {
  theme: 'light' | 'dark'; setTheme: (t: 'light' | 'dark') => void;
  dayColors: Record<string, string>; setDayColor: (date: string, color: string) => void;
  topics: Topic[]; tasks: Task[]; habits: Habit[]; ideas: Idea[];
  finances: FinanceEntry[]; accounts: Account[]; budgets: CategoryBudget[]; assets: Asset[]; recurrences: RecurringFinance[]; debts: Debt[]; goals: Goal[];
  categories: Category[]; dates: ImportantDate[]; workouts: Workout[]; shoppingList: ShoppingItem[];
  templates: Template[]; workoutTemplates: WorkoutTemplate[]; moods: Record<string, Mood>; settings: Settings;

  setMonthlyBudget: (amount: number, scope: Scope) => void;
  addTopic: (t: Omit<Topic, 'id'>) => void; updateTopic: (id: string, patch: Partial<Topic>) => void; deleteTopic: (id: string) => void;
  addTask: (t: Omit<Task, 'id'>) => void;
  addTaskWithEndDate: (t: Omit<Task, 'id'>) => void;
  addQuickTask: (topicId: string, title: string, date: string) => void;
  updateTask: (id: string, patch: Partial<Task>) => void; deleteTask: (id: string) => void; toggleTask: (id: string) => void;
  addSubtask: (taskId: string, title: string) => void; toggleSubtask: (taskId: string, subId: string, date?: string) => void; deleteSubtask: (taskId: string, subId: string) => void;
  addAttachment: (taskId: string, att: Omit<Attachment, 'id'>) => void; deleteAttachment: (taskId: string, attId: string) => void;
  addHabit: (h: Omit<Habit, 'id'>) => void; deleteHabit: (id: string) => void; logHabit: (id: string, date: string, delta: number) => void;
  addIdea: (i: Omit<Idea, 'id'>) => void; updateIdea: (id: string, patch: Partial<Idea>) => void; updateIdeaInfo: (id: string, title: string, desc: string, topicId: string) => void; deleteIdea: (id: string) => void; addIdeaPhoto: (id: string, url: string) => void; deleteIdeaPhoto: (id: string, index: number) => void; addIdeaComment: (ideaId: string, text: string, photos?: string[]) => void; deleteIdeaComment: (ideaId: string, commentId: string) => void; archiveIdea: (id: string, archived: boolean) => void; addIdeaHistory: (id: string, text: string) => void;
  addFinance: (f: Omit<FinanceEntry, 'id'>) => void; deleteFinance: (id: string) => void;
  addAccount: (a: Omit<Account, 'id'>) => void; updateAccount: (id: string, patch: Partial<Account>) => void; deleteAccount: (id: string) => void;
  addCategory: (c: Omit<Category, 'id'>) => void; deleteCategory: (id: string) => void;
  addBudget: (b: CategoryBudget) => void; updateBudget: (categoryId: string, limit: number) => void; deleteBudget: (categoryId: string) => void;
  addAsset: (a: Omit<Asset, 'id'>) => void; updateAsset: (id: string, patch: Partial<Asset>) => void; deleteAsset: (id: string) => void; addAssetPayment: (id: string, payment: Omit<AssetPayment, 'id'>) => void; deleteAssetPayment: (assetId: string, paymentId: string) => void;
  addRecurrence: (r: Omit<RecurringFinance, 'id'>) => void; deleteRecurrence: (id: string) => void;
  addDebt: (d: Omit<Debt, 'id'>) => void; updateDebt: (id: string, patch: Partial<Debt>) => void; deleteDebt: (id: string) => void;
  payDebtMonth: (debtId: string, amount: number) => void;
  addGoal: (g: Omit<Goal, 'id'>) => void; updateGoal: (id: string, patch: Partial<Goal>) => void; deleteGoal: (id: string) => void; addGoalTransaction: (goalId: string, amount: number, note?: string) => void;
  addDate: (d: Omit<ImportantDate, 'id'>) => void; updateDate: (id: string, patch: Partial<ImportantDate>) => void; deleteDate: (id: string) => void;
  addWorkout: (w: Omit<Workout, 'id'>) => void; toggleWorkout: (id: string) => void; deleteWorkout: (id: string) => void;
  addTemplate: (t: Omit<Template, 'id'>) => void; deleteTemplate: (id: string) => void; applyTemplate: (id: string, date?: string) => void;
  addWorkoutTemplate: (t: Omit<WorkoutTemplate, 'id'>) => void; deleteWorkoutTemplate: (id: string) => void; updateWorkoutTemplate: (id: string, patch: Partial<WorkoutTemplate>) => void; applyWorkoutTemplate: (id: string, date: string) => void;
  setMood: (date: string, mood: Mood) => void;
  addShoppingItem: (name: string) => void; toggleShoppingItem: (id: string) => void; deleteShoppingItem: (id: string) => void; clearShoppingList: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

const shiftDate = (dateStr: string, rec: 'daily' | 'weekly' | 'monthly' | 'yearly'): string => {
  const d = new Date(dateStr);
  if (rec === 'daily') d.setDate(d.getDate() + 1);
  if (rec === 'weekly') d.setDate(d.getDate() + 7);
  if (rec === 'monthly') d.setMonth(d.getMonth() + 1);
  if (rec === 'yearly') d.setFullYear(d.getFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (t) => { set({ theme: t }); document.documentElement.classList.toggle('dark', t === 'dark'); },
      dayColors: {},
      setDayColor: (date, color) => set((s) => ({ dayColors: { ...s.dayColors, [date]: color } })),

      topics: [], tasks: [], habits: [], ideas: [], finances: [], accounts: [], budgets: [], assets: [], recurrences: [], debts: [], goals: [], shoppingList: [],
      categories: [
        { id: 'c1', name: 'Еда', icon: '🍔', type: 'expense', scope: 'personal' },
        { id: 'c2', name: 'Транспорт', icon: '🚗', type: 'expense', scope: 'personal' },
        { id: 'c3', name: 'Жилье', icon: '🏠', type: 'expense', scope: 'personal' },
        { id: 'c4', name: 'Здоровье', icon: '💊', type: 'expense', scope: 'personal' },
        { id: 'c5', name: 'Зарплата', icon: '💵', type: 'income', scope: 'personal' },
        { id: 'b1', name: 'Аренда', icon: '🏢', type: 'expense', scope: 'business' },
        { id: 'b2', name: 'Зарплата сотрудникам', icon: '👥', type: 'expense', scope: 'business' },
        { id: 'b3', name: 'Коммунальные', icon: '💡', type: 'expense', scope: 'business' },
        { id: 'b4', name: 'Расходники', icon: '📦', type: 'expense', scope: 'business' },
        { id: 'b5', name: 'Налоги', icon: '🏛️', type: 'expense', scope: 'business' },
        { id: 'b6', name: 'Прочее', icon: '❓', type: 'expense', scope: 'business' },
        { id: 'b7', name: 'Выручка', icon: '💰', type: 'income', scope: 'business' },
      ],
      dates: [], workouts: [], templates: [], workoutTemplates: [], moods: {}, settings: {},

      setMonthlyBudget: (amount, scope) => set((s) => ({
        settings: scope === 'business' ? { ...s.settings, businessMonthlyBudget: amount } : { ...s.settings, monthlyBudget: amount }
      })),

      addTopic: (t) => set((s) => ({ topics: [...s.topics, { ...t, id: uid() }] })),
      updateTopic: (id, patch) => set((s) => ({ topics: s.topics.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      deleteTopic: (id) => set((s) => ({ topics: s.topics.filter((t) => t.id !== id), tasks: s.tasks.filter((t) => t.topicId !== id), ideas: s.ideas.filter((i) => i.topicId !== id) })),

      addTask: (t) => set((s) => ({ tasks: [...s.tasks, { ...t, id: uid() }] })),
      addTaskWithEndDate: (t) => set((s) => ({ tasks: [...s.tasks, { ...t, id: uid() }] })),
      addQuickTask: (topicId, title, date) => set((s) => ({ tasks: [...s.tasks, { id: uid(), topicId, title, done: false, dueDate: date, subtasks: [], attachments: [] }] })),
      updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),
      toggleTask: (id) => set((s) => {
        const task = s.tasks.find(t => t.id === id);
        if (!task) return {};
        const willDone = !task.done;
        if (willDone && task.recurrence && task.recurrence !== 'none' && task.dueDate) {
          const nextDate = shiftDate(task.dueDate, task.recurrence as any);
          const nextTask: Task = {
            ...task, id: uid(), done: false, dueDate: nextDate,
            endDate: task.endDate ? shiftDate(task.endDate, task.recurrence as any) : undefined,
            subtasks: task.subtasks.map(st => ({ ...st, done: false, completedDate: undefined })),
          };
          return { tasks: s.tasks.map(t => t.id === id ? { ...t, done: true } : t).concat(nextTask) };
        }
        return { tasks: s.tasks.map(t => t.id === id ? { ...t, done: willDone } : t) };
      }),

      addSubtask: (taskId, title) => set((s) => ({ tasks: s.tasks.map((t) => t.id === taskId ? { ...t, subtasks: [...t.subtasks, { id: uid(), title, done: false }] } : t) })),
      toggleSubtask: (taskId, subId, date) => set((s) => ({
        tasks: s.tasks.map((t) => {
          if (t.id !== taskId) return t;
          return { ...t, subtasks: t.subtasks.map((st) => st.id === subId ? { ...st, done: !st.done, completedDate: !st.done ? (date || new Date().toISOString().slice(0, 10)) : undefined } : st) };
        })
      })),
      deleteSubtask: (taskId, subId) => set((s) => ({ tasks: s.tasks.map((t) => t.id === taskId ? { ...t, subtasks: t.subtasks.filter((st) => st.id !== subId) } : t) })),

      addAttachment: (taskId, att) => set((s) => ({ tasks: s.tasks.map((t) => t.id === taskId ? { ...t, attachments: [...t.attachments, { ...att, id: uid() }] } : t) })),
      deleteAttachment: (taskId, attId) => set((s) => ({ tasks: s.tasks.map((t) => t.id === taskId ? { ...t, attachments: t.attachments.filter((a) => a.id !== attId) } : t) })),

      addHabit: (h) => set((s) => ({ habits: [...s.habits, { ...h, id: uid() }] })),
      deleteHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
      logHabit: (id, date, delta) => set((s) => ({ habits: s.habits.map((h) => h.id === id ? { ...h, logs: { ...h.logs, [date]: Math.max(0, (h.logs[date] ?? 0) + delta) } } : h) })),

      addIdea: (i) => set((s) => ({ ideas: [...s.ideas, { ...i, id: uid(), comments: i.comments || [], history: [{ date: new Date().toISOString().slice(0, 10), text: 'Идея создана' }] }] })),
      updateIdea: (id, patch) => set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
      updateIdeaInfo: (id, title, desc, topicId) => set((s) => ({ ideas: s.ideas.map((i) => {
        if (i.id !== id) return i;
        return { ...i, title, description: desc, topicId, history: [...(i.history || []), { date: new Date().toISOString().slice(0, 10), text: 'Идея отредактирована' }] };
      }) })),
      deleteIdea: (id) => set((s) => ({ ideas: s.ideas.filter((i) => i.id !== id) })),
      addIdeaPhoto: (id, url) => set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, photos: [...i.photos, url] } : i)) })),
      deleteIdeaPhoto: (id, index) => set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, photos: i.photos.filter((_, idx) => idx !== index) } : i)) })),
      addIdeaComment: (ideaId, text, photos) => set((s) => ({ ideas: s.ideas.map((i) => i.id === ideaId ? { ...i, comments: [...(i.comments || []), { id: uid(), text, date: new Date().toISOString().slice(0, 10), photos: photos || [] }] } : i) })),
      deleteIdeaComment: (ideaId, commentId) => set((s) => ({ ideas: s.ideas.map((i) => i.id === ideaId ? { ...i, comments: (i.comments || []).filter((c) => c.id !== commentId) } : i) })),
      archiveIdea: (id, archived) => set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, archived } : i)) })),
      addIdeaHistory: (id, text) => set((s) => ({ ideas: s.ideas.map((i) => (i.id === id ? { ...i, history: [...(i.history || []), { date: new Date().toISOString().slice(0, 10), text }] } : i)) })),

      addFinance: (f) => set((s) => ({ finances: [...s.finances, { ...f, id: uid() }] })),
      deleteFinance: (id) => set((s) => ({ finances: s.finances.filter((f) => f.id !== id) })),
      addAccount: (a) => set((s) => ({ accounts: [...s.accounts, { ...a, id: uid() }] })),
      updateAccount: (id, patch) => set((s) => ({ accounts: s.accounts.map(a => a.id === id ? { ...a, ...patch } : a) })),
      deleteAccount: (id) => set((s) => ({ accounts: s.accounts.filter(a => a.id !== id) })),
      addCategory: (c) => set((s) => ({ categories: [...s.categories, { ...c, id: uid() }] })),
      deleteCategory: (id) => set((s) => ({ categories: s.categories.filter(c => c.id !== id) })),
      addBudget: (b) => set((s) => ({ budgets: [...s.budgets.filter(x => x.categoryId !== b.categoryId), b] })),
      updateBudget: (categoryId, limit) => set((s) => ({ budgets: s.budgets.map(b => b.categoryId === categoryId ? { ...b, limit } : b) })),
      deleteBudget: (categoryId) => set((s) => ({ budgets: s.budgets.filter(b => b.categoryId !== categoryId) })),

      addAsset: (a) => set((s) => ({ assets: [...s.assets, { ...a, id: uid(), payments: [] }] })),
      updateAsset: (id, patch) => set((s) => ({ assets: s.assets.map(a => a.id === id ? { ...a, ...patch } : a) })),
      deleteAsset: (id) => set((s) => ({ assets: s.assets.filter(a => a.id !== id) })),
      addAssetPayment: (id, payment) => set((s) => ({ assets: s.assets.map(a => a.id === id ? { ...a, payments: [...(a.payments || []), { ...payment, id: uid() }] } : a) })),
      deleteAssetPayment: (assetId, paymentId) => set((s) => ({ assets: s.assets.map(a => a.id === assetId ? { ...a, payments: (a.payments || []).filter(p => p.id !== paymentId) } : a) })),

      addRecurrence: (r) => set((s) => ({ recurrences: [...s.recurrences, { ...r, id: uid() }] })),
      deleteRecurrence: (id) => set((s) => ({ recurrences: s.recurrences.filter(r => r.id !== id) })),

      addDebt: (d) => {
        const schedule: DebtPayment[] = [];
        let remaining = d.totalAmount;
        const months = d.termMonths || (d.monthlyPayment > 0 ? Math.ceil(d.totalAmount / d.monthlyPayment) : 0);
        const r = d.interestRate / 100 / 12;
        const monthly = r > 0 ? (d.totalAmount * r) / (1 - Math.pow(1 + r, -months)) : d.totalAmount / months;
        const now = new Date();
        const payDay = d.paymentDay || now.getDate();
        for (let i = 0; i < months; i++) {
          const date = new Date(now.getFullYear(), now.getMonth() + i, payDay);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          const pay = Math.min(remaining, monthly);
          schedule.push({ month: monthKey, amount: pay, paid: false });
          remaining -= pay;
        }
        const newDebt = { ...d, id: uid(), monthlyPayment: Math.round(monthly), schedule, actualPayments: [] };
        const reminderDate = new Date(now.getFullYear(), now.getMonth(), payDay - 3);
        const newReminder: ImportantDate = {
          id: uid(), title: `Платёж по кредиту: ${d.name}`,
          date: reminderDate.toISOString().slice(0, 10),
          reminderDays: 3, recurring: 'monthly', type: 'payment',
          note: `Платёж ${Math.round(monthly)} ₽`,
        };
        set((s) => ({ debts: [...s.debts, newDebt], dates: [...s.dates, newReminder] }));
      },
      updateDebt: (id, patch) => set((s) => ({ debts: s.debts.map(d => d.id === id ? { ...d, ...patch } : d) })),
      deleteDebt: (id) => set((s) => ({ debts: s.debts.filter(d => d.id !== id) })),

      payDebtMonth: (debtId, amount) => set((s) => ({
        debts: s.debts.map(d => {
          if (d.id !== debtId) return d;
          const newRemaining = Math.max(0, d.remainingAmount - amount);
          const newActualPayment = { id: uid(), date: new Date().toISOString().slice(0, 10), amount };
          const remainingMonths = d.monthlyPayment > 0 ? Math.ceil(newRemaining / d.monthlyPayment) : 0;
          const newSchedule: DebtPayment[] = [];
          const now = new Date();
          let rem = newRemaining;
          for (let i = 0; i < remainingMonths; i++) {
            const date = new Date(now.getFullYear(), now.getMonth() + i, d.paymentDay || 1);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const pay = Math.min(rem, d.monthlyPayment);
            newSchedule.push({ month: monthKey, amount: pay, paid: false });
            rem -= pay;
          }
          return { ...d, remainingAmount: newRemaining, schedule: newSchedule, actualPayments: [...(d.actualPayments || []), newActualPayment] };
        })
      })),

      addGoal: (g) => set((s) => ({ goals: [...s.goals, { ...g, id: uid(), transactions: [] }] })),
      updateGoal: (id, patch) => set((s) => ({ goals: s.goals.map(g => g.id === id ? { ...g, ...patch } : g) })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter(g => g.id !== id) })),
      addGoalTransaction: (goalId, amount, note) => set((s) => ({
        goals: s.goals.map(g => g.id === goalId ? {
          ...g, current: g.current + amount,
          transactions: [...(g.transactions || []), { id: uid(), date: new Date().toISOString().slice(0, 10), amount, note }],
        } : g)
      })),

      addDate: (d) => set((s) => ({ dates: [...s.dates, { ...d, id: uid() }] })),
      updateDate: (id, patch) => set((s) => ({ dates: s.dates.map((d) => (d.id === id ? { ...d, ...patch } : d)) })),
      deleteDate: (id) => set((s) => ({ dates: s.dates.filter((d) => d.id !== id) })),

      addWorkout: (w) => set((s) => ({ workouts: [...s.workouts, { ...w, id: uid() }] })),
      toggleWorkout: (id) => set((s) => ({ workouts: s.workouts.map((w) => (w.id === id ? { ...w, done: !w.done } : w)) })),
      deleteWorkout: (id) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id) })),

      addTemplate: (t) => set((s) => ({ templates: [...s.templates, { ...t, id: uid() }] })),
      deleteTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),
      applyTemplate: (id, date) => {
        const tpl = get().templates.find((t) => t.id === id);
        if (!tpl) return;
        const topicId = tpl.topicId ?? get().topics[0]?.id;
        if (!topicId) return;
        const newTasks: Task[] = tpl.items.map((item: TemplateItem) => ({
          id: uid(), topicId, title: item.title, done: false, dueDate: date,
          subtasks: item.subtasks.map((st) => ({ id: uid(), title: st, done: false })),
          attachments: [],
        }));
        set((s) => ({ tasks: [...s.tasks, ...newTasks] }));
      },

      addWorkoutTemplate: (t) => set((s) => ({ workoutTemplates: [...s.workoutTemplates, { ...t, id: uid() }] })),
      deleteWorkoutTemplate: (id) => set((s) => ({ workoutTemplates: s.workoutTemplates.filter((t) => t.id !== id) })),
      updateWorkoutTemplate: (id, patch) => set((s) => ({ workoutTemplates: s.workoutTemplates.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
      applyWorkoutTemplate: (id, date) => {
        const tpl = get().workoutTemplates.find((t) => t.id === id);
        if (!tpl) return;
        const newWorkout: Workout = { id: uid(), date, slot: tpl.slot, plan: tpl.name, exercises: tpl.exercises, done: false };
        set((s) => ({ workouts: [...s.workouts, newWorkout] }));
      },
      setMood: (date, mood) => set((s) => ({ moods: { ...s.moods, [date]: mood } })),

      addShoppingItem: (name) => set((s) => ({ shoppingList: [...s.shoppingList, { id: uid(), name, done: false }] })),
      toggleShoppingItem: (id) => set((s) => ({ shoppingList: s.shoppingList.map(i => i.id === id ? { ...i, done: !i.done } : i) })),
      deleteShoppingItem: (id) => set((s) => ({ shoppingList: s.shoppingList.filter(i => i.id !== id) })),
      clearShoppingList: () => set({ shoppingList: [] }),
    }),
    { name: 'lifehub-local-v24' }
  )
);
