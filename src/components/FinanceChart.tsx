import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { FinanceEntry } from '../store/types';

const pad = (n: number) => String(n).padStart(2, '0');
const COLORS = ['#3b82f6', '#22c55e', '#f97316', '#a855f7', '#ef4444', '#eab308', '#14b8a6', '#64748b'];

interface Props { entries: FinanceEntry[]; year: number; }

export default function FinanceChart({ entries, year }: Props) {
  const monthly = Array.from({ length: 12 }, (_, m) => {
    const key = `${year}-${pad(m + 1)}`;
    const income = entries.filter((e) => e.type === 'income' && e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
    const expense = entries.filter((e) => e.type === 'expense' && e.date.startsWith(key)).reduce((s, e) => s + e.amount, 0);
    return { month: pad(m + 1), income, expense };
  });

  if (entries.length === 0) return <p className="text-gray-500 text-xs text-center py-3">Добавьте запись — появятся графики</p>;

  return (
    <div className="bg-white dark:bg-slate-800 border rounded-lg p-3 mb-3" style={{ height: 240 }}>
      <p className="text-sm font-bold text-main mb-2">Доходы vs Расходы ({year})</p>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={monthly} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="month" tick={{ fontSize: 9 }} />
          <YAxis tick={{ fontSize: 9 }} />
          <Tooltip contentStyle={{ fontSize: 11 }} />
          <Legend wrapperStyle={{ fontSize: 10 }} />
          <Bar dataKey="income" name="Доход" fill="#22c55e" radius={[3, 3, 0, 0]} />
          <Bar dataKey="expense" name="Расход" fill="#ef4444" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
