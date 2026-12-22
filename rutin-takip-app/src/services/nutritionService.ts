import { NutritionMealLog } from '../types';

// Pre-configured Turkish food dictionary for intelligent macro analysis
const FOOD_DICTIONARY: Record<string, { kcal: number; p: number; c: number; f: number }> = {
  // Protein sources
  'yumurta': { kcal: 75, p: 6.5, c: 0.6, f: 5 },
  'tavuk': { kcal: 165, p: 31, c: 0, f: 3.6 },
  'tavuk göğsü': { kcal: 165, p: 31, c: 0, f: 3.6 },
  'et': { kcal: 250, p: 26, c: 0, f: 15 },
  'köfte': { kcal: 220, p: 20, c: 5, f: 14 },
  'balık': { kcal: 200, p: 22, c: 0, f: 12 },
  'ton': { kcal: 130, p: 28, c: 0, f: 1 },
  'lor': { kcal: 90, p: 17, c: 3, f: 1 },
  'peynir': { kcal: 110, p: 7, c: 1, f: 9 },
  'süt': { kcal: 120, p: 6, c: 9, f: 6 },
  'yoğurt': { kcal: 100, p: 8, c: 8, f: 4 },
  'süzme yoğurt': { kcal: 120, p: 12, c: 6, f: 5 },
  'whey': { kcal: 120, p: 24, c: 2, f: 1.5 },
  'protein': { kcal: 130, p: 25, c: 3, f: 2 },

  // Carbs & Grains
  'yulaf': { kcal: 150, p: 5, c: 27, f: 3 },
  'pilav': { kcal: 200, p: 4, c: 45, f: 1 },
  'pirinç': { kcal: 200, p: 4, c: 45, f: 1 },
  'makarna': { kcal: 220, p: 7, c: 43, f: 1.5 },
  'ekmek': { kcal: 80, p: 3, c: 15, f: 1 },
  'patates': { kcal: 130, p: 3, c: 30, f: 0.2 },
  'muz': { kcal: 105, p: 1.3, c: 27, f: 0.3 },
  'elma': { kcal: 80, p: 0.4, c: 21, f: 0.2 },
  'kuruyemiş': { kcal: 170, p: 6, c: 6, f: 15 },
  'fındık': { kcal: 180, p: 4, c: 5, f: 17 },
  'badem': { kcal: 160, p: 6, c: 6, f: 14 },
  'ceviz': { kcal: 190, p: 4, c: 4, f: 18 },
  'fıstık ezmesi': { kcal: 190, p: 8, c: 7, f: 16 },

  // Vegetables & Salads
  'salata': { kcal: 45, p: 2, c: 8, f: 1 },
  'domates': { kcal: 22, p: 1, c: 5, f: 0.2 },
  'salatalık': { kcal: 15, p: 0.7, c: 3.5, f: 0.1 },
  'zeytinyağı': { kcal: 120, p: 0, c: 0, f: 14 },
  'avokado': { kcal: 160, p: 2, c: 9, f: 15 }
};

