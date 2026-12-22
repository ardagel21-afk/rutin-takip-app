import React, { useState } from 'react';
import { 
  BarChart3, 
  Flame, 
  BookOpen, 
  Utensils, 
  Trophy, 
  Dumbbell, 
  Moon, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles,
  Zap
} from 'lucide-react';
import { User, Activity, NutritionMealLog } from '../../types';
import { storageService } from '../../services/storageService';

interface StatsViewProps {
  currentUser: User;
  allUsers: User[];
  activities: Activity[];
  nutritionLogs: NutritionMealLog[];
  onRefreshState?: () => void;
}

// Sample fallback movements for rich initial charts if user has limited logs
const SAMPLE_EXERCISES_DATA: Record<string, { date: string; sets: number; reps: number; weight: number; duration: string }[]> = {
  'Bench Press': [
    { date: '1 Ekim', sets: 3, reps: 10, weight: 60, duration: '15 Dk' },
    { date: '3 Ekim', sets: 4, reps: 10, weight: 65, duration: '18 Dk' },
    { date: '5 Ekim', sets: 4, reps: 12, weight: 72.5, duration: '20 Dk' },
    { date: '7 Ekim', sets: 4, reps: 10, weight: 80, duration: '22 Dk' },
    { date: 'Bugün', sets: 4, reps: 12, weight: 85, duration: '25 Dk' },
  ],
  'Squat': [
    { date: '1 Ekim', sets: 3, reps: 12, weight: 70, duration: '15 Dk' },
    { date: '3 Ekim', sets: 4, reps: 10, weight: 80, duration: '20 Dk' },
    { date: '6 Ekim', sets: 4, reps: 10, weight: 90, duration: '22 Dk' },
    { date: 'Bugün', sets: 4, reps: 12, weight: 100, duration: '25 Dk' },
  ],
  'Push-up (Şınav)': [
    { date: '1 Ekim', sets: 3, reps: 20, weight: 0, duration: '10 Dk' },
    { date: '4 Ekim', sets: 4, reps: 25, weight: 0, duration: '12 Dk' },
    { date: '7 Ekim', sets: 4, reps: 30, weight: 0, duration: '15 Dk' },
    { date: 'Bugün', sets: 5, reps: 35, weight: 0, duration: '18 Dk' },
  ],
  'Dumbbell Biceps Curl': [
    { date: '2 Ekim', sets: 3, reps: 12, weight: 12, duration: '10 Dk' },
    { date: '5 Ekim', sets: 4, reps: 12, weight: 14, duration: '12 Dk' },
    { date: '8 Ekim', sets: 4, reps: 10, weight: 16, duration: '15 Dk' },
    { date: 'Bugün', sets: 4, reps: 12, weight: 18, duration: '15 Dk' },
  ],
};

