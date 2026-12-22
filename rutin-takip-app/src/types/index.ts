export type ActivityCategory = 'paragraf' | 'duolingo' | 'fitness' | 'halisaha' | 'nutrition' | 'custom';

export interface ParagrafDetails {
  examType?: 'YKS' | 'KPSS' | 'TYT' | 'ALES';
  totalQuestions?: number;
  correct?: number;
  incorrect?: number;
  net?: number;
}

export interface DuolingoDetails {
  language?: string;
  minutes?: number;
  xp?: number;
  completedLessons?: number;
}

export interface FitnessDetails {
  workoutType?: string;
  durationMinutes?: number;
  calories?: number;
  repsOrSets?: string;
  minutes?: number;
  reps?: string;
}

export interface HalisahaDetails {
  matchResult?: 'Galibiyet' | 'Mağlubiyet' | 'Beraberlik';
  result?: string;
  score?: string;
  goals?: number;
  assists?: number;
  rating?: number;
  position?: string;
}

export interface NutritionDetails {
  mealType?: 'Kahvaltı' | 'Öğle Yemeği' | 'Akşam Yemeği' | 'Ara Öğün / Atıştırmalık';
  foodsSummary?: string;
  calories?: number;
  proteinGrams?: number;
  carbsGrams?: number;
  fatGrams?: number;
  healthScore?: number;
  aiAnalysis?: string;
  waterGlasses?: number;
}

export interface CustomDetails {
  metricName?: string;
  metricValue?: string;
}

export interface ActivityDetails {
  paragraf?: ParagrafDetails;
  duolingo?: DuolingoDetails;
  fitness?: FitnessDetails;
  halisaha?: HalisahaDetails;
  nutrition?: NutritionDetails;
  custom?: CustomDetails;
  examType?: string;
  totalQuestions?: number;
  correct?: number;
  incorrect?: number;
  net?: number;
  language?: string;
  minutes?: number;
  xp?: number;
  workoutType?: string;
  calories?: number;
  reps?: string;
  result?: string;
  score?: string;
  goals?: number;
  assists?: number;
  rating?: number;
}

export interface Kudos {
  id?: string;
  userId: string;
  userName?: string;
  emoji: string;
}

export interface Comment {
  id: string;
  userId?: string;
  userName: string;
  userAvatar: string;
  text: string;
  date?: string;
  createdAt?: string;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  category: ActivityCategory;
  title: string;
  description?: string;
  date: string;
  createdAt: string;
  details: ActivityDetails;
  kudos: Kudos[];
  comments: Comment[];
}

export interface NutritionMealLog {
  id: string;
  userId: string;
  userName: string;
  mealType: 'Kahvaltı' | 'Öğle Yemeği' | 'Akşam Yemeği' | 'Ara Öğün / Atıştırmalık';
  description: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  healthScore: number;
  aiAnalysis: string;
  createdAt: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface DailyArchive {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  completedHabitsCount: number;
  totalHabitsCount: number;
  completedHabitIds: string[];
  activitiesCount: number;
  totalCalories: number;
  totalProtein: number;
  waterGlasses: number;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  avatar: string;
  bio: string;
  streakDays: number;
  level: number;
  xp: number;
  nextLevelXp: number;
  totalActivitiesCount: number;
  createdAt?: string;
  waterGlassesToday?: number;
  calorieTarget?: number;
  proteinTarget?: number;
  friends?: string[]; // Array of friend user IDs
  friendRequests?: FriendRequest[]; // Incoming/outgoing requests
  weeklyGoals?: {
    paragrafNetTarget: number;
    currentParagrafAvg: number;
    duolingoMinutesTarget: number;
    currentDuolingoMinutes: number;
    fitnessSessionsTarget: number;
    currentFitnessSessions: number;
    halisahaTarget: number;
    currentHalisahaCount: number;
  };
}

export type TabType = 'dashboard' | 'feed' | 'duels' | 'stats' | 'users' | 'nutrition' | 'archive';

export interface Duel {
  id: string;
  creatorId: string;
  creatorName: string;
  category: string;
  targetGoal: number;
  reward: string;
  createdAt: string;
  status: 'devam_ediyor' | 'tamamlandi';
}
