import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import type { Asset } from '../store/types';

interface Props {
  assets: Asset[];
  year: number;
}

const MONTHS = ['01','02','03','04','05','06','07','08','09','10','11','12'];
const MONTH_NAMES = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];

export default function BusinessChart({ assets, year }: Props) {
  const monthly = MONTHS.map((m, idx) => {
    const key = `${year}-${m}`;
    let totalIncome = 0;
    let totalExpense = 0;
    assets.forEach(a => {
      (a.payments || []).filter(p => p.month === key).forEach(p => {
        if (p.type === 'income') totalIncome += p.amount;
        else totalExpense += p.amount;
      });
    });
    return { month: MONTH_NAMES[idx], income: totalIncome, expense: totalExpense, profit: totalIncome - totalExpense };
  });

  const byAsset = assets.map(a => {
    const inc = (a.payments || []).filter(p => p.type === 'income').reduce((s, p) => s + p.amount, 0);
    const exp = (a.payments || []).filter(p => p.type === 'expense').reduce((s, p) => s + p.amount, 0);
    const yieldPct = a.value > 0 ? Number((((inc - exp) / a.value) * 100).toFixed(1)) : 0;
    return { name: a.name, profit: inc - exp, yield: yieldPct };
  });

  if (assets.length === 0) {
    return <p className="text-muted text-xs text-center py-3">Добавьте бизнес — появятся графики</p>;
  }

  return (
    <div className="space-y-3">
      <div className="neo-raised p-3" style={{ height: 220 }}>
        <p className="text-sm font-bold text-main mb-1">Общая динамика по месяцам</p>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart data={monthly} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.3} />
            <XAxis dataKey="month" tick={{ fontSize: 9 }} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip contentStyle={{ fontSize: 11 }} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Line type="monotone" dataKey="income" name="Доход" stroke="#22c55e" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="expense" name="Расход" stroke="#ef4444" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="profit" name="Прибыль" stroke="#3b82f6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="neo-raised p-3" style={{ height: 220 }}>
        <p className="text-sm font-bold text-main mb-1">Прибыль по активам (₽)</p>
        <ResponsiveContainer width="100%" height="90%">
          <BarChart data={byAsset} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <XAxis dataKey="name" tick={{ fontSize: 9 }} />
            <YAxis tick={{ fontSize: 9 }} />
            <Tooltip contentStyle={{ fontSize: 11 }} />
            <Bar dataKey="profit" name="Прибыль" fill="#3b82f6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
