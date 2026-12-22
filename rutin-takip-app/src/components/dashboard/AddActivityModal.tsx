import React, { useState } from 'react';
import { X, BookOpen, Globe2, Dumbbell, Trophy, Sparkles, PlusCircle, Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ActivityCategory, User, Activity } from '../../types';

interface AddActivityModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onAddActivity: (activityData: Omit<Activity, 'id' | 'createdAt' | 'kudos' | 'comments'>) => void;
}

export const AddActivityModal: React.FC<AddActivityModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onAddActivity,
}) => {
  const [category, setCategory] = useState<ActivityCategory>('paragraf');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateStr, setDateStr] = useState('Bugün ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

  // Category specific states
  // 1. Paragraf
  const [examType, setExamType] = useState<'YKS' | 'KPSS' | 'TYT' | 'ALES'>('YKS');
  const [totalQuestions, setTotalQuestions] = useState(40);
  const [correct, setCorrect] = useState(35);
  const [incorrect, setIncorrect] = useState(4);

  // 2. Duolingo
  const [duolingoLang, setDuolingoLang] = useState('İspanyolca 🇪🇸');
  const [duolingoMinutes, setDuolingoMinutes] = useState(30);
  const [duolingoXp, setDuolingoXp] = useState(150);

  // 3. Fitness / Antrenman Form State
  const [exerciseName, setExerciseName] = useState('Bench Press');
  const [fitnessSets, setFitnessSets] = useState<number | ''>(4);
  const [fitnessReps, setFitnessReps] = useState<number | ''>(12);
  const [fitnessWeight, setFitnessWeight] = useState<number | ''>(80);
  const [fitnessDuration, setFitnessDuration] = useState<string>('15 Dk');
  const [validationError, setValidationError] = useState('');

  // 4. Halı Saha
  const [matchResult, setMatchResult] = useState<'Galibiyet' | 'Mağlubiyet' | 'Beraberlik'>('Galibiyet');
  const [matchScore, setMatchScore] = useState('7 - 4');
  const [goals, setGoals] = useState(2);
  const [assists, setAssists] = useState(1);
  const [rating, setRating] = useState(9.0);

  // 5. Custom
  const [customMetricName, setCustomMetricName] = useState('Okunan Sayfa');
  const [customMetricValue, setCustomMetricValue] = useState('50 Sayfa');

  if (!isOpen) return null;

  // Calculated Paragraf Net
  const calculatedNet = Math.max(0, Number((correct - incorrect / 4).toFixed(2)));

  const handleCategorySelect = (cat: ActivityCategory) => {
    setCategory(cat);
    setValidationError('');
    // Set smart defaults for titles based on category
    if (cat === 'paragraf') setTitle(`${examType} Paragraf Denemesi #${Math.floor(Math.random() * 20) + 1}`);
    else if (cat === 'duolingo') setTitle(`Duolingo ${duolingoLang} Günlük Çalışma`);
    else if (cat === 'fitness') setTitle(exerciseName || 'Antrenman Egzersizi');
    else if (cat === 'halisaha') setTitle(`Haftalık Halı Saha Maçı ⚽`);
    else setTitle('Günlük Özel Rutin');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    let detailsPayload: Activity['details'] = {};

    if (category === 'paragraf') {
      detailsPayload = {
        paragraf: {
          examType,
          totalQuestions: Number(totalQuestions),
          correct: Number(correct),
          incorrect: Number(incorrect),
          net: calculatedNet,
        },
      };
    } else if (category === 'duolingo') {
      detailsPayload = {
        duolingo: {
          language: duolingoLang,
          minutes: Number(duolingoMinutes),
          xp: Number(duolingoXp),
        },
      };
    } else if (category === 'fitness') {
      // VALIDATION RULES FOR FITNESS / SPOR
      // Rule 1: "Hareket İsmi" & "Set" are mandatory!
      if (!exerciseName.trim()) {
        setValidationError('⚠️ "Hareket İsmi (Başlık)" alanının doldurulması zorunludur!');
        return;
      }
      if (fitnessSets === '' || Number(fitnessSets) <= 0) {
        setValidationError('⚠️ "Set" sayısının doldurulması zorunludur!');
        return;
      }

      // Rule 2: At least 1 of "Tekrar", "Ağırlık", or "Süre" must be filled!
      const hasReps = fitnessReps !== '' && Number(fitnessReps) > 0;
      const hasWeight = fitnessWeight !== '' && Number(fitnessWeight) > 0;
      const hasDuration = fitnessDuration.trim() !== '';

      if (!hasReps && !hasWeight && !hasDuration) {
        setValidationError('⚠️ "Tekrar", "Ağırlık" veya "Süre" alanlarından EN AZ 1 tanesinin doldurulması zorunludur!');
        return;
      }

      const summaryParts = [];
      if (hasReps) summaryParts.push(`${fitnessReps} Tekrar`);
      if (hasWeight) summaryParts.push(`${fitnessWeight} kg Ağırlık`);
      if (hasDuration) summaryParts.push(`${fitnessDuration} Süre`);

      const repsOrSetsStr = `${fitnessSets} Set • ${summaryParts.join(' • ')}`;

      detailsPayload = {
        fitness: {
          workoutType: exerciseName.trim(),
          durationMinutes: parseInt(fitnessDuration) || 20,
          calories: Number(fitnessSets) * 30 + (Number(fitnessWeight) || 0),
          repsOrSets: repsOrSetsStr,
          reps: hasReps ? String(fitnessReps) : undefined,
        },
      };
    } else if (category === 'halisaha') {
      detailsPayload = {
        halisaha: {
          matchResult,
          score: matchScore,
          goals: Number(goals),
          assists: Number(assists),
          rating: Number(rating),
        },
      };
    } else {
      detailsPayload = {
        custom: {
          metricName: customMetricName,
          metricValue: customMetricValue,
        },
      };
    }

    const finalTitle = category === 'fitness' ? `🏋️‍♂️ ${exerciseName.trim()} (${fitnessSets} Set)` : (title || 'Yeni Aktivite');

    onAddActivity({
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      category,
      title: finalTitle,
      description,
      date: dateStr,
      details: detailsPayload,
    });

    // Trigger celebration confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10B981', '#8B5CF6', '#06B6D4', '#F59E0B'],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-[#0B0F17] border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-[#0D111A]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Yeni Aktivite Ekle</h2>
              <p className="text-xs text-slate-400">Gelişimini sisteme kaydet, arkadaşınla paylaş</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Category Selector Tabs */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
              Aktivite Kategorisi Seç
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              
              <button
                type="button"
                onClick={() => handleCategorySelect('paragraf')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                  category === 'paragraf'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-glow-emerald'
                    : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <BookOpen className="w-5 h-5" />
                <span className="text-xs font-bold">Paragraf</span>
              </button>

              <button
                type="button"
                onClick={() => handleCategorySelect('duolingo')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                  category === 'duolingo'
                    ? 'bg-violet-500/15 border-violet-500 text-violet-400 shadow-glow-violet'
                    : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Globe2 className="w-5 h-5" />
                <span className="text-xs font-bold">Duolingo</span>
              </button>

              <button
                type="button"
                onClick={() => handleCategorySelect('fitness')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                  category === 'fitness'
                    ? 'bg-cyan-500/15 border-cyan-500 text-cyan-400 shadow-glow-cyan'
                    : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Dumbbell className="w-5 h-5" />
                <span className="text-xs font-bold">Fitness</span>
              </button>

              <button
                type="button"
                onClick={() => handleCategorySelect('halisaha')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                  category === 'halisaha'
                    ? 'bg-amber-500/15 border-amber-500 text-amber-400 shadow-glow-amber'
                    : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Trophy className="w-5 h-5" />
                <span className="text-xs font-bold">Halı Saha</span>
              </button>

              <button
                type="button"
                onClick={() => handleCategorySelect('custom')}
                className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 col-span-2 sm:col-span-1 ${
                  category === 'custom'
                    ? 'bg-rose-500/15 border-rose-500 text-rose-400'
                    : 'bg-[#111723] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span className="text-xs font-bold">Diğer</span>
              </button>

            </div>
          </div>

          {/* Validation Error Banner */}
          {validationError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2 animate-bounce">
              <span className="text-sm">⚠️</span>
              <span>{validationError}</span>
            </div>
          )}

          {/* Dynamic Category Specific Form Fields */}
          <div className="bg-[#111723]/90 border border-slate-800/80 p-5 rounded-2xl space-y-4">
            
            {/* 1. PARAGRAF FIELDS */}
            {category === 'paragraf' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4" /> YKS / KPSS Paragraf Net Hesaplayıcı
                  </span>
                  <div className="flex gap-2">
                    {(['YKS', 'KPSS', 'TYT', 'ALES'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setExamType(t)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg ${
                          examType === t
                            ? 'bg-emerald-500 text-black'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Soru Sayısı</label>
                    <input
                      type="number"
                      min="1"
                      value={totalQuestions}
                      onChange={(e) => setTotalQuestions(Number(e.target.value))}
                      className="glass-input w-full text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Doğru (D)</label>
                    <input
                      type="number"
                      min="0"
                      max={totalQuestions}
                      value={correct}
                      onChange={(e) => setCorrect(Number(e.target.value))}
                      className="glass-input w-full text-center font-bold text-emerald-400 border-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Yanlış (Y)</label>
                    <input
                      type="number"
                      min="0"
                      max={totalQuestions}
                      value={incorrect}
                      onChange={(e) => setIncorrect(Number(e.target.value))}
                      className="glass-input w-full text-center font-bold text-rose-400 border-rose-500/30"
                    />
                  </div>
                </div>

                {/* Net Display Box */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-xs font-semibold text-slate-300">Hesaplanan Net:</span>
                  <span className="text-xl font-extrabold text-emerald-400">{calculatedNet} NET</span>
                </div>
              </div>
            )}

            {/* 2. DUOLINGO FIELDS */}
            {category === 'duolingo' && (
              <div className="space-y-4">
                <span className="text-xs font-bold text-violet-400 flex items-center gap-1.5">
                  <Globe2 className="w-4 h-4" /> Duolingo Dil Çalışması
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Çalışılan Dil</label>
                    <select
                      value={duolingoLang}
                      onChange={(e) => setDuolingoLang(e.target.value)}
                      className="glass-input w-full font-medium"
                    >
                      <option value="İspanyolca 🇪🇸" className="bg-slate-900">İspanyolca 🇪🇸</option>
                      <option value="İngilizce 🇬🇧" className="bg-slate-900">İngilizce 🇬🇧</option>
                      <option value="Almanca 🇩🇪" className="bg-slate-900">Almanca 🇩🇪</option>
                      <option value="Fransızca 🇫🇷" className="bg-slate-900">Fransızca 🇫🇷</option>
                      <option value="İtalyanca 🇮🇹" className="bg-slate-900">İtalyanca 🇮🇹</option>
                      <option value="Japonca 🇯🇵" className="bg-slate-900">Japonca 🇯🇵</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Süre (Dakika)</label>
                    <input
                      type="number"
                      min="5"
                      step="5"
                      value={duolingoMinutes}
                      onChange={(e) => setDuolingoMinutes(Number(e.target.value))}
                      className="glass-input w-full font-bold text-violet-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Kazanılan XP</label>
                    <input
                      type="number"
                      min="10"
                      step="10"
                      value={duolingoXp}
                      onChange={(e) => setDuolingoXp(Number(e.target.value))}
                      className="glass-input w-full font-bold text-amber-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 3. FITNESS / SPOR EGZERSİZ FIELDS */}
            {category === 'fitness' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4" /> Spor & Egzersiz Ekleme Modülü
                  </span>
                  <span className="text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
                    * Zorunlu Alanlar
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Hareket İsmi (Başlık) <span className="text-rose-400 font-bold">*</span>
                    </label>
                    <input
                      type="text"
                      value={exerciseName}
                      onChange={(e) => setExerciseName(e.target.value)}
                      placeholder="Ör: Bench Press, Squat, Push-up"
                      className="glass-input w-full font-semibold text-cyan-300"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Set Sayısı <span className="text-rose-400 font-bold">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={fitnessSets}
                      onChange={(e) => setFitnessSets(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="Ör: 4"
                      className="glass-input w-full font-bold text-cyan-400 text-center"
                    />
                  </div>
                </div>

                <div className="p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl space-y-2">
                  <span className="block text-[11px] font-semibold text-cyan-300">
                    💡 Aşağıdaki 3 alandan EN AZ 1 tanesini doldurmalısınız:
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Tekrar</label>
                      <input
                        type="number"
                        min="1"
                        value={fitnessReps}
                        onChange={(e) => setFitnessReps(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="Ör: 12"
                        className="glass-input w-full text-center font-bold text-emerald-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Ağırlık (kg)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={fitnessWeight}
                        onChange={(e) => setFitnessWeight(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="Ör: 80"
                        className="glass-input w-full text-center font-bold text-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-300 mb-1">Süre (Dk/Sn)</label>
                      <input
                        type="text"
                        value={fitnessDuration}
                        onChange={(e) => setFitnessDuration(e.target.value)}
                        placeholder="Ör: 15 Dk veya 45 Sn"
                        className="glass-input w-full text-center font-bold text-cyan-400"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. HALI SAHA FIELDS */}
            {category === 'halisaha' && (
              <div className="space-y-4">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" /> Haftalık Halı Saha Maçı Detayları
                </span>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Maç Sonucu</label>
                    <select
                      value={matchResult}
                      onChange={(e) => setMatchResult(e.target.value as any)}
                      className="glass-input w-full"
                    >
                      <option value="Galibiyet" className="bg-slate-900 text-emerald-400">Galibiyet ⚽</option>
                      <option value="Mağlubiyet" className="bg-slate-900 text-rose-400">Mağlubiyet ❌</option>
                      <option value="Beraberlik" className="bg-slate-900 text-amber-400">Beraberlik 🤝</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Skor</label>
                    <input
                      type="text"
                      value={matchScore}
                      onChange={(e) => setMatchScore(e.target.value)}
                      placeholder="8 - 5"
                      className="glass-input w-full font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Performans (1-10)</label>
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="10"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="glass-input w-full font-bold text-center text-amber-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Attığın Gol</label>
                    <input
                      type="number"
                      min="0"
                      value={goals}
                      onChange={(e) => setGoals(Number(e.target.value))}
                      className="glass-input w-full font-bold text-emerald-400 text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">Yaptığın Asist</label>
                    <input
                      type="number"
                      min="0"
                      value={assists}
                      onChange={(e) => setAssists(Number(e.target.value))}
                      className="glass-input w-full font-bold text-cyan-400 text-center"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. CUSTOM FIELDS */}
            {category === 'custom' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Ölçüt Başlığı</label>
                  <input
                    type="text"
                    value={customMetricName}
                    onChange={(e) => setCustomMetricName(e.target.value)}
                    placeholder="Su Tüketimi / Kitap Sayfa"
                    className="glass-input w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Miktar / Değer</label>
                  <input
                    type="text"
                    value={customMetricValue}
                    onChange={(e) => setCustomMetricValue(e.target.value)}
                    placeholder="3 Litre / 50 Sayfa"
                    className="glass-input w-full"
                  />
                </div>
              </div>
            )}

          </div>

          {/* Common General Fields: Title, Date & Description */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-300 mb-1">Aktivite Başlığı</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ör: 3 Dört Beş Paragraf Denemesi #14"
                  className="glass-input w-full font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Zaman / Tarih</label>
                <input
                  type="text"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  placeholder="Bugün 19:30"
                  className="glass-input w-full"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Açıklama / Notlar (İsteğe Bağlı)</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Nasıl geçti? Zorlandığın ya da harika hissettiren anlar..."
                className="glass-input w-full resize-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="glass-button-secondary text-xs"
            >
              İptal
            </button>

            <button
              type="submit"
              className="glass-button-primary text-sm font-bold shadow-glow-emerald px-6"
            >
              <Check className="w-4 h-4" />
              <span>Aktiviteyi Kaydet</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
