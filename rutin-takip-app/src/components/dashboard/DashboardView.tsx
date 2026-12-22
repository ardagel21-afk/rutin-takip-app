import React, { useState, useEffect } from 'react';
import { Flame, Plus, TrendingUp, Calendar, CheckCircle2, Play, Pause, RotateCcw } from 'lucide-react';
import { User, Activity } from '../../types';
import confetti from 'canvas-confetti';

interface DashboardViewProps {
  currentUser: User;
  friendUser?: User;
  activities: Activity[];
  onOpenAddModal: () => void;
}

const DEFAULT_HABITS = [
  { id: 'h1', text: '40 Soru Paragraf Çöz', icon: '📚' },
  { id: 'h2', text: '45 Dk Fitness & Ağırlık Antrenmanı', icon: '🏋️‍♂️' },
  { id: 'h3', text: '1 Saat Yüzme Antrenmanı', icon: '🏊' },
  { id: 'h4', text: '30 Dk Duolingo Pratiği', icon: '🦉' },
  { id: 'h5', text: '30 Sayfa Kitap Oku', icon: '📖' },
  { id: 'h6', text: '2.5 Litre Su Tüketimi', icon: '💧' }
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  friendUser,
  activities,
  onOpenAddModal,
}) => {
  const todayDateKey = new Date().toISOString().split('T')[0];

  // Daily Habits State with localStorage persistence
  const [checkedHabits, setCheckedHabits] = useState<Record<string, boolean>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('fp_checked_habits_by_date') || '{}');
      return saved[todayDateKey] || {};
    } catch (e) {
      return {};
    }
  });

  // Pomodoro Timer State
  const [isPomodoroRunning, setIsPomodoroRunning] = useState(false);
  const [pomodoroSecondsLeft, setPomodoroSecondsLeft] = useState(25 * 60);

  useEffect(() => {
    let timerId: any;
    if (isPomodoroRunning && pomodoroSecondsLeft > 0) {
      timerId = setInterval(() => {
        setPomodoroSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (pomodoroSecondsLeft === 0 && isPomodoroRunning) {
      setIsPomodoroRunning(false);
      try {
        confetti({ particleCount: 100, spread: 80 });
      } catch (e) {}
      alert('🎉 Pomodoro Seansı Tamamlandı! Harika bir odaklanma gerçekleşti.');
    }
    return () => clearInterval(timerId);
  }, [isPomodoroRunning, pomodoroSecondsLeft]);

  const toggleHabit = (habitId: string) => {
    const currentByDate = JSON.parse(localStorage.getItem('fp_checked_habits_by_date') || '{}');
    const todayChecked = currentByDate[todayDateKey] || {};
    const updatedToday = { ...todayChecked, [habitId]: !todayChecked[habitId] };

    currentByDate[todayDateKey] = updatedToday;
    localStorage.setItem('fp_checked_habits_by_date', JSON.stringify(currentByDate));
    setCheckedHabits(updatedToday);

    if (!todayChecked[habitId]) {
      try {
        confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
      } catch (e) {}
    }
  };

  const formatPomodoroTime = () => {
    const m = Math.floor(pomodoroSecondsLeft / 60);
    const s = pomodoroSecondsLeft % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const checkedCount = Object.values(checkedHabits).filter(Boolean).length;
  const habitProgressPct = Math.round((checkedCount / DEFAULT_HABITS.length) * 100);

  // My logged activities
  const myActivities = activities.filter((a) => a.userId === currentUser.id);

  // Map dates of activity for dynamic heatmap
  const activityDatesSet = new Set(
    myActivities.map((a) => a.createdAt ? a.createdAt.split('T')[0] : '')
  );

  const xpPercentage = Math.min(100, Math.round(((currentUser.xp || 150) / (currentUser.nextLevelXp || 450)) * 100));

  return (
    <div className="space-y-8 pb-16 animate-fadeIn">
      
      {/* User Banner */}
      <div className="glass-card p-6 sm:p-8 relative overflow-hidden border border-white/10">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-emerald-500/40 shadow-glow-emerald bg-slate-800"
              />
              <div className="absolute -bottom-2 -right-2 bg-amber-500 text-black font-extrabold text-xs px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-lg">
                <Flame className="w-3.5 h-3.5 fill-black" />
                <span>{currentUser.streakDays || 1}d Seri</span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{currentUser.name}</h1>
                <span className="px-3 py-1 text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-full">
                  Level {currentUser.level || 1} Gelişimci 🚀
                </span>
              </div>
              
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">{currentUser.bio}</p>

              {/* XP Bar */}
              <div className="mt-4 max-w-md">
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-slate-400">Seviye İlerlemesi</span>
                  <span className="text-emerald-400 font-bold">{currentUser.xp || 150} / {currentUser.nextLevelXp || 450} XP ({xpPercentage}%)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${xpPercentage}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full md:w-auto">
            <button
              onClick={onOpenAddModal}
              className="glass-button-primary py-3.5 px-6 font-bold text-sm flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
              <span>Yeni Aktivite Gir</span>
            </button>

            {friendUser && (
              <div className="p-3 rounded-2xl bg-[#111723]/90 border border-slate-800 text-xs text-slate-300 flex items-center gap-3">
                <img
                  src={friendUser.avatar}
                  alt=""
                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-slate-700"
                />
                <div>
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <span>{friendUser.name}</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  </p>
                  <p className="text-[10px] text-slate-400">{friendUser.streakDays || 1} Gün Seri • Onaylı Arkadaş</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pomodoro Timer Widget */}
      <div className="glass-card p-6 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 text-2xl">
            ⏰
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>Dahili Odaklanma & Pomodoro Zamanlayıcı</span>
            </h3>
            <p className="text-xs text-slate-400">Paragraf çözerken veya çalışırken sayacı başlat!</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-4xl font-mono font-black text-emerald-400 tracking-wider bg-slate-900 px-5 py-2 rounded-2xl border border-slate-800 shadow-inner">
            {formatPomodoroTime()}
          </span>
          <button
            onClick={() => setIsPomodoroRunning(!isPomodoroRunning)}
            className="glass-button-primary text-xs font-bold py-3 px-5 flex items-center gap-2"
          >
            {isPomodoroRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPomodoroRunning ? 'Duraklat' : '25 Dk Başlat'}</span>
          </button>
          <button
            onClick={() => { setIsPomodoroRunning(false); setPomodoroSecondsLeft(25 * 60); }}
            className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            title="Sıfırla"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Daily Routine Checklist */}
      <div className="glass-card p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Günün Rutin Check-List'i ({todayDateKey})</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                %{habitProgressPct} Tamamlandı
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Gece saat 00:00'da otomatik sıfırlanır ve arşive aktarılır.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {DEFAULT_HABITS.map((habit) => {
            const isChecked = !!checkedHabits[habit.id];
            return (
              <div
                key={habit.id}
                onClick={() => toggleHabit(habit.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                  isChecked
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-white shadow-glow-emerald'
                    : 'bg-[#111723] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{habit.icon}</span>
                  <span className={`text-xs font-bold ${isChecked ? 'line-through text-emerald-300' : ''}`}>
                    {habit.text}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {}}
                  className="w-4 h-4 rounded text-emerald-500 accent-emerald-500 cursor-pointer"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Dynamic Heatmap Grid (Son 30 Gün) */}
      <div className="glass-card p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <span>Disiplin Isı Haritası (Son 30 Gün)</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
            Dinamik Aktivite Takibi
          </span>
        </div>
        <p className="text-xs text-slate-400">Yeşil parlayan kareler aktivite ve rutin kaydettiğiniz günleri gösterir.</p>

        <div className="grid grid-cols-10 sm:grid-cols-15 gap-2 pt-2">
          {Array.from({ length: 30 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (29 - i));
            const dateStr = d.toISOString().split('T')[0];
            const hasRecordedActivity = activityDatesSet.has(dateStr) || (i === 29 && checkedCount > 0);

            return (
              <div
                key={i}
                title={`${dateStr}: ${hasRecordedActivity ? 'Aktivite Tamamlandı' : 'Kayıt Yok'}`}
                className={`h-9 rounded-xl border flex items-center justify-center text-xs font-extrabold transition-all cursor-pointer ${
                  hasRecordedActivity
                    ? 'bg-emerald-500/35 border-emerald-500/70 text-emerald-300 shadow-glow-emerald'
                    : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}
              >
                {d.getDate()}
              </div>
            );
          })}
        </div>
      </div>

      {/* Specialty Category Grid Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Yüzme Günlüğü 🏊</h4>
            <p className="text-xs text-slate-400 mt-1">1000m Serbest Stil</p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold text-xs">450 kcal</span>
        </div>

        <div className="glass-card p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Fitness & Ağırlık 🏋️‍♂️</h4>
            <p className="text-xs text-slate-400 mt-1">Göğüs & Kol Day</p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs">380 kcal</span>
        </div>

        <div className="glass-card p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">YKS / KPSS 📚</h4>
            <p className="text-xs text-slate-400 mt-1">35.25 Net Paragraf</p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 font-bold text-xs">%88 Başarı</span>
        </div>

        <div className="glass-card p-5 border border-slate-800 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">Halı Saha ⚽</h4>
            <p className="text-xs text-slate-400 mt-1">8 - 5 Galibiyet</p>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 text-amber-300 font-bold text-xs">3 Gol 2 Asist</span>
        </div>
      </div>

      {/* Recent Logged Activities */}
      <div className="glass-card p-6 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>Son Aktiviteler & Öğünler</span>
            </h2>
            <p className="text-xs text-slate-400">Eklediğiniz son günlük başarılarınız</p>
          </div>

          <button onClick={onOpenAddModal} className="glass-button-secondary text-xs">
            <Plus className="w-4 h-4" />
            Aktivite Ekle
          </button>
        </div>

        {myActivities.length === 0 ? (
          <div className="text-center py-10 bg-[#111723]/50 rounded-2xl border border-dashed border-slate-800 text-xs text-slate-400">
            Henüz kaydedilmiş bir aktivite yok. Yukarıdaki "+ Yeni Aktivite Gir" butonuna tıklayarak ilk kaydınızı ekleyin!
          </div>
        ) : (
          <div className="space-y-3">
            {myActivities.map((act) => (
              <div key={act.id} className="p-4 rounded-2xl bg-[#111723]/80 border border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img src={act.userAvatar || currentUser.avatar} className="w-8 h-8 rounded-lg object-cover" />
                  <div>
                    <h4 className="text-sm font-bold text-white">{act.title}</h4>
                    {act.description && <p className="text-xs text-slate-400">{act.description}</p>}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-emerald-400 text-xs font-bold uppercase">
                  {act.category}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
