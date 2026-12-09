import { useState, useMemo } from 'react';
import { useStore } from '../store/appStore';
import { fmtMoney } from '../utils/financeUtils';
import { formatDate } from '../utils/formatDate';
import FinanceChart from '../components/FinanceChart';
import BusinessChart from '../components/BusinessChart';
import { toast } from 'sonner';
import type { FinanceEntry, Account, Asset, Debt, Goal, Category, Scope } from '../store/types';

const today = () => new Date().toISOString().slice(0, 10);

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
    categories, addCategory, deleteCategory, budgets, addBudget, updateBudget, deleteBudget,
    assets, addAsset, updateAsset, deleteAsset, addAssetPayment, deleteAssetPayment,
    recurrences, addRecurrence, deleteRecurrence,
    debts, addDebt, updateDebt, deleteDebt, payDebtMonth,
    goals, addGoal, updateGoal, deleteGoal, addGoalTransaction,
    settings, setMonthlyBudget
  } = useStore();
  
  const [scope, setScope] = useState<Scope>('personal');
  const [tab, setTab] = useState<'overview' | 'accounts' | 'assets' | 'goals' | 'categories' | 'debts' | 'recurrences'>('overview');
  const [selectedDebtId, setSelectedDebtId] = useState<string | null>(null);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [assetPeriod, setAssetPeriod] = useState<'month' | 'year' | 'all'>('all');

  const [type, setType] = useState<'income' | 'expense' | 'transfer'>('income');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [accountId, setAccountId] = useState('');
  const [debtId, setDebtId] = useState('');
  const [date, setDate] = useState(today());
  const [fromAcc, setFromAcc] = useState('');
  const [toAcc, setToAcc] = useState('');
  const [commission, setCommission] = useState('0');

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [editAccId, setEditAccId] = useState<string | null>(null);
  const [accName, setAccName] = useState('');
  const [accBal, setAccBal] = useState('');
  const [accCurrency, setAccCurrency] = useState('₽');

  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<'income' | 'expense'>('expense');
  const [catIcon, setCatIcon] = useState('📦');
  const [catBudget, setCatBudget] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  const [asName, setAsName] = useState('');
  const [asType, setAsType] = useState('other');
  const [asDesc, setAsDesc] = useState('');
  const [asValue, setAsValue] = useState('');
  const [editAssetId, setEditAssetId] = useState<string | null>(null);

  const [payAmount, setPayAmount] = useState('');
  const [payMonth, setPayMonth] = useState(today().slice(0, 7));
  const [payType, setPayType] = useState<'income' | 'expense'>('income');
  const [payDesc, setPayDesc] = useState('');

  const [debtName, setDebtName] = useState('');
  const [debtTotal, setDebtTotal] = useState('');
  const [debtRate, setDebtRate] = useState('');
  const [debtTerm, setDebtTerm] = useState('12');
  const [debtPaymentDay, setDebtPaymentDay] = useState('1');
  const [editDebtId, setEditDebtId] = useState<string | null>(null);

  const [goalName, setGoalName] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [editGoalId, setEditGoalId] = useState<string | null>(null);
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);
  const [goalTxAmount, setGoalTxAmount] = useState('');
  const [goalTxNote, setGoalTxNote] = useState('');

  const [recType, setRecType] = useState<'income' | 'expense'>('income');
  const [recAmount, setRecAmount] = useState('');
  const [recSource, setRecSource] = useState('');
  const [recDay, setRecDay] = useState('1');

  const monthBudget = settings.monthlyBudget ? String(settings.monthlyBudget) : '';
  const [monthBudgetInput, setMonthBudgetInput] = useState(monthBudget);
  const [earlyAmount, setEarlyAmount] = useState('');

  const year = new Date().getFullYear();

  const scopedFinances = useMemo(() => finances.filter(f => f.scope === scope), [finances, scope]);
  const scopedAccounts = useMemo(() => accounts.filter(a => a.scope === scope), [accounts, scope]);
  const scopedCategories = useMemo(() => categories.filter(c => c.scope === scope), [categories, scope]);
  const scopedAssets = useMemo(() => assets.filter(a => a.scope === scope), [assets, scope]);
  const scopedDebts = useMemo(() => debts.filter(d => d.scope === scope), [debts, scope]);
  const scopedGoals = useMemo(() => goals.filter(g => g.scope === scope), [goals, scope]);
  const scopedRecurrences = useMemo(() => recurrences.filter(r => r.scope === scope), [recurrences, scope]);

  const inPeriod = useMemo(() => scopedFinances.filter(f => f.date.startsWith(String(year))), [scopedFinances]);

  const income = inPeriod.filter(f => f.type === 'income').reduce((s, f) => s + f.amount, 0);
  const expense = inPeriod.filter(f => f.type === 'expense').reduce((s, f) => s + f.amount, 0);
  const balance = income - expense;

  const monthExpense = inPeriod.filter(f => f.date.startsWith(today().slice(0, 7)) && f.type === 'expense').reduce((s, f) => s + f.amount, 0);
  const monthBudgetNum = settings.monthlyBudget || 0;
  const monthBudgetPercent = monthBudgetNum > 0 ? Math.min(100, Math.round((monthExpense / monthBudgetNum) * 100)) : 0;

  const filtered = useMemo(() => {
    return inPeriod
      .filter(f => filterType === 'all' || f.type === filterType)
      .filter(f => f.source.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [inPeriod, filterType, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, FinanceEntry[]> = {};
    filtered.forEach(f => { if (!groups[f.date]) groups[f.date] = []; groups[f.date].push(f); });
    return groups;
  }, [filtered]);

  const submit = () => {
    const num = Number(amount);
    if (!num || num <= 0) return toast.error('Введите сумму');

    if (type === 'transfer') {
      if (!fromAcc || !toAcc) return toast.error('Выберите счета');
      const from = accounts.find(a => a.id === fromAcc);
      if (!from || from.balance < num) return toast.error('Недостаточно средств');
      const fee = num * (Number(commission) / 100);
      updateAccount(fromAcc, { balance: from.balance - num - fee });
      const to = accounts.find(a => a.id === toAcc);
      if (to) updateAccount(toAcc, { balance: to.balance + num });
      toast.success(`Перевод выполнен (комиссия: ${fmtMoney(fee)})`);
      setAmount(''); setFromAcc(''); setToAcc(''); setCommission('0'); setShowForm(false); return;
    }

    if (debtId) {
      const debt = debts.find(d => d.id === debtId);
      if (debt) { payDebtMonth(debt.id, num); toast.success(`Платёж внесён: ${fmtMoney(num)}`); }
    } else if (accountId) {
      const acc = accounts.find(a => a.id === accountId);
      if (acc) updateAccount(accountId, { balance: type === 'income' ? acc.balance + num : acc.balance - num });
    }

    if (type === 'expense' && monthBudgetNum > 0) {
      const newTotal = monthExpense + num;
      if (newTotal >= monthBudgetNum * 0.9) toast.warning(`Внимание: вы потратили ${Math.round((newTotal / monthBudgetNum) * 100)}% от месячного бюджета!`);
    }

    if (editId) { deleteFinance(editId); addFinance({ date, type, amount: num, source: source.trim() || (debtId ? `Платёж по кредиту` : ''), categoryId, accountId, debtId, scope }); setEditId(null); toast.success('Обновлено'); }
    else { addFinance({ date, type, amount: num, source: source.trim() || (debtId ? `Платёж по кредиту` : ''), categoryId, accountId, debtId, scope }); toast.success('Добавлено'); }
    setAmount(''); setSource(''); setCategoryId(''); setDate(today()); setDebtId(''); setShowForm(false);
  };

  const startEdit = (f: FinanceEntry) => {
    setTab('overview'); setEditId(f.id); setType(f.type); setAmount(String(f.amount));
    setSource(f.source); setCategoryId(f.categoryId || ''); setAccountId(f.accountId || ''); setDate(f.date);
    setDebtId(f.debtId || ''); setShowForm(true);
  };

  const handleSaveAsset = () => {
    if(!asName) return;
    if (editAssetId) { updateAsset(editAssetId, { name: asName, type: asType as any, value: Number(asValue)||0, currency: '₽', description: asDesc }); setEditAssetId(null); toast.success('Обновлен'); }
    else { addAsset({ name: asName, type: asType as any, value: Number(asValue)||0, currency: '₽', description: asDesc, scope }); toast.success('Добавлен'); }
    setAsName(''); setAsValue(''); setAsDesc('');
  };

  const handleSaveAccount = () => {
    if(!accName) return;
    if (editAccId) { updateAccount(editAccId, { name: accName, balance: Number(accBal) || 0, currency: accCurrency }); setEditAccId(null); toast.success('Счет обновлен'); }
    else { addAccount({ name: accName, balance: Number(accBal) || 0, currency: accCurrency, scope }); toast.success('Счет создан'); }
    setAccName(''); setAccBal('');
  };

  const handleSaveDebt = () => {
    if (!debtName || !debtTotal || !debtTerm) return;
    if (editDebtId) { updateDebt(editDebtId, { name: debtName, totalAmount: Number(debtTotal), remainingAmount: Number(debtTotal), interestRate: Number(debtRate) || 0, termMonths: Number(debtTerm), paymentDay: Number(debtPaymentDay) || 1 }); setEditDebtId(null); toast.success('Кредит обновлен'); }
    else { addDebt({ name: debtName, totalAmount: Number(debtTotal), remainingAmount: Number(debtTotal), interestRate: Number(debtRate) || 0, monthlyPayment: 0, termMonths: Number(debtTerm), paymentDay: Number(debtPaymentDay) || 1, scope }); toast.success('Кредит создан'); }
    setDebtName(''); setDebtTotal(''); setDebtRate(''); setDebtTerm('12'); setDebtPaymentDay('1');
  };

  const handleSaveCategory = () => {
    if (!catName) return;
    if (editingCatId) {
      if (catBudget) { const existing = budgets.find(b => b.categoryId === editingCatId); if (existing) updateBudget(editingCatId, Number(catBudget)); else addBudget({ categoryId: editingCatId, limit: Number(catBudget) }); }
      else deleteBudget(editingCatId);
      setEditingCatId(null); toast.success('Категория обновлена');
    } else {
      addCategory({ name: catName, icon: catIcon, type: catType, scope });
      if (catBudget) {
        setTimeout(() => {
          const state = useStore.getState();
          const newCat = state.categories.find(c => c.name === catName && c.scope === scope);
          if (newCat) addBudget({ categoryId: newCat.id, limit: Number(catBudget) });
        }, 50);
      }
      toast.success('Категория создана');
    }
    setCatName(''); setCatIcon('📦'); setCatBudget(''); setCatType('expense');
  };

  const startEditCategory = (c: Category) => {
    setEditingCatId(c.id); setCatName(c.name); setCatIcon(c.icon); setCatType(c.type);
    const b = budgets.find(x => x.categoryId === c.id);
    setCatBudget(b ? String(b.limit) : ''); window.scrollTo(0, 0);
  };

  const selectedAsset = scopedAssets.find(a => a.id === selectedAssetId);
  let assetBalance = 0, assetIncome = 0, assetExpense = 0;
  
  if (selectedAsset) {
    const payments = selectedAsset.payments || [];
    const filteredPayments = payments.filter(p => {
      if (assetPeriod === 'month') return p.month === today().slice(0, 7);
      if (assetPeriod === 'year') return p.month.startsWith(String(year));
      return true;
    });
    assetIncome = filteredPayments.filter(p => p.type === 'income').reduce((s, p) => s + p.amount, 0);
    assetExpense = filteredPayments.filter(p => p.type === 'expense').reduce((s, p) => s + p.amount, 0);
    assetBalance = assetIncome - assetExpense;
  }

  const assetYield = selectedAsset && selectedAsset.value > 0 ? ((assetBalance / selectedAsset.value) * 100).toFixed(1) : 0;
  const selectedDebt = scopedDebts.find(d => d.id === selectedDebtId);

  const availableTabs: ('overview' | 'accounts' | 'assets' | 'goals' | 'categories' | 'debts' | 'recurrences')[] = 
    scope === 'personal' 
      ? ['overview', 'accounts', 'assets', 'goals', 'categories', 'debts', 'recurrences']
      : ['overview', 'assets'];

  return (
    <div className="p-4 pb-24">
      <h1 className="text-2xl font-bold mb-4 text-main tracking-tight">Финансы</h1>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl">
        <button onClick={() => { setScope('personal'); setTab('overview'); setSelectedAssetId(null); setSelectedDebtId(null); }} className={`flex-1 py-2 text-sm font-bold rounded-lg ${scope === 'personal' ? 'neo-raised text-main' : 'text-muted'}`}>Личные</button>
        <button onClick={() => { setScope('business'); setTab('overview'); setSelectedAssetId(null); setSelectedDebtId(null); }} className={`flex-1 py-2 text-sm font-bold rounded-lg ${scope === 'business' ? 'neo-raised text-main' : 'text-muted'}`}>Бизнес</button>
      </div>

      <div className="flex gap-1 mb-4 neo-inset p-1 rounded-xl overflow-x-auto no-scrollbar">
        {availableTabs.map(t => (
          <button key={t} onClick={() => { setTab(t); setSelectedAssetId(null); setSelectedDebtId(null); }} className={`flex-1 px-3 py-1.5 text-sm font-bold rounded-lg transition-all whitespace-nowrap ${tab === t ? 'neo-raised text-main' : 'text-muted'}`}>
            {t === 'overview' ? 'Обзор' : t === 'accounts' ? 'Счета' : t === 'assets' ? (scope === 'business' ? 'Бизнесы' : 'Активы') : t === 'goals' ? 'Цели' : t === 'categories' ? 'Категории' : t === 'debts' ? 'Кредиты' : 'Регулярные'}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-3 gap-2 mb-3">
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

          {scope === 'personal' && (
            <>
              <div className="neo-raised p-3 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-xs font-bold text-main uppercase">Бюджет месяца</p>
                  <div className="flex gap-1 items-center">
                    <input type="number" className="w-20 neo-inset px-2 py-1 text-xs bg-white dark:bg-slate-800" placeholder="Лимит" value={monthBudgetInput} onChange={e => setMonthBudgetInput(e.target.value)} />
                    <button className="text-blue-600 text-xs font-bold" onClick={() => { setMonthlyBudget(Number(monthBudgetInput) || 0, 'personal'); toast.success('Бюджет установлен'); }}>OK</button>
                  </div>
                </div>
                {monthBudgetNum > 0 && (
                  <>
                    <div className="flex justify-between text-[10px] text-muted mb-1">
                      <span>{fmtMoney(monthExpense)} из {fmtMoney(monthBudgetNum)}</span>
                      <span>{monthBudgetPercent}%</span>
                    </div>
                    <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                      <div className={`h-full ${monthBudgetPercent >= 90 ? 'bg-red-500' : monthBudgetPercent >= 70 ? 'bg-yellow-500' : 'bg-green-500'}`} style={{ width: `${monthBudgetPercent}%` }} />
                    </div>
                  </>
                )}
              </div>

              <FinanceChart entries={scopedFinances} year={year} />

              {showForm && (<div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setShowForm(false)}><div className="neo-raised w-full max-w-md max-h-[85vh] overflow-y-auto p-4 space-y-2 rounded-2xl" onClick={(e) => e.stopPropagation()}>
                <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800 font-bold" value={type} onChange={(e) => setType(e.target.value as any)}>
                  <option value="income">Доход</option><option value="expense">Расход</option><option value="transfer">Перевод</option>
                </select>

                {type === 'transfer' ? (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                      <input className="w-20 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Комиссия %" type="number" value={commission} onChange={(e) => setCommission(e.target.value)} />
                    </div>
                    <div className="flex gap-2">
                      <select className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={fromAcc} onChange={e => setFromAcc(e.target.value)}><option value="">Откуда</option>{scopedAccounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                      <select className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={toAcc} onChange={e => setToAcc(e.target.value)}><option value="">Куда</option>{scopedAccounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
                      <input className="w-[115px] neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </div>
                    <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Источник" value={source} onChange={(e) => setSource(e.target.value)} />
                    <div className="flex gap-2">
                      <select className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                        <option value="">Без категории</option>
                        {scopedCategories.filter(c => c.type === type).map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                      </select>
                      <select className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={accountId} onChange={e => setAccountId(e.target.value)}>
                        <option value="">Без счета</option>
                        {scopedAccounts.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    </div>
                    {type === 'expense' && (
                      <select className="w-full neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={debtId} onChange={e => setDebtId(e.target.value)}>
                        <option value="">Погасить кредит</option>
                        {scopedDebts.map(d => <option key={d.id} value={d.id}>{d.name} (осталось {fmtMoney(d.remainingAmount)})</option>)}
                      </select>
                    )}
                  </div>
                )}
                <button className="neo-accent px-5 w-full py-2 rounded-lg text-sm font-bold mt-1" onClick={submit}>{type === 'transfer' ? 'Перевести' : (editId ? 'Сохранить' : 'Добавить')}</button>
              </div></div>)}

              <div className="flex gap-2 mb-3">
                <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm" placeholder="🔍 Поиск..." value={search} onChange={e => setSearch(e.target.value)} />
                <select className="neo-inset px-2 py-2 text-sm" value={filterType} onChange={e => setFilterType(e.target.value as any)}><option value="all">Все</option><option value="income">Доходы</option><option value="expense">Расходы</option></select>
              </div>

              <div className="space-y-4">
                {Object.entries(grouped).sort((a, b) => b[0].localeCompare(a[0])).map(([dateStr, entries]) => {
                  const dayInc = entries.filter((f: FinanceEntry) => f.type === 'income').reduce((s: number, f: FinanceEntry) => s + f.amount, 0);
                  const dayExp = entries.filter((f: FinanceEntry) => f.type === 'expense').reduce((s: number, f: FinanceEntry) => s + f.amount, 0);
                  const dayBal = dayInc - dayExp;
                  return (
                  <div key={dateStr}>
                    <div className="flex justify-between items-center text-[10px] font-bold text-muted uppercase mb-1 px-1">
                      <span>{formatDate(dateStr)}</span>
                      <span className="flex gap-2 normal-case">
                        <span className="text-green-600">+{fmtMoney(dayInc)}</span>
                        <span className="text-red-600">−{fmtMoney(dayExp)}</span>
                        <span className={dayBal >= 0 ? 'text-green-700' : 'text-red-700'}>= {fmtMoney(dayBal)}</span>
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      {entries.map((f: FinanceEntry) => {
                        const cat = scopedCategories.find(c => c.id === f.categoryId);
                        return (
                          <div key={f.id} className="flex items-center gap-3 p-3 neo-raised text-sm overflow-hidden">
                            <span className="text-xl shrink-0">{cat?.icon || (f.type === 'income' ? '💵' : '🛒')}</span>
                            <div className="flex-1 min-w-0 pr-1">
                              <span className="font-medium truncate block text-main">{f.source}</span>
                              <span className="text-[10px] text-muted truncate block">{cat?.name || 'Без категории'}</span>
                            </div>
                            <span className={`font-bold shrink-0 ${f.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>{f.type === 'income' ? '+' : '−'}{fmtMoney(f.amount)}</span>
                            <div className="flex gap-1 shrink-0">
                              <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => startEdit(f)}>✏️</button>
                              <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => setDeleteId(f.id)}>✕</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );})}
              </div>

              <button
                onClick={() => { setEditId(null); setAmount(''); setSource(''); setDate(today()); setShowForm(true); }}
                className="fixed bottom-24 right-4 w-14 h-14 rounded-full neo-primary flex items-center justify-center text-2xl font-light shadow-xl z-40 transition-transform active:scale-95"
                aria-label="Добавить операцию"
              >+</button>
            </>
          )}

          {scope === 'business' && (
            <>
              <div className="neo-raised p-3 mb-4 overflow-x-auto">
                <p className="text-sm font-bold text-main mb-2">Доходность по бизнесам</p>
                <table className="w-full text-xs min-w-[320px]">
                  <thead>
                    <tr className="border-b dark:border-slate-600">
                      <th className="text-left py-1 text-muted font-bold uppercase text-[10px]">Бизнес</th>
                      <th className="text-right py-1 text-muted font-bold uppercase text-[10px]">Доход</th>
                      <th className="text-right py-1 text-muted font-bold uppercase text-[10px]">Расход</th>
                      <th className="text-right py-1 text-muted font-bold uppercase text-[10px]">Прибыль</th>
                      <th className="text-right py-1 text-muted font-bold uppercase text-[10px]">Доходн.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scopedAssets.map(a => {
                      const inc = a.payments?.filter(p => p.type === 'income').reduce((s, p) => s + p.amount, 0) || 0;
                      const exp = a.payments?.filter(p => p.type === 'expense').reduce((s, p) => s + p.amount, 0) || 0;
                      const profit = inc - exp;
                      const yieldPct = a.value > 0 ? ((profit / a.value) * 100).toFixed(1) : '0';
                      return (
                        <tr key={a.id} className="border-b dark:border-slate-700 last:border-0">
                          <td className="py-1 truncate max-w-[90px]">{a.name}</td>
                          <td className="py-1 text-right text-green-600">{fmtMoney(inc)}</td>
                          <td className="py-1 text-right text-red-600">{fmtMoney(exp)}</td>
                          <td className={`py-1 text-right font-bold ${profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>{fmtMoney(profit)}</td>
                          <td className="py-1 text-right text-blue-600 font-bold">{yieldPct}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {scopedAssets.length === 0 && <p className="text-xs text-muted">Добавьте бизнес во вкладке «Бизнесы»</p>}
              </div>

              <BusinessChart assets={scopedAssets} year={year} />
            </>
          )}
        </>
      )}

      {tab === 'goals' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold text-main uppercase">{editGoalId ? 'Редактировать цель' : 'Новая цель'}</p>
              {editGoalId && <button onClick={() => { setEditGoalId(null); setGoalName(''); setGoalDesc(''); setGoalTarget(''); setGoalCurrent(''); }} className="text-xs text-red-500">Отмена</button>}
            </div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={goalName} onChange={e => setGoalName(e.target.value)} />
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Описание" value={goalDesc} onChange={e => setGoalDesc(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма цели" value={goalTarget} onChange={e => setGoalTarget(e.target.value)} />
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Накоплено" value={goalCurrent} onChange={e => setGoalCurrent(e.target.value)} />
            </div>
            <button className="neo-accent w-full py-2 rounded-lg text-sm font-bold" onClick={() => {
              if (!goalName || !goalTarget) return;
              if (editGoalId) { updateGoal(editGoalId, { name: goalName, description: goalDesc, target: Number(goalTarget), current: Number(goalCurrent) }); setEditGoalId(null); }
              else { addGoal({ name: goalName, description: goalDesc, target: Number(goalTarget), current: Number(goalCurrent) || 0, scope }); }
              setGoalName(''); setGoalDesc(''); setGoalTarget(''); setGoalCurrent('');
              toast.success(editGoalId ? 'Цель обновлена' : 'Цель создана');
            }}>{editGoalId ? 'Сохранить' : 'Создать'}</button>
          </div>

          {scopedGoals.map((g: Goal) => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            const expanded = expandedGoal === g.id;
            return (
              <div key={g.id} className="neo-raised p-3 cursor-pointer overflow-hidden" onClick={() => setExpandedGoal(expanded ? null : g.id)}>
                <div className="flex justify-between items-center mb-1 gap-2">
                  <span className="font-bold text-sm truncate flex-1">{g.name}</span>
                  <div className="flex gap-1 shrink-0">
                    <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={(e) => { e.stopPropagation(); setEditGoalId(g.id); setGoalName(g.name); setGoalDesc(g.description || ''); setGoalTarget(String(g.target)); setGoalCurrent(String(g.current)); }}>✏️</button>
                    <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={(e) => { e.stopPropagation(); if(confirm('Удалить цель?')) deleteGoal(g.id); }}>✕</button>
                  </div>
                </div>
                {g.description && <p className="text-xs text-muted mb-1 truncate">{g.description}</p>}
                <div className="flex justify-between text-[10px] text-muted mb-1">
                  <span className="truncate">{fmtMoney(g.current)} / {fmtMoney(g.target)}</span>
                  <span className="shrink-0 ml-2">{pct}%</span>
                </div>
                <div className="w-full h-2 neo-inset rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${pct}%` }} />
                </div>

                {expanded && (
                  <div className="mt-3 pt-3 border-t dark:border-slate-700" onClick={e => e.stopPropagation()}>
                    <p className="text-xs font-bold mb-2">Транзакции</p>
                    <div className="max-h-40 overflow-y-auto space-y-1 mb-2 pr-1">
                      {(g.transactions || []).map(t => (
                        <div key={t.id} className="flex justify-between text-xs gap-2 bg-gray-50 dark:bg-slate-800 p-1.5 rounded">
                          <span className="text-muted truncate flex-1 min-w-0">{formatDate(t.date)}{t.note && ` · ${t.note}`}</span>
                          <span className="font-bold text-green-600 shrink-0">+{fmtMoney(t.amount)}</span>
                        </div>
                      ))}
                      {(!g.transactions || g.transactions.length === 0) && <p className="text-xs text-muted">Нет транзакций</p>}
                    </div>
                    <div className="flex gap-1">
                      <input type="number" className="flex-1 min-w-0 neo-inset px-2 py-1 text-xs bg-white dark:bg-slate-800" placeholder="Сумма" value={goalTxAmount} onChange={e => setGoalTxAmount(e.target.value)} />
                      <input className="flex-1 min-w-0 neo-inset px-2 py-1 text-xs bg-white dark:bg-slate-800" placeholder="Комментарий" value={goalTxNote} onChange={e => setGoalTxNote(e.target.value)} />
                      <button className="neo-accent px-3 rounded text-xs shrink-0" onClick={() => {
                        if (goalTxAmount) { addGoalTransaction(g.id, Number(goalTxAmount), goalTxNote); setGoalTxAmount(''); setGoalTxNote(''); }
                      }}>+</button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'accounts' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">{editAccId ? 'Редактировать' : 'Новый счет'}</p>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={accName} onChange={e => setAccName(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Баланс" value={accBal} onChange={e => setAccBal(e.target.value)} />
              <select className="w-20 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={accCurrency} onChange={e => setAccCurrency(e.target.value)}><option value="₽">₽</option><option value="$">$</option><option value="€">€</option></select>
              <button className="neo-accent px-4 rounded-lg" onClick={handleSaveAccount}>{editAccId ? '✓' : '+'}</button>
            </div>
          </div>
          {scopedAccounts.map((a: Account) => (
            <div key={a.id} className="flex justify-between items-center p-3 neo-raised overflow-hidden">
              <span className="font-bold truncate mr-2">{a.name}</span>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`font-bold ${a.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>{a.balance} {a.currency}</span>
                <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { setEditAccId(a.id); setAccName(a.name); setAccBal(String(a.balance)); setAccCurrency(a.currency); }}>✏️</button>
                <button className="text-muted hover:text-red-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { if(confirm('Удалить?')) deleteAccount(a.id); }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'categories' && (
        <div className="space-y-6">
          <div className="neo-inset p-4 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold text-main uppercase">{editingCatId ? 'Редактировать' : 'Новая категория'}</p>
              {editingCatId && <button onClick={() => { setEditingCatId(null); setCatName(''); setCatIcon('📦'); setCatBudget(''); }} className="text-xs text-red-500">Отмена</button>}
            </div>
            <div className="flex gap-2">
              <select className="w-16 text-center neo-inset px-1 py-2 text-xl bg-white dark:bg-slate-800" value={catIcon} onChange={e => setCatIcon(e.target.value)}>
                {['🍔','🚗','🏠','💊','🎬','👕','📱','📦','💵','🎁','✈️','🐶','☕','🛒','💡','📚'].map(icon => <option key={icon} value={icon}>{icon}</option>)}
              </select>
              <input className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={catName} onChange={e => setCatName(e.target.value)} />
              <select className="w-24 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={catType} onChange={e => setCatType(e.target.value as any)} disabled={!!editingCatId}>
                <option value="expense">Расход</option><option value="income">Доход</option>
              </select>
            </div>
            <div className="flex gap-2 items-center">
              <label className="text-xs text-muted">Бюджет:</label>
              <input type="number" className="flex-1 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Лимит (₽)" value={catBudget} onChange={e => setCatBudget(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg font-bold" onClick={handleSaveCategory}>{editingCatId ? '✓' : '+'}</button>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm text-red-500 uppercase tracking-wide mb-2">Расходы</h3>
            <div className="space-y-2">
              {scopedCategories.filter(c => c.type === 'expense').map(c => {
                const budget = budgets.find(b => b.categoryId === c.id);
                const spent = inPeriod.filter(f => f.type === 'expense' && f.categoryId === c.id).reduce((s, f) => s + f.amount, 0);
                const pct = budget && budget.limit > 0 ? Math.min(100, Math.round((spent / budget.limit) * 100)) : 0;
                return (
                  <div key={c.id} className="neo-raised p-3 cursor-pointer" onClick={() => startEditCategory(c)}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm truncate mr-2">{c.icon} {c.name}</span>
                      <button className="text-muted hover:text-red-500 w-6 h-6 flex items-center justify-center neo-btn shrink-0" onClick={(e) => { e.stopPropagation(); if(confirm('Удалить?')) deleteCategory(c.id); }}>✕</button>
                    </div>
                    {budget && (
                      <>
                        <div className="flex justify-between text-[10px] text-muted mb-1"><span>{fmtMoney(spent)} / {fmtMoney(budget.limit)}</span><span>{pct}%</span></div>
                        <div className="w-full h-1.5 neo-inset rounded-full overflow-hidden"><div className={`h-full ${pct >= 90 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${pct}%` }} /></div>
                      </>
                    )}
                    {!budget && <p className="text-[10px] text-muted">Бюджет не задан</p>}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-sm text-green-600 uppercase tracking-wide mb-2">Доходы</h3>
            <div className="space-y-2">
              {scopedCategories.filter(c => c.type === 'income').map(c => (
                <div key={c.id} className="flex justify-between items-center p-3 neo-raised text-sm cursor-pointer" onClick={() => startEditCategory(c)}>
                  <span className="font-bold truncate mr-1">{c.icon} {c.name}</span>
                  <button className="text-muted hover:text-red-500 w-6 h-6 flex items-center justify-center neo-btn" onClick={(e) => { e.stopPropagation(); if(confirm('Удалить?')) deleteCategory(c.id); }}>✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'debts' && !selectedDebt && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <div className="flex justify-between items-center">
              <p className="text-sm font-bold text-main uppercase">{editDebtId ? 'Редактировать' : 'Новый кредит'}</p>
              {editDebtId && <button onClick={() => { setEditDebtId(null); setDebtName(''); setDebtTotal(''); setDebtRate(''); setDebtTerm('12'); setDebtPaymentDay('1'); }} className="text-xs text-red-500">Отмена</button>}
            </div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Название" value={debtName} onChange={e => setDebtName(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" value={debtTotal} onChange={e => setDebtTotal(e.target.value)} />
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Ставка %" value={debtRate} onChange={e => setDebtRate(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Срок (мес.)" value={debtTerm} onChange={e => setDebtTerm(e.target.value)} />
              <input type="number" className="w-24 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="День платежа" value={debtPaymentDay} onChange={e => setDebtPaymentDay(e.target.value)} />
            </div>
            <button className="neo-accent w-full py-2 rounded-lg text-sm font-bold" onClick={handleSaveDebt}>{editDebtId ? 'Сохранить' : 'Создать'}</button>
          </div>
          {scopedDebts.map((d: Debt) => {
            const paid = d.totalAmount - d.remainingAmount;
            const pct = Math.min(100, Math.round((paid / d.totalAmount) * 100));
            return (
              <div key={d.id} className="neo-raised p-4 overflow-hidden">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-main truncate cursor-pointer" onClick={() => setSelectedDebtId(d.id)}>{d.name}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-xs text-muted">{pct}%</span>
                    <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { setEditDebtId(d.id); setDebtName(d.name); setDebtTotal(String(d.totalAmount)); setDebtRate(String(d.interestRate)); setDebtTerm(String(d.termMonths || 12)); setDebtPaymentDay(String(d.paymentDay || 1)); window.scrollTo(0,0); }}>✏️</button>
                    <button className="text-red-400 hover:text-red-600 w-7 h-7 flex items-center justify-center neo-btn" onClick={() => { if(confirm('Удалить кредит?')) deleteDebt(d.id); }}>✕</button>
                  </div>
                </div>
                <div className="w-full h-2 neo-inset rounded-full overflow-hidden mb-2 cursor-pointer" onClick={() => setSelectedDebtId(d.id)}>
                  <div className="h-full bg-green-500" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex justify-between text-xs text-muted flex-wrap gap-1 cursor-pointer" onClick={() => setSelectedDebtId(d.id)}>
                  <span>Осталось: {fmtMoney(d.remainingAmount)}</span>
                  <span>Платёж: {fmtMoney(d.monthlyPayment)}/мес, {d.paymentDay || 1}-го</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'debts' && selectedDebt && (
        <div className="space-y-4">
          <button onClick={() => setSelectedDebtId(null)} className="text-sm text-blue-600 mb-2">← Назад</button>
          <div className="neo-raised p-4">
            <h2 className="text-xl font-bold text-main mb-1 truncate">{selectedDebt.name}</h2>
            <p className="text-xs text-muted mb-4">Сумма: {fmtMoney(selectedDebt.totalAmount)} • Ставка: {selectedDebt.interestRate}% • Платёж {selectedDebt.paymentDay || 1}-го</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Выплачено</p><p className="font-bold text-green-600 text-xs truncate">{fmtMoney(selectedDebt.totalAmount - selectedDebt.remainingAmount)}</p></div>
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Осталось</p><p className="font-bold text-red-600 text-xs truncate">{fmtMoney(selectedDebt.remainingAmount)}</p></div>
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Платёж</p><p className="font-bold text-main text-xs truncate">{fmtMoney(selectedDebt.monthlyPayment)}</p></div>
            </div>

            <div className="mb-4">
              <div className="flex gap-2">
                <input type="number" className="flex-1 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма платежа" value={earlyAmount} onChange={e => setEarlyAmount(e.target.value)} />
                <button className="neo-accent px-4 rounded-lg text-sm font-bold" onClick={() => {
                  if (earlyAmount && Number(earlyAmount) > 0) { payDebtMonth(selectedDebt.id, Number(earlyAmount)); setEarlyAmount(''); toast.success('Платёж внесён'); }
                }}>Внести</button>
              </div>
            </div>

            <p className="text-sm font-bold text-main mb-2">Фактические платежи</p>
            <div className="space-y-1 mb-4">
              {(selectedDebt.actualPayments || []).map(p => (
                <div key={p.id} className="flex justify-between text-xs bg-green-50 dark:bg-green-900/20 p-2 rounded">
                  <span className="text-muted">{formatDate(p.date)}</span>
                  <span className="font-bold text-green-600">−{fmtMoney(p.amount)}</span>
                </div>
              ))}
              {(!selectedDebt.actualPayments || selectedDebt.actualPayments.length === 0) && <p className="text-xs text-muted">Платежей пока нет</p>}
            </div>

            <p className="text-sm font-bold text-main mb-2">График погашения</p>
            <div className="w-full overflow-x-auto pb-2">
              <table className="w-full text-xs text-left min-w-[280px]">
                <thead><tr className="border-b dark:border-slate-600"><th className="py-2 text-muted font-bold uppercase text-[10px]">Месяц</th><th className="py-2 text-muted font-bold uppercase text-[10px] text-right">Сумма</th><th className="py-2 text-muted font-bold uppercase text-[10px] text-right">Статус</th></tr></thead>
                <tbody>
                  {(selectedDebt.schedule || []).map((p, i) => (
                    <tr key={i} className={p.paid ? 'bg-green-50 dark:bg-green-900/20' : ''}>
                      <td className="py-2">{p.month}</td>
                      <td className="py-2 text-right font-bold">{fmtMoney(p.amount)}</td>
                      <td className="py-2 text-right">{p.paid ? `✅ ${p.paidDate || ''}` : 'Ожидает'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'recurrences' && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <p className="text-sm font-bold text-main uppercase">Новая регулярная операция</p>
            <select className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" value={recType} onChange={e => setRecType(e.target.value as any)}>
              <option value="income">Доход</option><option value="expense">Расход</option>
            </select>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Источник" value={recSource} onChange={e => setRecSource(e.target.value)} />
            <div className="flex gap-2">
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Сумма" value={recAmount} onChange={e => setRecAmount(e.target.value)} />
              <input type="number" className="w-20 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" placeholder="День" min="1" max="31" value={recDay} onChange={e => setRecDay(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg shrink-0" onClick={() => { if(recSource && recAmount) { addRecurrence({ type: recType, amount: Number(recAmount), source: recSource, dayOfMonth: Number(recDay) || 1, scope }); setRecSource(''); setRecAmount(''); toast.success('Добавлено'); } }}>+</button>
            </div>
          </div>
          {scopedRecurrences.map(r => (
            <div key={r.id} className="flex justify-between items-center p-3 neo-raised overflow-hidden">
              <div className="min-w-0 pr-2">
                <span className="font-bold text-sm text-main block truncate">{r.source}</span>
                <span className="text-[10px] text-muted block truncate">{r.type === 'income' ? 'Доход' : 'Расход'} • {r.dayOfMonth}-го числа</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`font-bold text-sm ${r.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>{r.type === 'income' ? '+' : '−'}{fmtMoney(r.amount)}</span>
                <button className="text-red-400 text-xs" onClick={() => deleteRecurrence(r.id)}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'assets' && !selectedAsset && (
        <div className="space-y-4">
          <div className="neo-inset p-4 space-y-2">
            <div className="flex justify-between items-center"><p className="text-sm font-bold text-main uppercase">{editAssetId ? 'Ред.' : (scope === 'business' ? 'Новый бизнес' : 'Новый актив')}</p>{editAssetId && <button onClick={() => { setEditAssetId(null); setAsName(''); setAsValue(''); setAsDesc(''); }} className="text-xs text-red-500">Отмена</button>}</div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder={scope === 'business' ? 'Название бизнеса' : 'Название актива'} value={asName} onChange={e => setAsName(e.target.value)} />
            <div className="flex gap-2">
              {scope === 'personal' && (
                <select className="flex-1 min-w-0 neo-inset px-2 py-2 text-sm bg-white dark:bg-slate-800" value={asType} onChange={e => setAsType(e.target.value)}>
                  {Object.entries(assetTypes).map(([k, v]) => <option key={k} value={k}>{v.icon} {v.label}</option>)}
                </select>
              )}
              <input type="number" className="flex-1 min-w-0 neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Стоимость" value={asValue} onChange={e => setAsValue(e.target.value)} />
              <button className="neo-accent px-4 rounded-lg" onClick={handleSaveAsset}>{editAssetId ? '✓' : '+'}</button>
            </div>
            <input className="w-full neo-inset px-3 py-2 text-sm bg-white dark:bg-slate-800" placeholder="Описание" value={asDesc} onChange={e => setAsDesc(e.target.value)} />
          </div>
          {scopedAssets.map((a: Asset) => {
            const inc = a.payments?.filter(p => p.type === 'income').reduce((s, p) => s + p.amount, 0) || 0;
            const exp = a.payments?.filter(p => p.type === 'expense').reduce((s, p) => s + p.amount, 0) || 0;
            const pct = a.value > 0 ? (((inc - exp) / a.value) * 100).toFixed(1) : 0;
            return (
              <div key={a.id} className="flex justify-between items-center p-3 neo-raised cursor-pointer overflow-hidden" onClick={() => setSelectedAssetId(a.id)}>
                <div className="min-w-0 pr-2">
                  <span className="font-bold text-main block truncate">{a.name}</span>
                  {a.description && <span className="text-[10px] text-muted truncate block">{a.description}</span>}
                  <span className="text-[10px] text-muted uppercase truncate block">Доходность: {pct}%</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <span className={`font-bold block ${inc-exp >= 0 ? 'text-green-600' : 'text-red-600'}`}>{inc-exp} ₽</span>
                    <span className="text-[10px] text-muted">Сальдо</span>
                  </div>
                  <button className="text-muted hover:text-blue-500 w-7 h-7 flex items-center justify-center neo-btn" onClick={(e) => { e.stopPropagation(); setEditAssetId(a.id); setAsName(a.name); setAsType(a.type); setAsValue(String(a.value)); setAsDesc(a.description || ''); }}>✏️</button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'assets' && selectedAsset && (
        <div className="space-y-4">
          <button onClick={() => setSelectedAssetId(null)} className="text-sm text-blue-600 mb-2">← Назад</button>
          {selectedAsset.description && <p className="text-xs text-muted mb-2">{selectedAsset.description}</p>}
          <div className="neo-raised p-4">
            <div className="flex justify-between items-center mb-1">
              <h2 className="text-xl font-bold text-main truncate mr-2">{selectedAsset.name}</h2>
              <button onClick={() => { if(confirm('Удалить?')) { deleteAsset(selectedAsset.id); setSelectedAssetId(null); } }} className="text-red-500 text-xs font-bold shrink-0">Удалить</button>
            </div>
            <p className="text-xs text-muted uppercase mb-4">Стоимость: {fmtMoney(selectedAsset.value)}</p>
            <div className="flex gap-1 mb-4 bg-gray-100 dark:bg-slate-800 p-1 rounded-lg">
              {(['month', 'year', 'all'] as const).map(p => (
                <button key={p} onClick={() => setAssetPeriod(p)} className={`flex-1 py-1 text-xs font-bold rounded ${assetPeriod === p ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-muted'}`}>{p === 'month' ? 'Месяц' : p === 'year' ? 'Год' : 'Все'}</button>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Доход</p><p className="font-bold text-green-600 text-xs">{fmtMoney(assetIncome)}</p></div>
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Расход</p><p className="font-bold text-red-600 text-xs">{fmtMoney(assetExpense)}</p></div>
              <div className="neo-inset p-2 text-center"><p className="text-[10px] text-muted">Сальдо</p><p className="font-bold text-main text-xs">{fmtMoney(assetBalance)}</p></div>
            </div>
            <p className="text-center text-sm font-bold text-blue-600 mb-4">Доходность: {assetYield}%</p>

            <div className="space-y-2 mb-4 bg-gray-50 dark:bg-slate-800 p-3 rounded-lg">
              <div className="flex gap-1"><button onClick={() => setPayType('income')} className={`flex-1 py-1 text-xs font-bold rounded ${payType === 'income' ? 'bg-green-100 text-green-700' : 'bg-white dark:bg-slate-700 text-muted'}`}>+ Доход</button><button onClick={() => setPayType('expense')} className={`flex-1 py-1 text-xs font-bold rounded ${payType === 'expense' ? 'bg-red-100 text-red-700' : 'bg-white dark:bg-slate-700 text-muted'}`}>− Расход</button></div>
              <div className="flex gap-2">
                <input type="month" className="flex-1 min-w-0 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-700" value={payMonth} onChange={e => setPayMonth(e.target.value)} />
                <input type="number" className="flex-1 min-w-0 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-700" placeholder="Сумма" value={payAmount} onChange={e => setPayAmount(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <input className="flex-1 min-w-0 neo-inset px-2 py-1 text-sm bg-white dark:bg-slate-700" placeholder="Комментарий" value={payDesc} onChange={e => setPayDesc(e.target.value)} />
                <button className="neo-accent px-4 rounded-md font-bold" onClick={() => { if(payAmount) { addAssetPayment(selectedAsset.id, { month: payMonth, type: payType, amount: Number(payAmount), description: payDesc }); setPayAmount(''); setPayDesc(''); } }}>+</button>
              </div>
            </div>

            <div className="w-full overflow-x-auto pb-2">
              <p className="text-xs font-bold text-main mb-1">Транзакции</p>
              <table className="w-full text-xs text-left min-w-[320px]">
                <thead>
                  <tr className="border-b dark:border-slate-600">
                    <th className="py-2 text-muted font-bold uppercase text-[10px]">Дата</th>
                    <th className="py-2 text-muted font-bold uppercase text-[10px]">Тип</th>
                    <th className="py-2 text-muted font-bold uppercase text-[10px]">Комментарий</th>
                    <th className="py-2 text-muted font-bold uppercase text-[10px] text-right">Сумма</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedAsset.payments || []).slice().sort((a,b) => b.month.localeCompare(a.month)).map((p) => (
                    <tr key={p.id} className="border-b dark:border-slate-700 last:border-0">
                      <td className="py-2">{p.month}</td>
                      <td className="py-2 text-[10px] font-bold uppercase"><span className={p.type === 'income' ? 'text-green-600' : 'text-red-600'}>{p.type === 'income' ? 'Доход' : 'Расход'}</span></td>
                      <td className="py-2 text-muted truncate max-w-[80px]">{p.description || '—'}</td>
                      <td className={`py-2 text-right font-bold ${p.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>{p.type === 'income' ? '+' : '−'}{p.amount}</td>
                      <td className="py-2 text-right"><button onClick={() => deleteAssetPayment(selectedAsset.id, p.id)} className="text-red-400 text-xs">✕</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(selectedAsset.payments || []).length === 0 && <p className="text-muted text-sm text-center py-2">Транзакций нет</p>}
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4" onClick={() => setDeleteId(null)}>
          <div className="neo-raised w-full max-w-sm rounded-xl p-5" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-2 text-main">Удалить запись?</h3>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 bg-red-500 py-2 rounded-lg font-bold text-sm" onClick={() => { deleteFinance(deleteId); setDeleteId(null); toast.success('Удалено'); }}>Удалить</button>
              <button className="flex-1 neo-btn py-2 rounded-lg text-muted text-sm" onClick={() => setDeleteId(null)}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
