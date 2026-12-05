import { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './modules/dashboard';
import Topics from './modules/topics';
import TopicDetail from './modules/topicDetail';
import Planner from './modules/planner';
import Ideas from './modules/ideas';
import YearPlan from './modules/yearplan';
import Finance from './modules/finance';
import Dates from './modules/dates';
import Health from './modules/health';
import Settings from './modules/settings';
import More from './modules/more';
import Habits from './modules/habits';
import Analytics from './modules/analytics';
import Shopping from './modules/shopping';
import BottomNav from './components/BottomNav';
import ReminderBanner from './components/ReminderBanner';
import Toast from './components/Toast';
import ScrollToTop from './components/ScrollToTop';
import GlobalSearch from './components/GlobalSearch';
import Hotkeys from './components/Hotkeys';
import { useStore } from './store/appStore';

export default function App() {
  useEffect(() => {
    const today = new Date();
    const day = today.getDate();
    const monthKey = today.toISOString().slice(0, 7);
    const store = useStore.getState();
    
    store.recurrences.forEach(r => {
      if (day >= r.dayOfMonth) {
        const exists = store.finances.some(
          f => f.date.startsWith(monthKey) && f.source === r.source && f.amount === r.amount
        );
        if (!exists) {
          store.addFinance({
            date: `${monthKey}-${String(r.dayOfMonth).padStart(2, '0')}`,
            type: r.type,
            amount: r.amount,
            source: r.source,
          });
        }
      }
    });
  }, []);

  return (
    <HashRouter>
      <ScrollToTop />
      <Toast />
      <ReminderBanner />
      <div className="pb-16">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/topics" element={<Topics />} />
          <Route path="/topic/:id" element={<TopicDetail />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/planner/:date" element={<Planner />} />
          <Route path="/ideas" element={<Ideas />} />
          <Route path="/year" element={<YearPlan />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/dates" element={<Dates />} />
          <Route path="/health" element={<Health />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/more" element={<More />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/shopping" element={<Shopping />} />
        </Routes>
      </div>
      <BottomNav />
      <GlobalSearch />
      <Hotkeys />
    </HashRouter>
  );
}
