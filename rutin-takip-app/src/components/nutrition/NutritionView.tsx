import React, { useState } from 'react';
import { Utensils, Plus, Sparkles, Droplets, Flame, TrendingUp, BarChart2 } from 'lucide-react';
import { User, NutritionMealLog } from '../../types';
import { AddMealModal } from './AddMealModal';
import { storageService } from '../../services/storageService';

interface NutritionViewProps {
  currentUser: User;
  nutritionLogs: NutritionMealLog[];
  onAddMeal: (mealData: {
    mealType: NutritionMealLog['mealType'];
    description: string;
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    healthScore: number;
    aiAnalysis: string;
  }) => void;
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  currentUser,
  nutritionLogs,
  onAddMeal,
}) => {
  const [isAddMealModalOpen, setIsAddMealModalOpen] = useState(false);
  const [waterGlasses, setWaterGlasses] = useState(currentUser.waterGlassesToday || 6);

  const userLogs = nutritionLogs.filter((n) => n.userId === currentUser.id || n.userName === currentUser.name);

  // Daily totals
  const totalCalories = userLogs.reduce((acc, c) => acc + c.calories, 0);
  const totalProtein = userLogs.reduce((acc, c) => acc + c.proteinGrams, 0);
  const totalCarbs = userLogs.reduce((acc, c) => acc + c.carbsGrams, 0);
  const totalFat = userLogs.reduce((acc, c) => acc + c.fatGrams, 0);

  const calorieTarget = currentUser.calorieTarget || 2200;
  const proteinTarget = currentUser.proteinTarget || 140;

  const caloriePercentage = Math.min(100, Math.round((totalCalories / calorieTarget) * 100));
  const proteinPercentage = Math.min(100, Math.round((totalProtein / proteinTarget) * 100));

  const handleWaterClick = (index: number) => {
    const newCount = index + 1 === waterGlasses ? index : index + 1;
    setWaterGlasses(newCount);
    storageService.updateWaterGlasses(newCount);
  };

  // Mock weekly trends data for SVG chart rendering
  const weeklyTrends = [
    { day: 'Pzt', kcal: 1950, protein: 130 },
    { day: 'Sal', kcal: 2100, protein: 142 },
    { day: 'Çar', kcal: 1850, protein: 125 },
    { day: 'Per', kcal: 2250, protein: 150 },
    { day: 'Cum', kcal: 2050, protein: 138 },
    { day: 'Cmt', kcal: 2300, protein: 155 },
    { day: 'Paz', kcal: totalCalories || 1920, protein: totalProtein || 135 },
  ];

  const maxKcalInChart = 2500;

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* View Header */}
      <div className="glass-card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-500/15 via-pink-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-semibold mb-3">
              <Utensils className="w-4 h-4" />
              <span>Makro & Analiz Sistemi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Beslenme Takibi & Grafik Analizi
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Yediğin şeyleri yaz, yapay zeka analiz etsin, gelişimi grafiklerle takip et!
            </p>
          </div>

          <button
            onClick={() => setIsAddMealModalOpen(true)}
            className="w-full sm:w-auto py-3.5 px-6 rounded-2xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:from-purple-400 hover:to-rose-400 text-black font-extrabold text-sm shadow-glow-purple flex items-center justify-center gap-2 transition-all transform hover:scale-105"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>Yeni Öğün Yaz & Analiz Et</span>
          </button>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Calorie Gauge Ring */}
        <div className="glass-card p-6 border border-slate-800 flex flex-col items-center text-center justify-between">
          <div className="w-full flex items-center justify-between mb-4">
            <span className="text-xs font-bold uppercase text-slate-400">Günlük Kalori Dengesi</span>
            <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold">
              %{caloriePercentage} Tamamlandı
            </span>
          </div>

          <div className="relative w-40 h-40 flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.8"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-purple-500 transition-all duration-1000 ease-out"
                strokeDasharray={`${caloriePercentage}, 100`}
                strokeWidth="3.8"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <Flame className="w-6 h-6 text-purple-400 mb-0.5 animate-pulse" />
              <span className="text-2xl font-black text-white tracking-tight">{totalCalories}</span>
              <span className="text-[10px] text-slate-400">/ {calorieTarget} kcal</span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-2">
            Kalan: <strong className="text-purple-300">{Math.max(0, calorieTarget - totalCalories)} kcal</strong>
          </p>
        </div>

        {/* Macro Progress Bars */}
        <div className="glass-card p-6 border border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Makro Dağılımı</h3>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>

          {/* Protein */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold text-emerald-400">Protein (Kas Gelişimi)</span>
              <span className="font-bold text-slate-200">{totalProtein}g / {proteinTarget}g</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${proteinPercentage}%` }}
              />
            </div>
          </div>

          {/* Carbs */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold text-cyan-400">Karbonhidrat (Enerji)</span>
              <span className="font-bold text-slate-200">{totalCarbs}g / 250g</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((totalCarbs / 250) * 100))}%` }}
              />
            </div>
          </div>

          {/* Fats */}
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="font-semibold text-amber-400">Sağlıklı Yağlar</span>
              <span className="font-bold text-slate-200">{totalFat}g / 70g</span>
            </div>
            <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-400 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round((totalFat / 70) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Water Tracker */}
        <div className="glass-card p-6 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-400 fill-cyan-400" />
              <span>Günlük Su Takibi</span>
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">
              {waterGlasses} / 8 Bardak ({(waterGlasses * 0.25).toFixed(2)} L)
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Metabolizmayı canlı tutmak ve odaklanmayı artırmak için bardaklara tıklayarak içtiğin suyu kaydet!
          </p>

          <div className="grid grid-cols-4 gap-3 my-2">
            {Array.from({ length: 8 }).map((_, i) => {
              const isFilled = i < waterGlasses;
              return (
                <button
                  key={i}
                  onClick={() => handleWaterClick(i)}
                  className={`p-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1 ${
                    isFilled
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-glow-cyan transform scale-105'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-600 hover:text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <Droplets className={`w-5 h-5 ${isFilled ? 'fill-cyan-400 animate-bounce' : ''}`} />
                  <span className="text-[10px] font-bold">{i + 1}. Bardak</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 text-center">
            <span className="text-[11px] text-cyan-300 font-semibold bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
              {waterGlasses >= 8 ? '🎉 Harika! Günlük su hedefini tamamladın!' : `💧 Hedefe kalan: ${8 - waterGlasses} bardak`}
            </span>
          </div>
        </div>

      </div>

      {/* Visual Analytics & Interactive Growth Charts Section */}
      <div className="glass-card p-6 md:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">
              <BarChart2 className="w-4 h-4" />
              <span>Gelişim Analitiği & Grafikler</span>
            </div>
            <h2 className="text-xl font-extrabold text-white">Haftalık Beslenme & Kalori Eğrisi</h2>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-purple-400">
              <span className="w-3 h-3 rounded-full bg-purple-500 inline-block" />
              Kalori (kcal)
            </span>
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
              Protein (g)
            </span>
          </div>
        </div>

        {/* SVG Interactive Bar Chart */}
        <div className="h-64 w-full pt-6 relative flex items-end justify-between gap-2 border-b border-slate-800 pb-4">
          {weeklyTrends.map((t, idx) => {
            const barHeightPct = Math.round((t.kcal / maxKcalInChart) * 100);
            const proteinHeightPct = Math.round((t.protein / 180) * 100);

            return (
              <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative">
                
                {/* Tooltip on Hover */}
                <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 z-20 bg-slate-900 border border-purple-500/40 px-2.5 py-1.5 rounded-xl text-[10px] text-white shadow-xl pointer-events-none text-center whitespace-nowrap">
                  <p className="font-bold">{t.day}: {t.kcal} kcal</p>
                  <p className="text-emerald-400 font-semibold">{t.protein}g Protein</p>
                </div>

                {/* Bars Container */}
                <div className="w-full max-w-[40px] flex items-end justify-center gap-1 h-full">
                  {/* Calorie Bar */}
                  <div
                    className="w-full bg-gradient-to-t from-purple-600 to-pink-500 rounded-t-lg transition-all duration-700 group-hover:brightness-125"
                    style={{ height: `${barHeightPct}%` }}
                  />
                  {/* Protein Bar */}
                  <div
                    className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all duration-700 group-hover:brightness-125"
                    style={{ height: `${proteinHeightPct}%` }}
                  />
                </div>

                {/* X Axis Label */}
                <span className="text-xs font-bold text-slate-400 mt-3 group-hover:text-purple-300">
                  {t.day}
                </span>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-slate-400 text-center flex items-center justify-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>Haftalık ortalama kalori alımın <strong>2060 kcal</strong> ve günlük ortalama proteinin <strong>138g</strong> düzeyinde stabilize oldu!</span>
        </p>
      </div>

      {/* Registered Meals Timeline Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
            <Utensils className="w-5 h-5 text-purple-400" />
            <span>Öğün Geçmişim & Analizler</span>
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{userLogs.length} Öğün Kayıtlı</span>
        </div>

        {userLogs.length === 0 ? (
          <div className="glass-card p-12 text-center border border-slate-800 text-slate-400">
            <Utensils className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-bold text-white">Henüz bugün kaydedilmiş bir öğünün yok.</p>
            <p className="text-xs text-slate-400 mt-1">Yemek yediğinde ne yediğini yazarak yapay zeka analizini başlat!</p>
            <button
              onClick={() => setIsAddMealModalOpen(true)}
              className="mt-4 py-2.5 px-5 rounded-xl bg-purple-500 hover:bg-purple-400 text-black font-bold text-xs shadow-md transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>İlk Öğününü Ekle</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userLogs.map((log) => (
              <div key={log.id} className="glass-card p-5 border border-slate-800/90 space-y-3 relative hover:border-purple-500/50 transition-all">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-xl bg-purple-500/15 text-purple-300 font-bold text-xs border border-purple-500/20">
                    {log.mealType}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    %{Math.round(log.healthScore * 10)} Temiz Beslenme
                  </span>
                </div>

                <p className="text-xs text-slate-200 font-medium leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
                  {log.description}
                </p>

                {/* Macro breakdown pill row */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs bg-[#0E131F] p-2.5 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Kalori</span>
                    <strong className="text-white text-xs">{log.calories} kcal</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Protein</span>
                    <strong className="text-emerald-400 text-xs">{log.proteinGrams}g</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Karb</span>
                    <strong className="text-cyan-400 text-xs">{log.carbsGrams}g</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Yağ</span>
                    <strong className="text-amber-400 text-xs">{log.fatGrams}g</strong>
                  </div>
                </div>

                {log.aiAnalysis && (
                  <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 text-xs text-purple-200 leading-relaxed flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>{log.aiAnalysis}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Add Meal Modal */}
      {isAddMealModalOpen && (
        <AddMealModal
          isOpen={isAddMealModalOpen}
          onClose={() => setIsAddMealModalOpen(false)}
          onAddMeal={onAddMeal}
        />
      )}

    </div>
  );
};
