import { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { useStore } from '../store/appStore';
import type { Period } from '../utils/analyticsUtils';
import {
  getPeriodStart, taskStats, tasksByTopic, tasksDaily,
  habitStats, habitsWeekly, financeStats, financeMonthly,
  workoutStats, ideaStats,
} from '../utils/analyticsUtils';
import { fmtMoney } from '../utils/financeUtils';

const PERIODS: { key: Period; label: string }[] = [
  { key: 'week', label: 'Неделя' },
  { key: 'month', label: 'Месяц' },
  { key: 'year', label: 'Год' },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Analytics() {
  const [period, setPeriod] = useState<Period>('month');
  const start = useMemo(() => getPeriodStart(period), [period]);

  const tasks = useStore(s => s.tasks);
  const topics = useStore(s => s.topics);
  const habits = useStore(s => s.habits);
  const finance = useStore(s => s.finances);
  const workouts = useStore(s => s.workouts);
  const ideas = useStore(s => s.ideas);

  const ts = useMemo(() => taskStats(tasks, start), [tasks, start]);
  const hs = useMemo(() => habitStats(habits, start), [habits, start]);
  const fs = useMemo(() => financeStats(finance, start), [finance, start]);
  const ws = useMemo(() => workoutStats(workouts, start), [workouts, start]);
  const is = useMemo(() => ideaStats(ideas), [ideas]);

  const dailyTasks = useMemo(() => tasksDaily(tasks, 30), [tasks]);
  const weeklyHabits = useMemo(() => habitsWeekly(habits), [habits]);
  const monthlyFinance = useMemo(() => financeMonthly(finance), [finance]);
  const byTopic = useMemo(() => tasksByTopic(tasks, start), [tasks, start]);

  const topicMap = useMemo(() => new Map(topics.map(t => [t.id, t.name])), [topics]);
  const topicChart = byTopic.map(t => ({
    name: topicMap.get(t.topicId) || 'Без темы',
    done: t.done,
    pending: t.total - t.done,
  }));

  return (
    <div className="p-4 pb-24 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold" style={{ color: 'var(--text-main)' }}>Аналитика</h1>
        <div className="flex gap-1 neo-inset rounded-xl p-1">
          {PERIODS.map(p => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-3 py-1 text-xs rounded-lg font-medium transition ${
                period === p.key ? 'neo-primary text-white' : ''
              }`}
              style={period !== p.key ? { color: 'var(--text-muted)' } : {}}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <KpiCard label="Задачи выполнены" value={`${ts.done}/${ts.total}`} sub={`${ts.completionRate}%`} color="blue" />
        <KpiCard label="Просрочено" value={String(ts.overdue)} sub="задач" color={ts.overdue > 0 ? 'red' : 'green'} />
        <KpiCard label="Привычки (логи)" value={String(hs.totalLogs)} sub={`${hs.activeHabits}/${hs.habitCount} активных`} color="purple" />
        <KpiCard label="Финансы" value={fmtMoney(fs.balance)} sub={`+${fmtMoney(fs.income)} / -${fmtMoney(fs.expense)}`} color={fs.balance >= 0 ? 'green' : 'red'} />
      </div>

      <Section title="Задачи за 30 дней">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={dailyTasks}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
            <YAxis tick={{ fontSize: 10 }} stroke="var(--text-muted)" allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Line type="monotone" dataKey="created" name="Создано" stroke="#3b82f6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="done" name="Выполнено" stroke="#10b981" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Активность привычек (8 недель)">
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weeklyHabits}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="week" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
            <YAxis tick={{ fontSize: 10 }} stroke="var(--text-muted)" allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="logs" name="Логи" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Доходы и расходы (6 месяцев)">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthlyFinance}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
            <YAxis tick={{ fontSize: 10 }} stroke="var(--text-muted)" />
            <Tooltip
              formatter={(v) => fmtMoney(Number(v))}
              contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="income" name="Доход" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Расход" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Section>

      <Section title="Задачи по темам">
        {topicChart.length === 0 ? (
          <p className="text-sm py-6 text-center" style={{ color: 'var(--text-muted)' }}>Нет данных за период</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={topicChart} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10 }} stroke="var(--text-muted)" allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} stroke="var(--text-muted)" width={90} />
              <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="done" name="Выполнено" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
              <Bar dataKey="pending" name="Осталось" stackId="a" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <Section title="Идеи">
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={[
                { name: 'Успех', value: is.success },
                { name: 'Провал', value: is.fail },
                { name: 'В работе', value: is.pending },
              ].filter(d => d.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={55} innerRadius={30}>
                {[is.success, is.fail, is.pending].map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-3 text-[10px]" style={{ color: 'var(--text-muted)' }}>
            <span>✅ {is.success}</span><span>❌ {is.fail}</span><span>⏳ {is.pending}</span>
          </div>
        </Section>

        <Section title="Спорт">
          <div className="flex flex-col items-center justify-center h-[160px] gap-2">
            <span className="text-3xl font-bold" style={{ color: 'var(--text-main)' }}>{ws.rate}%</span>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>выполнено</span>
            <div className="w-full neo-inset rounded-full h-3 mt-2 overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${ws.rate}%`, background: '#3b82f6' }} />
            </div>
            <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{ws.done} из {ws.total} тренировок</span>
          </div>
        </Section>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  const colorMap: Record<string, string> = { blue: '#3b82f6', green: '#10b981', red: '#ef4444', purple: '#8b5cf6' };
  return (
    <div className="neo-raised rounded-2xl p-3">
      <div className="text-[10px] font-medium mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
      <div className="text-lg font-bold" style={{ color: colorMap[color] || 'var(--text-main)' }}>{value}</div>
      <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="neo-raised rounded-2xl p-3">
      <h2 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-muted)' }}>{title}</h2>
      {children}
    </div>
  );
}
