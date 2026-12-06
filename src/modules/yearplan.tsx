import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/appStore';
import MonthCalendar from '../components/MonthCalendar';

const monthNames = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];

export default function YearPlan() {
  const { tasks, habits } = useStore();
  const navigate = useNavigate();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [openMonth, setOpenMonth] = useState<number | null>(now.getMonth());
  const [selected, setSelected] = useState<string | undefined>();

  const goDay = (date: string) => {
    setSelected(date);
    navigate(`/planner/${date}`);
  };

  return (
    <div className="p-4 pb-24">
      <div className="flex items-center justify-between mb-4">
        <button className="px-3 py-1 border rounded" onClick={() => setYear((y) => y - 1)}>←</button>
        <h1 className="text-2xl font-bold">{year}</h1>
        <button className="px-3 py-1 border rounded" onClick={() => setYear((y) => y + 1)}>→</button>
      </div>

      <div className="space-y-2">
        {monthNames.map((name, idx) => {
          const open = openMonth === idx;
          return (
            <div key={idx} className="border rounded-lg overflow-hidden">
              <button
                className={`w-full flex justify-between items-center px-4 py-2 ${open ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-gray-50 dark:bg-slate-800'}`}
                onClick={() => setOpenMonth(open ? null : idx)}
              >
                <span className="font-semibold">{name}</span>
                <span className="text-gray-400 text-sm">{open ? '▲' : '▼'}</span>
              </button>
              {open && (
                <div className="p-2">
                  <MonthCalendar
                    year={year}
                    month={idx}
                    tasks={tasks}
                    habits={habits}
                    onPickDay={goDay}
                    selectedDate={selected}
                  />
                  <div className="flex items-center gap-2 mt-2 text-[9px] text-muted">
                    <span>Меньше</span>
                    <div className="w-3 h-3 rounded-sm bg-gray-200 dark:bg-slate-700" />
                    <div className="w-3 h-3 rounded-sm bg-green-300 dark:bg-green-900" />
                    <div className="w-3 h-3 rounded-sm bg-green-500 dark:bg-green-700" />
                    <div className="w-3 h-3 rounded-sm bg-green-700 dark:bg-green-500" />
                    <div className="w-3 h-3 rounded-sm bg-green-900 dark:bg-green-300" />
                    <span>Больше</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
