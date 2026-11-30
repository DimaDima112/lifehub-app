import { useState, useMemo } from 'react';
import { useStore } from '../store/appStore';
import { fmtMoney, exportCSV } from '../utils/financeUtils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { toast } from 'sonner';
import type { FinanceEntry, Account, Asset } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);
const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#eab308', '#14b8a6', '#64748b'];

const categoryIcons: Record<string, string> = {
  'Еда': '🍔', 'Транспорт': '🚗', 'Жилье': '🏠', 'Здоровье': '💊',
  'Развлечения': '🎬', 'Одежда': '👕', 'Связь': '📱', 'Другое': '📦',
};

const assetTypes: Record<string, { label: string, icon: string }> = {
  real_estate: { label: 'Недвижимость', icon: '🏠' },
  bank: { label: 'Банковский счет', icon: '🏦' },
  transport: { label: 'Транспорт', icon: '🚗' },
  business: { label: 'Бизнес', icon: '💼' },
  other: { label: 'Другое', icon: '📦' },
};

export default function Finance() {
  const { 
    finances, addFinance, deleteFinance, 
    accounts, addAccount, updateAccount, deleteAccount,
    budgets, addBudget, 
    assets, addAsset, updateAsset, deleteAsset, addAssetPayment
  } = useStore();
  
  const [tab, setTab] = useState<'overview' | 'accounts' | 'assets' | 'budgets'>('overview');
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('income');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(today());
  
  const [fromAcc, setFromAcc] = useState('');
  const [toAcc, setToAcc] = useState('');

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
  const [accCurrency, setAccCurrency] = useState('₽');

  // Стейты для активов
  const [asName, setAsName] = useState('');
  const [asType, setAsType] = useState('other');
  const [asDesc, setAsDesc] = useState('');
  const [asValue, setAsValue] = useState('');
  const [asIncome, setAsIncome] = useState('');
  const [editAssetId, setEditAssetId] = useState<string | null>(null);

  // Стейты для помесячных выплат
  const [payAmount, setPayAmount] = useState('');
  const [payMonth, setPayMonth] = useState(today().slice(0, 7));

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
      if (!toAcc) return toast.error('Выберите счет зачисления');
      
      const from = accounts.find(a => a.id === fromAcc);
      if (!from || from.balance < num) return toast.error('Недостаточно средств');

      updateAccount(fromAcc, { balance: from.balance - num });
      const to = accounts.find(a => a.id === toAcc);
      if (to) updateAccount(toAcc, { balance: to.balance + num });
      
      toast.success('Перевод выполнен');
      setAmount(''); setFromAcc(''); setToAcc('');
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

  const handleSaveAsset = () => {
    if(!asName) return;
    const assetData = { 
      name: asName, 
      type: asType as any, 
      value: Number(asValue)||0, 
      income: Number(asIncome)||0, 
      currency: '₽',
      description: asDesc
    };

    if (editAssetId) {
      updateAsset(editAssetId, assetData);
      setEditAssetId(null);
      toast.success('Актив обновлен');
    } else {
      addAsset({ ...assetData, payments: [] });
      toast.success('Актив добавлен');
    }
    setAsName(''); setAsValue(''); setAsIncome(''); setAsDesc('');
  };

  const startEditAsset = (a: Asset) => {
    setEditAssetId(a.id);
    setAsName(a.name);
    setAsType(a.type);
    setAsValue(String(a.value));
    setAsIncome(String(a.income));
    setAsDesc(a.description || '');
  };

  const handleAddPayment = () => {
    if (!selectedAssetId || !payAmount) return;
    addAssetPayment(selectedAssetId, { month: payMonth, amount: Number(payAmount) });
    setPayAmount('');
    toast.success('Выплата добавлена');
  };

  const selectedAsset = assets.find(a => a.id === selectedAssetId);

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Финансы</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl overflow-x-auto no-scrollbar">
        {(['overview', 'accounts', 'assets', 'budgets'] as const).map(t => (
          <button key={t} onClick={() => { setTab(t); setSelectedAssetId(null); }} className={`flex-1 px-3 py-1.5 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${tab === t ? 'neo-raised text-main' : 'text-muted'}`}>
            {t === 'overview' ? 'Обзор' : t === 'accounts' ? 'Счета' : t === 'assets' ? 'Активы' : 'Бюджеты'}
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
                    {accounts.map(a => <option key={a.id} value={a.id}>{a.name} ({a.balance} {a.currency})</option>)}
                  </select>
                  <select className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={toAcc} onChange={e => setToAcc(e.target.value)}>
                    <option value="">Куда (Счет)</option>
                    {accounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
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

      {tab === 'accounts' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editAccId ? 'Редактировать счет' : 'Новый счет'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={accName} onChange={e => setAccName(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Баланс" value={accBal} onChange={e => setAccBal(e.target.value)} />
              <select className="w-20 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={accCurrency} onChange={e => setAccCurrency(e.target.value)}>
                <option value="₽">₽</option><option value="$">$</option><option value="€">€</option>
              </select>
              <button className="neo-accent px-4 rounded-lg" onClick={() => {
                if(!accName) return;
                if (editAccId) {
                  updateAccount(editAccId, { name: accName, balance: Number(accBal) || 0, currency: accCurrency });
                  setEditAccId(null); toast.success('Счет обновлен');
                } else {
                  addAccount({ name: accName, balance: Number(accBal) || 0, currency: accCurrency });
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
                <span className={`font-bold ${a.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>{a.balance} {a.currency || '₽'}</span>
                <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { setEditAccId(a.id); setAccName(a.name); setAccBal(String(a.balance)); setAccCurrency(a.currency || '₽'); }}>✏️</button>
                <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { if(confirm(`Удалить счет "${a.name}"?`)) { deleteAccount(a.id); toast.success('Счет удален'); } }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'assets' && !selectedAsset && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold text-main uppercase">{editAssetId ? 'Редактировать актив' : 'Новый актив'}</p>
              {editAssetId && <button onClick={() => { setEditAssetId(null); setAsName(''); setAsValue(''); setAsIncome(''); setAsDesc(''); }} className="text-xs text-red-500">Отмена</button>}
            </div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название (например, Гараж)" value={asName} onChange={e => setAsName(e.target.value)} />
            <div className="flex gap-2">
              <select className="flex-1 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={asType} onChange={e => setAsType(e.target.value)}>
                {Object.entries(assetTypes).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
              </select>
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Стоимость, ₽" value={asValue} onChange={e => setAsValue(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Доход в месяц, ₽" value={asIncome} onChange={e => setAsIncome(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={handleSaveAsset}>{editAssetId ? '✓' : '+'}</button>
            </div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Описание (необяз.)" value={asDesc} onChange={e => setAsDesc(e.target.value)} />
          </div>
          
          {assets.map((a: Asset) => {
            const yearlyIncome = a.income * 12;
            const percent = a.value > 0 ? ((yearlyIncome / a.value) * 100).toFixed(1) : 0;
            return (
              <div key={a.id} className="flex justify-between items-center p-3 neo-raised cursor-pointer" onClick={() => setSelectedAssetId(a.id)}>
                <div>
                  <span className="font-bold text-main block">{a.name}</span>
                  <span className="text-[10px] text-muted uppercase">{assetTypes[a.type]?.label || 'Другое'} • Доходность: {percent}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span className="font-bold text-green-600 block">+{a.income} ₽/мес</span>
                    <span className="text-[10px] text-muted">Стоимость: {a.value} ₽</span>
                  </div>
                  <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={(e) => { e.stopPropagation(); startEditAsset(a); }}>✏️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'assets' && selectedAsset && (
        <div className="space-y-4">
          <button onClick={() => setSelectedAssetId(null)} className="text-sm text-blue-600 mb-2">← Назад к активам</button>
          <div className="neo-raised p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-xl font-bold text-main">{selectedAsset.name}</h2>
                <span className="text-xs text-muted uppercase">{assetTypes[selectedAsset.type]?.label}</span>
              </div>
              <button onClick={() => { if(confirm('Удалить актив?')) { deleteAsset(selectedAsset.id); setSelectedAssetId(null); } }} className="text-red-500 text-sm">Удалить</button>
            </div>
            
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="neo-inset p-2 text-center">
                <p className="text-[10px] text-muted uppercase">Стоимость</p>
                <p className="font-bold">{fmtMoney(selectedAsset.value)}</p>
              </div>
              <div className="neo-inset p-2 text-center">
                <p className="text-[10px] text-muted uppercase">Доходность</p>
                <p className="font-bold text-green-600">
                  {selectedAsset.value > 0 ? ((selectedAsset.income * 12 / selectedAsset.value) * 100).toFixed(1) : 0}% годовых
                </p>
              </div>
            </div>

            <div className="flex gap-2 mb-4">
              <input type="month" className="neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800 flex-1" value={payMonth} onChange={e => setPayMonth(e.target.value)} />
              <input type="number" className="neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800 flex-1" placeholder="Сумма выплаты" value={payAmount} onChange={e => setPayAmount(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={handleAddPayment}>+</button>
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b dark:border-slate-600">
                    <th className="py-2 text-muted font-bold uppercase text-[10px]">Месяц</th>
                    <th className="py-2 text-muted font-bold uppercase text-[10px] text-right">Выплата</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedAsset.payments || []).length === 0 && (
                    <tr><td colSpan={2} className="text-center py-4 text-muted">Выплат пока нет</td></tr>
                  )}
                  {(selectedAsset.payments || []).slice().sort((a,b) => b.month.localeCompare(a.month)).map((p, i) => (
                    <tr key={i} className="border-b dark:border-slate-700 last:border-0">
                      <td className="py-2">{p.month.split('-').reverse().join('.')}</td>
                      <td className="py-2 text-right font-bold text-green-600">+{fmtMoney(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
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
