export type ThemeColor = 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'orange' | 'pink' | 'teal' | 'indigo' | 'brown';
export type Scope = 'personal' | 'business';
export interface Subtask { id: string; title: string; done: boolean; completedDate?: string; }
export interface Attachment { id: string; type: 'photo' | 'note'; url?: string; text?: string; }
export interface Topic { id: string; name: string; color: ThemeColor; icon?: string; }

export interface Task {
  id: string; topicId: string; title: string; done: boolean;
  dueDate?: string; endDate?: string; startTime?: string; endTime?: string; allDay?: boolean;
  recurrence?: 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority?: 'low' | 'medium' | 'high'; location?: string;
  subtasks: Subtask[]; attachments: Attachment[]; notes?: string;
}

export interface Habit { id: string; name: string; category: 'mind' | 'strength' | 'endurance' | 'other'; color: ThemeColor; dailyTarget: number; logs: Record<string, number>; }
export interface IdeaComment { id: string; text: string; date: string; photos?: string[]; }
export interface IdeaHistory { date: string; text: string; }
export interface Idea {
  id: string; topicId: string; title: string; description: string;
  status: 'success' | 'fail' | 'pending';
  photos: string[]; date: string;
  comments?: IdeaComment[]; taskId?: string; reminderDate?: string; archived?: boolean; history?: IdeaHistory[];
}
export interface ImportantDate {
  id: string; title: string; date: string;
  phone?: string; note?: string; reminderDays: number;
  recurring?: 'none' | 'weekly' | 'monthly' | 'yearly';
  type?: 'birthday' | 'wedding' | 'payment' | 'other';
}

export interface WorkoutExercise { name: string; sets: number; reps: number; weight?: number; }
export interface Workout { id: string; date: string; slot: 'morning' | 'day' | 'evening'; plan: string; exercises?: WorkoutExercise[]; done: boolean; }
export interface WorkoutTemplate { id: string; name: string; slot: 'morning' | 'day' | 'evening'; exercises: WorkoutExercise[]; }

export interface TemplateItem { title: string; subtasks: string[]; }
export interface Template { id: string; name: string; topicId?: string; items: TemplateItem[]; }
export type Mood = 'sad' | 'neutral' | 'happy' | null;

export interface Account { id: string; name: string; balance: number; currency: string; scope: Scope; }
export interface Category { id: string; name: string; icon: string; type: 'income' | 'expense'; scope: Scope; }
export interface FinanceEntry { id: string; date: string; type: 'income' | 'expense'; amount: number; source: string; categoryId?: string; accountId?: string; debtId?: string; scope: Scope; }
export interface CategoryBudget { categoryId: string; limit: number; }
export type AssetType = 'real_estate' | 'bank' | 'transport' | 'business' | 'other';
export interface AssetPayment { id: string; month: string; type: 'income' | 'expense'; amount: number; description: string; }
export interface Asset {
  id: string; name: string; type: AssetType; description?: string; value: number; currency: string;
  payments?: AssetPayment[];
  scope: Scope;
}

export interface ShoppingItem { id: string; name: string; done: boolean; }

export interface RecurringFinance {
  id: string; type: 'income' | 'expense'; amount: number; source: string; categoryId?: string; accountId?: string; dayOfMonth: number; scope: Scope;
}

export interface DebtPayment { month: string; amount: number; paid: boolean; paidDate?: string; }
export interface DebtActualPayment { id: string; date: string; amount: number; }
export interface Debt {
  id: string; name: string; totalAmount: number; remainingAmount: number;
  interestRate: number; monthlyPayment: number; termMonths?: number;
  paymentDay?: number; schedule?: DebtPayment[]; actualPayments?: DebtActualPayment[];
  scope: Scope;
}

export interface GoalTransaction { id: string; date: string; amount: number; note?: string; }
export interface Goal {
  id: string; name: string; description?: string; target: number; current: number; transactions?: GoalTransaction[];
  scope: Scope;
}

export interface Settings {
  monthlyBudget?: number;
  businessMonthlyBudget?: number;
}
