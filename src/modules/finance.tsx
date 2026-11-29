import { useState, useMemo } from 'react';
import { useStore } from '../store/appStore';
import { fmtMoney, exportCSV } from '../utils/financeUtils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { toast } from 'sonner';
import type { FinanceEntry, Account } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#eab308', '#14b8a6', '#64748b'];

const categoryIcons: Record<string, string> = {
  'Еда': '🍔', 'Транспорт': '🚗', 'Жилье': '🏠', 'Здоровье': '💊',
  'Развлечения': '🎬', 'Одежда': '👕', 'Связь': '📱', 'Другое': '📦',
};

export default function Finance() {
  const { 
    finances, addFinance, deleteFinance, 
    accounts, addAccount, updateAccount, deleteAccount,
    budgets, addBudget, 
    goals, addGoal, updateGoal, deleteGoal 
  } = useStore();
  
  const [tab, setTab] = useState<'overview' | 'budgets' | 'accounts' | 'goals'>('overview');
  
  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('income');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(today());
  
  const [fromAcc, setFromAcc] = useState('');
  const [toAcc, setToAcc] = useState('');
  const [toGoal, setToGoal] = useState('');

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCat, setFilterCat] = useState('all');
  const [filterSrc, setFilterSrc] = useState('all');
  const [sortMode, setSortMode] = useState<'date-desc' | 'date-asc' | 'amount-desc'>('date-desc');
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [bCat, setBCat] = useState('Еда');
  const [bLimit, setBLimit] = useState('');
  
  const [editAccId, setEditAccId] = useState<string | null>(null);
  const [accName, setAccName] = useState('');
  const [accBal, setAccBal] = useState('');

  const [editGoalId, setEditGoalId] = useState<string | null>(null);
  const [gName, setGName] = useState('');
  const [gTarget, setGTarget] = useState('');
  const [gCurrent, setGCurrent] = useState('');

  const year = new Date().getFullYear();
  const inPeriod = useMemo(() => finances.filter(f => f.date.startsWith(String(year))), [finances]);

  const income = inPeriod.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0);
  const expense = inPeriod.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0);
  const balance = income - expense;

  const filtered = useMemo(() => {
    return inPeriod
      .filter(f => filterType === 'all' || f.type === filterType)
      .filter(f => filterCat === 'all' || f.category === filterCat)
      .filter(f => filterSrc === 'all' || f.source === filterSrc)
      .filter(f => f.source.toLowerCase().includes(search.toLowerCase()) || (f.category || '').toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortMode === 'date-desc') return b.date.localeCompare(a.date);
        if (sortMode === 'date-asc') return a.date.localeCompare(b.date);
        return b.amount - a.amount;
      });
  }, [inPeriod, filterType, filterCat, filterSrc, search, sortMode]);

  const grouped = useMemo(() => {
    const groups: Record<string, FinanceEntry[]> = {};
    filtered.forEach(f => {
      if (!groups[f.date]) groups[f.date] = [];
      groups[f.date].push(f);
    });
    return groups;
  }, [filtered]);

  const uniqueCats = Array.from(new Set(inPeriod.map(f => f.category).filter(Boolean)));
  const uniqueSrcs = Array.from(new Set(inPeriod.map(f => f.source)));

  const submit = () => {
    const num = Number(amount);
    if (!num || num <= 0) return toast.error('Введите сумму');

    if (type === 'transfer') {
      if (!fromAcc) return toast.error('Выберите счет списания');
      if (!toAcc && !toGoal) return toast.error('Выберите куда перевести');
      
      const from = accounts.find(a => a.id === fromAcc);
      if (!from || from.balance < num) return toast.error('Недостаточно средств');

      updateAccount(fromAcc, { balance: from.balance - num });
      if (toAcc) {
        const to = accounts.find(a => a.id === toAcc);
        if (to) updateAccount(toAcc, { balance: to.balance + num });
      }
      if (toGoal) {
        const goal = goals.find(g => g.id === toGoal);
        if (goal) updateGoal(toGoal, { current: goal.current + num });
      }
      toast.success('Перевод выполнен');
      setAmount(''); setFromAcc(''); setToAcc(''); setToGoal('');
      return;
    }

    if (!source.trim()) return toast.error('Укажите источник');
    if (date > today()) return toast.error('Дата в будущем');

    if (editId) {
      deleteFinance(editId);
      addFinance({ date, type, amount: num, source: source.trim(), category: category.trim() || undefined });
      setEditId(null);
      toast.success('Обновлено');
    } else {
      addFinance({ date, type, amount: num, source: source.trim(), category: category.trim() || undefined });
      toast.success('Добавлено');
    }
    setAmount(''); setSource(''); setCategory(''); setDate(today());
  };

  const startEdit = (f: FinanceEntry) => {
    setTab('overview');
    setEditId(f.id); setType(f.type); setAmount(String(f.amount));
    setSource(f.source); setCategory(f.category || ''); setDate(f.date);
    window.scrollTo(0, 0);
  };

  const duplicate = (f: FinanceEntry) => {
    setEditId(null); setType(f.type); setAmount(String(f.amount));
    setSource(f.source); setCategory(f.category || ''); setDate(today());
    setTab('overview');
    window.scrollTo(0, 0);
    toast.info('Данные скопированы');
  };

  const pieData = useMemo(() => {
    const byCat: Record<string, number> = {};
    inPeriod.filter(f => f.type === 'expense').forEach(f => {
      const cat = f.category || 'Другое';
      byCat[cat] = (byCat[cat] || 0) + f.amount;
    });
    return Object.entries(byCat).map(([name, value]) => ({ name, value }));
  }, [inPeriod]);

  const totalBudget = budgets.reduce((s, b) => s + b.limit, 0);
  const monthExpense = inPeriod.filter(f => f.date.startsWith(today().slice(0, 7)) && f.type === 'expense').reduce((s, f) => s + f.amount, 0);
  const budgetPercent = totalBudget > 0 ? Math.min(100, Math.round((monthExpense / totalBudget) * 100)) : 0;

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Финансы</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl overflow-x-auto no-scrollbar">
        {(['overview', 'budgets', 'accounts', 'goals'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 px-3 py-1.5 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${tab === t ? 'neo-raised text-main' : 'text-muted'}`}>
            {t === 'overview' ? 'Обзор' : t === 'budgets' ? 'Бюджеты' : t === 'accounts' ? 'Счета' : 'Цели'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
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

          {totalBudget > 0 && (
            <div className="neo-raised p-3 mb-5">
              <div className="flex justify-between text-xs font-bold text-muted mb-1">
                <span>Бюджет месяца</span>
                <span>{fmtMoney(monthExpense)} / {fmtMoney(totalBudget)}</span>
              </div>
              <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                <div className={`h-full transition-all ${budgetPercent > 90 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${budgetPercent}%` }} />
              </div>
            </div>
          )}

          <div className="neo-inset p-4 mb-6 space-y-3">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold text-main uppercase">{editId ? 'Редактировать' : 'Добавить'}</p>
              {editId && <button onClick={() => { setEditId(null); setAmount(''); setSource(''); setCategory(''); }} className="text-xs text-red-500">Отмена</button>}
            </div>
            
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800 mb-2" value={type} onChange={(e) => setType(e.target.value as any)}>
              <option value="income">Доход</option>
              <option value="expense">Расход</option>
              <option value="transfer">Перевод между счетами</option>
            </select>

            {type === 'transfer' ? (
              <>
                <div className="flex gap-2">
                  <input className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <select className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={fromAcc} onChange={e => setFromAcc(e.target.value)}>
                    <option value="">Откуда (Счет)</option>
                    {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.balance} ₽)</option>)}
                  </select>
                  <select className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={toAcc || toGoal} onChange={e => { 
                    if (goals.find(g => g.id === e.target.value)) { setToGoal(e.target.value); setToAcc(''); }
                    else { setToAcc(e.target.value); setToGoal(''); }
                  }}>
                    <option value="">Куда</option>
                    <optgroup label="Счета">
                      {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </optgroup>
                    <optgroup label="Цели">
                      {goals.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                    </optgroup>
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="flex gap-2">
                  <select className="neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" disabled>
                    <option>{type === 'income' ? 'Доход' : 'Расход'}</option>
                  </select>
                  <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                  <input className="w-[115px] neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Источник/Куда" value={source} onChange={(e) => setSource(e.target.value)} />
                <select className="flex-1 w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Без категории</option>
                  {Object.keys(categoryIcons).map(c => <option key={c} value={c}>{categoryIcons[c]} {c}</option>)}
                </select>
              </>
            )}
            
            <button className="neo-accent px-5 w-full py-2 rounded-lg text-sm font-bold mt-2" onClick={submit}>
              {type === 'transfer' ? 'Перевести' : (editId ? 'Сохранить' : 'Добавить')}
            </button>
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
            <input className="flex-1 min-w-[120px] neo-inset px-3 py-2 text-sm" placeholder="🔍 Поиск..." value={search} onChange={e => setSearch(e.target.value)} />
            <select className="neo-inset px-2 py-2 text-sm" value={filterType} onChange={e => setFilterType(e.target.value as any)}>
              <option value="all">Все</option><option value="income">Доходы</option><option value="expense">Расходы</option>
            </select>
            <select className="neo-inset px-2 py-2 text-sm" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
              <option value="all">Все кат.</option>{uniqueCats.map(c => <option key={c} value={c!}>{c}</option>)}
            </select>
            <select className="neo-inset px-2 py-2 text-sm" value={filterSrc} onChange={e => setFilterSrc(e.target.value)}>
              <option value="all">Все ист.</option>{uniqueSrcs.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="neo-inset px-2 py-2 text-sm" value={sortMode} onChange={e => setSortMode(e.target.value as any)}>
              <option value="date-desc">Новые</option><option value="date-asc">Старые</option><option value="amount-desc">Сумма</option>
            </select>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-sm text-main uppercase">Записи</h2>
            <button className="neo-btn text-xs px-3 py-1.5 font-bold text-green-600" onClick={() => exportCSV(filtered)}>⬇ CSV</button>
          </div>

          <div className="space-y-4">
            {Object.keys(grouped).length === 0 && <p className="text-muted text-sm text-center py-4">Ничего не найдено</p>}
            {Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0])).map(([dateStr, entries]) => (
              <div key={dateStr}>
                <div className="flex justify-between text-[10px] font-bold text-muted uppercase mb-1 px-1">
                  <span>{dateStr.split('-').reverse().join('.')}</span>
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
                        <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => duplicate(f)}>📋</button>
                        <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => startEdit(f)}>✏️</button>
                        <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => setDeleteId(f.id)}>✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'budgets' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">Новый бюджет</p>
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={bCat} onChange={e => setBCat(e.target.value)}>
              {Object.keys(categoryIcons).map(c => <option key={c} value={c}>{categoryIcons[c]} {c}</option>)}
            </select>
            <div className="flex gap-2">
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Лимит, ₽" value={bLimit} onChange={e => setBLimit(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={() => { if(bLimit) { addBudget({ category: bCat, limit: Number(bLimit) }); setBLimit(''); toast.success('Бюджет добавлен'); } }}>+</button>
            </div>
          </div>
          {budgets.map((b, i) => {
            const spent = inPeriod.filter(f => f.type === 'expense' && f.category === b.category).reduce((s, f) => s + f.amount, 0);
            const pct = Math.min(100, Math.round((spent / b.limit) * 100));
            return (
              <div key={i} className="neo-raised p-3">
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span>{categoryIcons[b.category]} {b.category}</span>
                  <span>{fmtMoney(spent)} / {fmtMoney(b.limit)}</span>
                </div>
                <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                  <div className={`h-full ${pct > 90 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'accounts' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editAccId ? 'Редактировать счет' : 'Новый счет'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название (например, Сбер)" value={accName} onChange={e => setAccName(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Баланс" value={accBal} onChange={e => setAccBal(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={() => {
                if(!accName) return;
                if (editAccId) {
                  updateAccount(editAccId, { name: accName, balance: Number(accBal) || 0 });
                  setEditAccId(null); toast.success('Счет обновлен');
                } else {
                  addAccount({ name: accName, balance: Number(accBal) || 0 });
                  toast.success('Счет создан');
                }
                setAccName(''); setAccBal('');
              }}>{editAccId ? '✓' : '+'}</button>
            </div>
            {editAccId && <button onClick={() => { setEditAccId(null); setAccName(''); setAccBal(''); }} className="text-xs text-red-500">Отмена</button>}
          </div>
          {accounts.map((a: Account) => (
            <div key={a.id} className="flex justify-between items-center p-3 neo-raised">
              <span className="font-bold">{a.name}</span>
              <div className="flex items-center gap-2">
                <span className={`font-bold ${a.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>{fmtMoney(a.balance)}</span>
                <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { setEditAccId(a.id); setAccName(a.name); setAccBal(String(a.balance)); }}>✏️</button>
                <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { if(confirm(`Удалить счет "${a.name}"?`)) { deleteAccount(a.id); toast.success('Счет удален'); } }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'goals' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editGoalId ? 'Редактировать цель' : 'Новая цель'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Цель (например, Отпуск)" value={gName} onChange={e => setGName(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма цели, ₽" value={gTarget} onChange={e => setGTarget(e.target.value)} />
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Уже накоплено, ₽" value={gCurrent} onChange={e => setGCurrent(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={() => {
                if(!gName || !gTarget) return;
                if (editGoalId) {
                  updateGoal(editGoalId, { name: gName, target: Number(gTarget), current: Number(gCurrent) || 0 });
                  setEditGoalId(null); toast.success('Цель обновлена');
                } else {
                  addGoal({ name: gName, target: Number(gTarget), current: Number(gCurrent) || 0 });
                  toast.success('Цель создана');
                }
                setGName(''); setGTarget(''); setGCurrent('');
              }}>{editGoalId ? '✓' : '+'}</button>
            </div>
            {editGoalId && <button onClick={() => { setEditGoalId(null); setGName(''); setGTarget(''); setGCurrent(''); }} className="text-xs text-red-500">Отмена</button>}
          </div>
          {goals.map(g => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            return (
              <div key={g.id} className="neo-raised p-3">
                <div className="flex justify-between text-sm font-bold mb-1">
                  <span>{g.name}</span>
                  <div className="flex items-center gap-2">
                    <span>{fmtMoney(g.current)} / {fmtMoney(g.target)}</span>
                    <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { setEditGoalId(g.id); setGName(g.name); setGTarget(String(g.target)); setGCurrent(String(g.current)); }}>✏️</button>
                    <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { if(confirm(`Удалить цель "${g.name}"?`)) { deleteGoal(g.id); toast.success('Цель удалена'); } }}>✕</button>
                  </div>
                </div>
                <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4" onClick={() => setDeleteId(null)}>
          <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-2 text-main">Удалить запись?</h3>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-red-500 text-white py-2 rounded-lg font-bold text-sm" onClick={() => { deleteFinance(deleteId); setDeleteId(null); toast.success('Удалено'); }}>Удалить</button>
              <button className="flex-1 neo-btn py-2 rounded-lg text-muted text-sm" onClick={() => setDeleteId(null)}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
