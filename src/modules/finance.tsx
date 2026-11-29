import { useState, useMemo } from 'react';
import { useStore } from '../store/appStore';
import { fmtMoney, exportCSV } from '../utils/financeUtils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { toast } from 'sonner';
import type { FinanceEntry } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#eab308', '#14b8a6', '#64748b'];

const categoryIcons: Record<string, string> = {
  'Еда': '🍔', 'Транспорт': '🚗', 'Жилье': '🏠', 'Здоровье': '💊',
  'Развлечения': '🎬', 'Одежда': '👕', 'Связь': '📱', 'Другое': '📦',
};

export default function Finance() {
  const { finances, addFinance, deleteFinance } = useStore();
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(today());
  const [period, setPeriod] = useState<'day' | 'month' | 'year'>('month');
  
  // Новые стейты для поиска и фильтров
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [sortMode, setSortMode] = useState<'date-desc' | 'date-asc' | 'amount-desc'>('date-desc');
  const [editId, setEditId] = useState<string | null>(null);
  
  // Модалка подтверждения удаления
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const year = new Date().getFullYear();
  const periodKey = () => {
    if (period === 'day') return today();
    if (period === 'month') return today().slice(0, 7);
    return String(year);
  };

  const inPeriod = useMemo(() => {
    return finances.filter((f: FinanceEntry) => f.date.startsWith(periodKey()));
  }, [finances, period, date]);

  const income = inPeriod.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0);
  const expense = inPeriod.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0);
  const balance = income - expense;

  // Фильтрация и сортировка
  const filtered = useMemo(() => {
    return inPeriod
      .filter(f => filterType === 'all' || f.type === filterType)
      .filter(f => f.source.toLowerCase().includes(search.toLowerCase()) || (f.category || '').toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortMode === 'date-desc') return b.date.localeCompare(a.date);
        if (sortMode === 'date-asc') return a.date.localeCompare(b.date);
        return b.amount - a.amount;
      });
  }, [inPeriod, filterType, search, sortMode]);

  // Группировка по дням
  const grouped = useMemo(() => {
    const groups: Record<string, FinanceEntry[]> = {};
    filtered.forEach(f => {
      if (!groups[f.date]) groups[f.date] = [];
      groups[f.date].push(f);
    });
    return groups;
  }, [filtered]);

  const submit = () => {
    const num = Number(amount);
    if (!num || num <= 0) {
      toast.error('Введите корректную сумму');
      return;
    }
    if (!source.trim()) {
      toast.error('Укажите источник');
      return;
    }
    if (date > today()) {
      toast.error('Дата не может быть в будущем');
      return;
    }

    if (editId) {
      // Редактирование (удаляем старую и создаем новую для простоты)
      deleteFinance(editId);
      addFinance({ date, type, amount: num, source: source.trim(), category: category.trim() || undefined });
      setEditId(null);
      toast.success('Запись обновлена');
    } else {
      addFinance({ date, type, amount: num, source: source.trim(), category: category.trim() || undefined });
      toast.success('Запись добавлена');
    }
    
    setAmount(''); setSource(''); setCategory(''); setDate(today());
  };

  const startEdit = (f: FinanceEntry) => {
    setEditId(f.id);
    setType(f.type);
    setAmount(String(f.amount));
    setSource(f.source);
    setCategory(f.category || '');
    setDate(f.date);
    window.scrollTo(0, 0);
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteFinance(deleteId);
      setDeleteId(null);
      toast.success('Запись удалена');
    }
  };

  // Данные для Pie Chart
  const pieData = useMemo(() => {
    const byCat: Record<string, number> = {};
    inPeriod.filter(f => f.type === 'expense').forEach(f => {
      const cat = f.category || 'Другое';
      byCat[cat] = (byCat[cat] || 0) + f.amount;
    });
    return Object.entries(byCat).map(([name, value]) => ({ name, value }));
  }, [inPeriod]);

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Финансы</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl">
        {(['day', 'month', 'year'] as const).map((p) => (
          <button key={p} onClick={() => setPeriod(p)}
            className={`flex-1 px-2 py-1.5 text-sm font-bold rounded-lg transition-all ${period === p ? 'neo-raised text-main' : 'text-muted'}`}>
            {p === 'day' ? 'День' : p === 'month' ? 'Месяц' : 'Год'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="neo-raised p-3 text-center border-t-2 border-t-green-500">
          <p className="text-[10px] text-muted uppercase font-bold">Доход</p>
          <p className="font-bold text-green-600 text-sm mt-1 break-all">{fmtMoney(income)}</p>
        </div>
        <div className="neo-raised p-3 text-center border-t-2 border-t-red-500">
          <p className="text-[10px] text-muted uppercase font-bold">Расход</p>
          <p className="font-bold text-red-600 text-sm mt-1 break-all">{fmtMoney(expense)}</p>
        </div>
        <div className="neo-raised p-3 text-center border-t-2 border-t-blue-500">
          <p className="text-[10px] text-muted uppercase font-bold">Баланс</p>
          <p className="font-bold text-main text-sm mt-1 break-all">{fmtMoney(balance)}</p>
        </div>
      </div>

      <div className="neo-inset p-4 mb-6 space-y-3">
        <div className="flex justify-between items-center">
          <p className="text-sm font-bold text-main uppercase tracking-wide">{editId ? 'Редактировать' : 'Добавить запись'}</p>
          {editId && <button onClick={() => { setEditId(null); setAmount(''); setSource(''); setCategory(''); }} className="text-xs text-red-500">Отмена</button>}
        </div>
        <div className="flex gap-2">
          <select className="neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={type} onChange={(e) => setType(e.target.value as 'income' | 'expense')}>
            <option value="income">Доход</option>
            <option value="expense">Расход</option>
          </select>
          <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <input className="w-[120px] neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" type="date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder={type === 'income' ? 'Источник' : 'Куда'} value={source} onChange={(e) => setSource(e.target.value)} />
        <div className="flex gap-2">
          <select className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">Без категории</option>
            {Object.keys(categoryIcons).map(c => <option key={c} value={c}>{categoryIcons[c]} {c}</option>)}
          </select>
          <button className="neo-accent px-5 rounded-lg text-lg" onClick={submit}>{editId ? '✓' : '+'}</button>
        </div>
      </div>

      {pieData.length > 0 && (
        <div className="neo-raised p-4 mb-6" style={{ height: 220 }}>
          <p className="text-sm font-bold text-main mb-2">Расходы по категориям</p>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70} label={{ fontSize: 10 }}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="flex gap-2 mb-3 flex-wrap">
        <input className="flex-1 min-w-[140px] neo-inset px-3 py-2 text-sm" placeholder="🔍 Поиск..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="neo-inset px-2 py-2 text-sm" value={filterType} onChange={e => setFilterType(e.target.value as any)}>
          <option value="all">Все</option>
          <option value="income">Доходы</option>
          <option value="expense">Расходы</option>
        </select>
        <select className="neo-inset px-2 py-2 text-sm" value={sortMode} onChange={e => setSortMode(e.target.value as any)}>
          <option value="date-desc">Новые</option>
          <option value="date-asc">Старые</option>
          <option value="amount-desc">Сумма</option>
        </select>
      </div>

      <div className="flex items-center justify-between mb-3 mt-4">
        <h2 className="font-bold text-sm text-main uppercase tracking-wide">Записи ({filtered.length})</h2>
        <button className="neo-btn text-xs px-3 py-1.5 font-bold text-green-600" onClick={() => exportCSV(filtered)}>⬇ CSV</button>
      </div>

      <div className="space-y-4">
        {Object.keys(grouped).length === 0 && <p className="text-muted text-sm text-center py-4">Записей не найдено</p>}
        
        {Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0])).map(([dateStr, entries]) => {
          const dayIncome = entries.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
          const dayExpense = entries.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
          
          return (
            <div key={dateStr}>
              <div className="flex justify-between text-[10px] font-bold text-muted uppercase mb-1 px-1">
                <span>{dateStr.split('-').reverse().join('.')}</span>
                <span>{dayIncome > 0 ? `+${dayIncome}` : ''} {dayExpense > 0 ? `-${dayExpense}` : ''}</span>
              </div>
              <div className="space-y-1.5">
                {entries.map((f: FinanceEntry) => (
                  <div key={f.id} className="flex items-center gap-3 p-3 neo-raised text-sm">
                    <span className="text-xl">{categoryIcons[f.category || ''] || (f.type === 'income' ? '💵' : '🛒')}</span>
                    <div className="flex-1 min-w-0">
                      <span className="font-medium truncate block text-main">{f.source}</span>
                      {f.category && <span className="text-[10px] text-muted">{f.category}</span>}
                    </div>
                    <span className={`font-bold shrink-0 ${f.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                      {f.type === 'income' ? '+' : '−'}{fmtMoney(f.amount)}
                    </span>
                    <div className="flex gap-1 shrink-0">
                      <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => startEdit(f)}>✏️</button>
                      <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => setDeleteId(f.id)}>✕</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Кнопка быстрого добавления */}
      <button 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-4 w-14 h-14 rounded-full neo-primary flex items-center justify-center text-2xl font-light shadow-xl z-40 transition-transform active:scale-95"
      >
        +
      </button>

      {/* Модалка удаления */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4" onClick={() => setDeleteId(null)}>
          <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-2 text-main">Удалить запись?</h3>
            <p className="text-sm text-muted mb-4">Это действие нельзя отменить.</p>
            <div className="flex gap-2">
              <button className="flex-1 bg-red-500 text-white py-2 rounded-lg font-bold text-sm" onClick={handleDelete}>Удалить</button>
              <button className="flex-1 neo-btn py-2 rounded-lg text-muted text-sm" onClick={() => setDeleteId(null)}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
