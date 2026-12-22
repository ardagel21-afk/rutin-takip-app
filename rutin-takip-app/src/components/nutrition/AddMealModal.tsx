import React, { useState, useEffect } from 'react';
import { X, Utensils, Sparkles, Check } from 'lucide-react';
import { NutritionMealLog } from '../../types';
import { nutritionService } from '../../services/nutritionService';

interface AddMealModalProps {
  isOpen: boolean;
  onClose: () => void;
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

export const AddMealModal: React.FC<AddMealModalProps> = ({ isOpen, onClose, onAddMeal }) => {
  const [mealType, setMealType] = useState<NutritionMealLog['mealType']>('Öğle Yemeği');
  const [description, setDescription] = useState('');
  
  // Real-time calculated preview
  const [preview, setPreview] = useState({
    calories: 0,
    proteinGrams: 0,
    carbsGrams: 0,
    fatGrams: 0,
    healthScore: 8.5,
    aiAnalysis: '',
  });

  useEffect(() => {
    if (description.trim().length > 3) {
      const result = nutritionService.analyzeMealText(description, mealType);
      setPreview(result);
    } else {
      setPreview({
        calories: 0,
        proteinGrams: 0,
        carbsGrams: 0,
        fatGrams: 0,
        healthScore: 8.5,
        aiAnalysis: '',
      });
    }
  }, [description, mealType]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    const analysis = nutritionService.analyzeMealText(description, mealType);
    onAddMeal({
      mealType,
      description,
      ...analysis,
    });

    setDescription('');
    onClose();
  };

  const setPresetMeal = (presetText: string) => {
    setDescription(presetText);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-[#0B0F17] border border-purple-500/30 rounded-3xl shadow-2xl overflow-hidden p-6 sm:p-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-rose-500 p-0.5 shadow-glow-purple flex items-center justify-center">
            <div className="w-full h-full bg-[#0B0F17] rounded-[14px] flex items-center justify-center">
              <Utensils className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white">Yediğini Yaz & Yapay Zeka Analiz Etsin</h2>
            <p className="text-xs text-slate-400">Kalori ve makrolar otomatik hesaplanır</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Meal Type Selection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Öğün Tipi</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Kahvaltı', 'Öğle Yemeği', 'Akşam Yemeği', 'Ara Öğün / Atıştırmalık'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all ${
                    mealType === type
                      ? 'bg-purple-500 text-black shadow-md'
                      : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700/50'
                  }`}
                >
                  {type.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Natural Text Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Ne Yedin? (Doğal Metin İle Yaz)
            </label>
            <textarea
              required
              rows={3}
              placeholder="Örn: 3 yumurta, 80g lor peyniri, 2 dilim tam buğday ekmeği ve 1 bardak süt..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="glass-input w-full text-xs leading-relaxed"
            />
          </div>

          {/* Presets */}
          <div>
            <p className="text-[11px] text-slate-400 font-semibold mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Hızlı Örnek Öğünler:</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPresetMeal('3 yumurta, 100g yulaf, 1 muz, 200ml süt')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700"
              >
                🍳 Fit Kahvaltı
              </button>
              <button
                type="button"
                onClick={() => setPresetMeal('200g tavuk göğsü, 150g pirinç pilavı, salata')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700"
              >
                🍗 Tavuk & Pilav
              </button>
              <button
                type="button"
                onClick={() => setPresetMeal('1 ölçek whey protein, 1 muz, 30g badem')}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 border border-slate-700"
              >
                🥤 Spor Sonrası Shake
              </button>
            </div>
          </div>

          {/* Real-time AI Analysis Card */}
          {description.trim().length > 3 && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/30 space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between text-xs">
                <span className="font-extrabold text-purple-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Yapay Zeka Analiz Tahmini:
                </span>
                <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">
                  %{Math.round(preview.healthScore * 10)} Temiz
                </span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Kalori</p>
                  <p className="text-xs font-extrabold text-white">{preview.calories} kcal</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Protein</p>
                  <p className="text-xs font-extrabold text-emerald-400">{preview.proteinGrams}g</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Karb</p>
                  <p className="text-xs font-extrabold text-cyan-400">{preview.carbsGrams}g</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Yağ</p>
                  <p className="text-xs font-extrabold text-amber-400">{preview.fatGrams}g</p>
                </div>
              </div>

              {preview.aiAnalysis && (
                <p className="text-xs text-purple-200/90 leading-relaxed font-medium bg-purple-500/10 p-2.5 rounded-xl border border-purple-500/20">
                  {preview.aiAnalysis}
                </p>
              )}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-black font-extrabold text-sm shadow-glow-purple transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5 stroke-[2.5]" />
            <span>Öğünü Kaydet ve Arkadaş Akışına Gönder</span>
          </button>

        </form>

      </div>
    </div>
  );
};