export const nutritionService = {
  // Analyze text entry and generate calorie, macro, rating & AI comment
  analyzeMealText: (text: string, mealType: NutritionMealLog['mealType'] = 'Öğle Yemeği'): {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    healthScore: number;
    aiAnalysis: string;
  } => {
    const lower = text.toLowerCase();

    let totalKcal = 0;
    let totalP = 0;
    let totalC = 0;
    let totalF = 0;
    let matchedItems = 0;

    // Check matched words in Turkish food dictionary
    Object.entries(FOOD_DICTIONARY).forEach(([food, macros]) => {
      if (lower.includes(food)) {
        matchedItems++;
        // Check quantity multiplier (e.g. 2, 3, 100g, 200g)
        let multiplier = 1;
        const regex = new RegExp(`(\\d+)\\s*(?:g|gram|adet|dilim|bardak|porsiyon|kaşık)?\\s*${food}`, 'i');
        const match = lower.match(regex);
        if (match && match[1]) {
          const num = parseInt(match[1], 10);
          if (num > 1) {
            multiplier = num > 50 ? num / 100 : Math.min(num, 5);
          }
        }

        totalKcal += Math.round(macros.kcal * multiplier);
        totalP += Math.round(macros.p * multiplier);
        totalC += Math.round(macros.c * multiplier);
        totalF += Math.round(macros.f * multiplier);
      }
    });

    // Fallback estimation if custom unlisted food item
    if (matchedItems === 0) {
      const wordCount = lower.split(/\s+/).length;
      totalKcal = Math.max(250, wordCount * 65);
      totalP = Math.round(totalKcal * 0.22 / 4);
      totalC = Math.round(totalKcal * 0.50 / 4);
      totalF = Math.round(totalKcal * 0.28 / 9);
    }

    // Ensure non-zero logical minimums
    totalKcal = Math.max(120, totalKcal);
    totalP = Math.max(5, totalP);
    totalC = Math.max(10, totalC);
    totalF = Math.max(3, totalF);

    // Calculate health score (0 to 10)
    let healthScore = 7.5;
    if (totalP >= 25) healthScore += 1.5;
    if (lower.includes('şeker') || lower.includes('kola') || lower.includes('cips') || lower.includes('tatlı')) {
      healthScore -= 2.0;
    }
    if (lower.includes('salata') || lower.includes('sebze') || lower.includes('yulaf') || lower.includes('su')) {
      healthScore += 1.0;
    }
    healthScore = Math.min(10, Math.max(4, Math.round(healthScore * 10) / 10));

    // Generate AI Coach Feedback
    let aiAnalysis = '';
    if (totalP >= 30) {
      aiAnalysis = `💪 **Yüksek Protein Sentezi**: Bu öğünde yaklaşık ${totalP}g protein aldın! Kas onarımı ve tokluk için mükemmel.`;
    } else if (healthScore >= 8.5) {
      aiAnalysis = `✨ **Dengeli & Temiz Beslenme**: Kompleks karbonhidrat ve kaliteli besin değerleri barındıran harika bir ${mealType.toLowerCase()}.`;
    } else if (totalC > 60) {
      aiAnalysis = `⚡ **Yüksek Enerji Deposu**: ${totalC}g karbonhidrat aldın. Antrenman veya yoğun ders çalışma öncesi harika yakıt!`;
    } else {
      aiAnalysis = `🥗 **Dengeli Öğün**: Günlük makro hedeflerine katkı sağlayan besleyici bir ${mealType.toLowerCase()}. Su tüketimini aksatmama özen göster!`;
    }

    return {
      calories: totalKcal,
      proteinGrams: totalP,
      carbsGrams: totalC,
      fatGrams: totalF,
      healthScore,
      aiAnalysis,
    };
  },

  // Default initial nutrition logs
  getInitialNutritionLogs: (): NutritionMealLog[] => [
    {
      id: 'nut_1',
      userId: 'user_1',
      userName: 'Mert Yılmaz',
      mealType: 'Kahvaltı',
      description: '3 haşlanmış yumurta, 80g lor peyniri, 2 dilim tam buğday ekmeği, domates ve 1 bardak taze portakal suyu',
      calories: 520,
      proteinGrams: 38,
      carbsGrams: 42,
      fatGrams: 18,
      healthScore: 9.2,
      aiAnalysis: '💪 Yüksek Protein Sentezi: Güne 38g protein ile başlamak metabolizmayı hızlandırır ve YKS odağını artırır!',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: 'nut_2',
      userId: 'user_1',
      userName: 'Mert Yılmaz',
      mealType: 'Öğle Yemeği',
      description: '200g ızgara tavuk göğsü, 150g basmati pirinç pilavı, bol zeytinyağlı mevsim salatası',
      calories: 640,
      proteinGrams: 52,
      carbsGrams: 65,
      fatGrams: 14,
      healthScore: 9.5,
      aiAnalysis: '✨ Şampiyon Öğünü: 52g temiz tavuk proteini ve kaliteli glisemik indeksli pilav. Antrenman öncesi maksimum performans!',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: 'nut_3',
      userId: 'user_2',
      userName: 'Kaan Demir',
      mealType: 'Kahvaltı',
      description: '100g yulaf ezmesi, 1 ölçek whey protein, 1 muz, 1 kaşık fıstık ezmesi',
      calories: 580,
      proteinGrams: 35,
      carbsGrams: 68,
      fatGrams: 16,
      healthScore: 9.0,
      aiAnalysis: '⚡ Anabolik Yulaf Kasesi: 35g protein ve uzun süreli enerji veren lifli yulaf ikilisi!',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    }
  ]
};