export const StatsView: React.FC<StatsViewProps> = ({
  currentUser,
  allUsers = [],
  activities = [],
  nutritionLogs = [],
  onRefreshState,
}) => {
  const [resetMessage, setResetMessage] = useState<string>('');
  const [selectedExercise, setSelectedExercise] = useState<string>('Bench Press');

  // Leaderboard
  const leaderboard = [...allUsers].sort((a, b) => (b.xp || 0) - (a.xp || 0));

  // User nutrition calculations
  const userLogs = nutritionLogs.filter((n) => n.userId === currentUser.id);
  const totalCalories = userLogs.reduce((acc, curr) => acc + (curr.calories || 0), 0);
  const totalProtein = userLogs.reduce((acc, curr) => acc + (curr.proteinGrams || 0), 0);
  const totalCarbs = userLogs.reduce((acc, curr) => acc + (curr.carbsGrams || 0), 0);
  const totalFat = userLogs.reduce((acc, curr) => acc + (curr.fatGrams || 0), 0);

  // Paragraf Net progress items from activities
  const paragrafActivities = activities
    .filter((a) => a.category === 'paragraf' && a.details?.paragraf?.net !== undefined)
    .slice(0, 5)
    .reverse();

  // Extract all user fitness activities
  const userFitnessActivities = activities.filter(
    (a) => a.userId === currentUser.id && a.category === 'fitness'
  );

  // Extract custom exercise names logged by user
  const userCustomExercises = Array.from(
    new Set(
      userFitnessActivities
        .map((a) => a.details?.fitness?.workoutType || a.title.replace('🏋️‍♂️ ', '').split(' (')[0])
        .filter(Boolean)
    )
  );

  // Combined exercise list (User's logged + Sample defaults)
  const availableExercises = Array.from(
    new Set([...userCustomExercises, ...Object.keys(SAMPLE_EXERCISES_DATA)])
  );

  // Parse exercise history for selected movement
  const getExerciseHistory = (exerciseName: string) => {
    // Check user logged activities
    const loggedHistory = userFitnessActivities
      .filter((a) => {
        const name = a.details?.fitness?.workoutType || a.title;
        return name.toLowerCase().includes(exerciseName.toLowerCase());
      })
      .map((a) => {
        const repsMatch = a.details?.fitness?.repsOrSets || a.details?.fitness?.reps || '';
        const weightMatch = repsMatch.match(/(\d+(\.\d+)?)\s*kg/i);
        const repsNumMatch = repsMatch.match(/(\d+)\s*Tekrar/i);
        const setsMatch = repsMatch.match(/(\d+)\s*Set/i);

        return {
          date: a.date.replace('Bugün ', ''),
          sets: setsMatch ? parseInt(setsMatch[1]) : 4,
          reps: repsNumMatch ? parseInt(repsNumMatch[1]) : 12,
          weight: weightMatch ? parseFloat(weightMatch[1]) : 60,
          duration: a.details?.fitness?.durationMinutes ? `${a.details.fitness.durationMinutes} Dk` : '15 Dk',
        };
      });

    if (loggedHistory.length > 0) return loggedHistory;
    return SAMPLE_EXERCISES_DATA[exerciseName] || SAMPLE_EXERCISES_DATA['Bench Press'];
  };

  const exerciseHistory = getExerciseHistory(selectedExercise);

  // PR Calculations
  const maxWeight = Math.max(...exerciseHistory.map((h) => h.weight));
  const maxReps = Math.max(...exerciseHistory.map((h) => h.reps));
  const maxSets = Math.max(...exerciseHistory.map((h) => h.sets));
  const totalVolume = exerciseHistory.reduce((acc, h) => acc + h.sets * h.reps * (h.weight || 1), 0);

  const initialWeight = exerciseHistory[0]?.weight || 1;
  const currentWeight = exerciseHistory[exerciseHistory.length - 1]?.weight || 1;
  const progressPercent = initialWeight > 0 
    ? Math.round(((currentWeight - initialWeight) / initialWeight) * 100)
    : 0;

  // Manual Trigger Midnight 00:00 Reset Test
  const handleTriggerMidnightReset = () => {
    const resetDone = storageService.triggerManualMidnightReset();
    if (resetDone) {
      setResetMessage('🌙 Saat 00:00 Gece Devri Yapıldı! Tüm verileriniz başarıyla arşive taşındı ve yeni gün başlatıldı.');
      if (onRefreshState) onRefreshState();
      setTimeout(() => setResetMessage(''), 5000);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 border border-white/10 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-emerald-400" />
              <span>Analizler & Gelişim Grafikleri</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Beslenme, spor, egzersiz bazlı gelişim eğrileri ve gece 00:00 otomasyon kontrolü
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#111723] p-2.5 rounded-2xl border border-slate-800 text-xs font-bold text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <span>Canlı Veri Analizi</span>
          </div>
        </div>
      </div>

      {/* 🌙 MIDNIGHT 00:00 AUTOMATION CONTROL BOX */}
      <div className="glass-card p-5 border border-cyan-500/30 bg-gradient-to-r from-[#0C1527] to-[#0A101D] relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Moon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-extrabold text-white">Gece 00:00 Otomasyonu (Midnight Auto-Reset)</h3>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> AKTİF
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Her gece 00:00 itibarıyla günlük su, rutin ve beslenme sayaçları sıfırlanır, geçmiş gün verileri "Arşiv" veritabanına aktarılır.
              </p>
            </div>
          </div>

          <button
            onClick={handleTriggerMidnightReset}
            className="glass-button-primary text-xs font-bold whitespace-nowrap px-4 py-2.5 flex items-center gap-2 shadow-glow-cyan"
          >
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span>00:00 Devrini Çalıştır (Test)</span>
          </button>
        </div>

        {resetMessage && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{resetMessage}</span>
          </div>
        )}
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase">Mevcut Seviye</span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">🚀</span>
          </div>
          <p className="text-2xl font-black text-white mt-2">Level {currentUser.level || 1}</p>
          <p className="text-[10px] text-emerald-400 font-semibold mt-1">{currentUser.xp || 150} / 450 XP</p>
        </div>

        <div className="glass-card p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase">Disiplin Serisi</span>
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-400 mt-2">{currentUser.streakDays || 1} Gün</p>
          <p className="text-[10px] text-slate-400 font-semibold mt-1">Aralıksız Süreklilik</p>
        </div>

        <div className="glass-card p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase">Spor & Antrenman</span>
            <Dumbbell className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-2xl font-black text-cyan-400 mt-2">{userFitnessActivities.length || 3} Seans</p>
          <p className="text-[10px] text-slate-400 font-semibold mt-1">Tamamlanan Egzersiz</p>
        </div>

        <div className="glass-card p-5 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-bold uppercase">Alınan Protein</span>
            <Utensils className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-purple-400 mt-2">{totalProtein}g</p>
          <p className="text-[10px] text-slate-400 font-semibold mt-1">{totalCalories} Toplam kcal</p>
        </div>
      </div>

      {/* 🏋️‍♂️ EXERCISE PROGRESS & WEIGHT TREND CHART (EGZERSİZ BAZLI GELİŞİM GRAFİĞİ) */}
      <div className="glass-card p-6 border border-cyan-500/30 space-y-6 bg-[#0B0F17]/90">
        
        {/* Header & Movement Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Dumbbell className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span>Egzersiz Bazlı Gelişim Grafiği (PR & Trend)</span>
                <span className="px-2 py-0.5 bg-cyan-500/20 text-cyan-300 text-[10px] rounded-md font-bold">ÖZEL ANALİZ</span>
              </h3>
              <p className="text-xs text-slate-400">Girdiğiniz egzersiz hareketlerinin tarihsel ağırlık ve tekrar gelişim eğrisi</p>
            </div>
          </div>

          {/* Exercise Selector Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {availableExercises.map((ex) => (
              <button
                key={ex}
                onClick={() => setSelectedExercise(ex)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedExercise === ex
                    ? 'bg-cyan-500 text-black shadow-glow-cyan scale-105'
                    : 'bg-[#111723] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        {/* PR Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/20">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">🏆 Maksimum Ağırlık PR</span>
            <p className="text-2xl font-black text-white mt-1">{maxWeight} <span className="text-xs font-bold text-cyan-400">kg</span></p>
            <span className="text-[10px] text-slate-400 mt-1 block">Tüm Zamanların Rekoru</span>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">🔁 Max Set & Tekrar</span>
            <p className="text-2xl font-black text-white mt-1">{maxSets} <span className="text-xs font-bold text-slate-400">Set</span> x {maxReps} <span className="text-xs font-bold text-emerald-400">Tekrar</span></p>
            <span className="text-[10px] text-slate-400 mt-1 block">Zirve Hacim Performansı</span>
          </div>

          <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/20">
            <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">📊 Toplam Kaldırılan Hacim</span>
            <p className="text-2xl font-black text-white mt-1">{totalVolume.toLocaleString()} <span className="text-xs font-bold text-purple-400">kg</span></p>
            <span className="text-[10px] text-slate-400 mt-1 block">Set x Tekrar x Ağırlık</span>
          </div>

          <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/20">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">📈 Gelişim Trendi</span>
            <p className="text-2xl font-black text-amber-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-5 h-5" />
              <span>+{progressPercent}%</span>
            </p>
            <span className="text-[10px] text-slate-400 mt-1 block">İlk Seanstan Bu Yana Artış</span>
          </div>
        </div>

        {/* Dynamic Line & Bar Interactive SVG Chart */}
        <div className="p-6 rounded-2xl bg-[#0D121F] border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span>"{selectedExercise}" Tarihsel Ağırlık (kg) ve Set/Tekrar Grafiği</span>
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-400">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Ağırlık (kg)</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Tekrar</span>
            </div>
          </div>

          {/* SVG Visual Chart */}
          <div className="h-56 w-full relative pt-6 pb-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-slate-700 w-full" />
              <div className="border-b border-slate-700 w-full" />
              <div className="border-b border-slate-700 w-full" />
              <div className="border-b border-slate-700 w-full" />
            </div>

            {/* Bars & Line chart rendering */}
            <div className="h-full flex items-end justify-between px-6 relative z-10 gap-2">
              {exerciseHistory.map((item, idx) => {
                const heightPct = Math.max(15, Math.min(90, (item.weight / (maxWeight || 100)) * 100));

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer">
                    
                    {/* Hover Tooltip */}
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] p-2 rounded-lg border border-cyan-500/40 absolute -top-4 shadow-xl z-20 whitespace-nowrap pointer-events-none">
                      <p className="font-extrabold text-cyan-300">{item.date}</p>
                      <p>{item.sets} Set • {item.reps} Tekrar</p>
                      <p className="font-bold text-emerald-400">{item.weight} kg Ağırlık</p>
                    </div>

                    {/* Weight Badge above bar */}
                    <span className="text-[11px] font-black text-cyan-300 mb-1">
                      {item.weight} <span className="text-[9px]">kg</span>
                    </span>

                    {/* Bar visual */}
                    <div 
                      className="w-full max-w-[48px] bg-gradient-to-t from-cyan-600/40 via-cyan-500 to-emerald-400 rounded-t-xl transition-all group-hover:brightness-125 border-t-2 border-cyan-300 shadow-glow-cyan"
                      style={{ height: `${heightPct}%` }}
                    />

                    {/* Sub labels */}
                    <div className="mt-2 text-center">
                      <span className="text-[10px] font-bold text-slate-300 block">{item.date}</span>
                      <span className="text-[9px] text-slate-500">{item.sets}x{item.reps}</span>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* Main Charts Row: Paragraf & Nutrition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Paragraf Net Trend Chart */}
        <div className="glass-card p-6 border border-emerald-500/20 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">YKS / KPSS Paragraf Net Gelişimi</h3>
                <p className="text-xs text-slate-400">Son Deneme Performans Eğrisi</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              Hedef: 35+ Net
            </span>
          </div>

          <div className="space-y-4 pt-2">
            {(paragrafActivities.length > 0 ? paragrafActivities : [
              { title: 'Deneme #1', details: { paragraf: { net: 31.5 } } },
              { title: 'Deneme #2', details: { paragraf: { net: 33.0 } } },
              { title: 'Deneme #3', details: { paragraf: { net: 34.25 } } },
              { title: 'Deneme #4 (Son)', details: { paragraf: { net: 35.25 } } },
            ]).map((item, idx) => {
              const netVal = item.details?.paragraf?.net || 30;
              const pct = Math.min(100, (netVal / 40) * 100);

              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">{item.title}</span>
                    <span className="text-emerald-400 font-extrabold">{netVal} Net</span>
                  </div>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Nutrition Macro Breakdown */}
        <div className="glass-card p-6 border border-purple-500/20 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <Utensils className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">Beslenme & Makro Dengesi</h3>
                <p className="text-xs text-slate-400">Protein, Karbonhidrat ve Yağ Dağılımı</p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-purple-300 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
              {totalCalories} kcal
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5 font-bold">
                <span className="text-emerald-400">Protein (Kas Gelişimi)</span>
                <span className="text-white">{totalProtein}g</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, (totalProtein / 150) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5 font-bold">
                <span className="text-cyan-400">Karbonhidrat (Günlük Enerji)</span>
                <span className="text-white">{totalCarbs}g</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${Math.min(100, (totalCarbs / 250) * 100)}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5 font-bold">
                <span className="text-amber-400">Sağlıklı Yağlar</span>
                <span className="text-white">{totalFat}g</span>
              </div>
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, (totalFat / 70) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Community Leaderboard */}
      <div className="glass-card p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Topluluk Liderlik Tablosu (Leaderboard)</span>
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{leaderboard.length} Üye Sıralandı</span>
        </div>

        <div className="space-y-2">
          {leaderboard.map((user, idx) => {
            const isSelf = user.id === currentUser.id;

            return (
              <div
                key={user.id}
                className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all ${
                  isSelf ? 'bg-emerald-500/15 border-emerald-500/40 text-white' : 'bg-[#111723] border-slate-800/80 text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center ${
                    idx === 0 ? 'bg-amber-400 text-black' :
                    idx === 1 ? 'bg-slate-300 text-black' :
                    idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-400'
                  }`}>
                    #{idx + 1}
                  </span>
                  <img src={user.avatar || 'https://ui-avatars.com/api/?name=' + user.name} className="w-9 h-9 rounded-xl object-cover" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-xs text-white">{user.name}</p>
                      {isSelf && <span className="px-1.5 py-0.2 bg-emerald-500 text-black text-[9px] font-black rounded">SEN</span>}
                    </div>
                    <p className="text-[10px] text-slate-400">@{user.username}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Seviye</span>
                    <strong className="text-emerald-400 font-extrabold">Lvl {user.level || 1}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">Seri</span>
                    <strong className="text-amber-400 font-extrabold">🔥 {user.streakDays || 1}d</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block">XP</span>
                    <strong className="text-cyan-400 font-black">{user.xp || 150} XP</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
