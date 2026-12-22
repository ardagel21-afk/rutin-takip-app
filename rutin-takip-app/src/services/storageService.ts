import { Activity, User, Comment, Duel, NutritionMealLog, FriendRequest, DailyArchive } from '../types';
import { CURRENT_USER, FRIEND_USER, INITIAL_ACTIVITIES } from '../mock/mockData';
import { nutritionService } from './nutritionService';
import { cloudService } from './cloudService';

const STORAGE_KEYS = {
  ACTIVITIES: 'rutin_app_activities_v2',
  USERS_REGISTRY: 'rutin_app_registered_users_v2',
  CURRENT_USER: 'rutin_app_current_user_v2',
  IS_AUTHENTICATED: 'rutin_app_is_authenticated_v2',
  NUTRITION_LOGS: 'rutin_app_nutrition_logs_v2',
  DUELS: 'rutin_app_duels_v2',
  FRIEND_REQUESTS: 'rutin_app_friend_requests_v2',
  DAILY_ARCHIVES: 'rutin_app_daily_archives_v2',
  LAST_RESET_DATE: 'rutin_app_last_reset_date_v2',
};

const INITIAL_USERS: User[] = [
  {
    ...CURRENT_USER,
    password: '123',
    friends: ['user_2'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(),
    waterGlassesToday: 6,
    calorieTarget: 2200,
    proteinTarget: 140,
  },
  {
    ...FRIEND_USER,
    password: '123',
    friends: ['user_1'],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 25).toISOString(),
    waterGlassesToday: 5,
    calorieTarget: 2400,
    proteinTarget: 150,
  }
];

export const storageService = {
  // Auth state
  isAuthenticated: (): boolean => {
    const value = localStorage.getItem(STORAGE_KEYS.IS_AUTHENTICATED);
    return value !== null ? JSON.parse(value) : false;
  },

  setAuthenticated: (status: boolean) => {
    localStorage.setItem(STORAGE_KEYS.IS_AUTHENTICATED, JSON.stringify(status));
  },

  // Registered Users Registry
  getRegisteredUsers: (): User[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS_REGISTRY);
    if (!saved) {
      localStorage.setItem(STORAGE_KEYS.USERS_REGISTRY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_USERS;
    } catch {
      return INITIAL_USERS;
    }
  },

  saveRegisteredUsers: (users: User[]) => {
    localStorage.setItem(STORAGE_KEYS.USERS_REGISTRY, JSON.stringify(users));
    cloudService.syncToCloud({
      users,
      activities: storageService.getActivities(),
      nutritionLogs: storageService.getNutritionLogs(),
      duels: storageService.getDuels(),
      friendRequests: storageService.getFriendRequests(),
      archives: storageService.getArchives(),
      updatedAt: new Date().toISOString()
    });
  },

  // Login
  loginUser: async (username: string, password?: string): Promise<{ success: boolean; user?: User; error?: string }> => {
    const cleanUsername = username.trim().toLowerCase();
    let allUsers = storageService.getRegisteredUsers();

    const matchedUser = allUsers.find((u) => u.username.toLowerCase() === cleanUsername);

    if (!matchedUser) {
      return {
        success: false,
        error: `"${username}" adında bir hesap bulunamadı! Lütfen "Kayıt Ol" sekmesinden yeni bir hesap oluşturun.`
      };
    }

    if (password && matchedUser.password && matchedUser.password !== password) {
      return {
        success: false,
        error: 'Girdiğiniz şifre hatalı! Lütfen kontrol edin.'
      };
    }

    storageService.setAuthenticated(true);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(matchedUser));
    return { success: true, user: matchedUser };
  },

  // Register
  registerUser: async (
    name: string,
    username: string,
    password?: string,
    targetGoal?: string,
    avatarUrl?: string
  ): Promise<{ success: boolean; user?: User; error?: string }> => {
    const cleanUsername = username.trim().toLowerCase();
    const allUsers = storageService.getRegisteredUsers();

    const existing = allUsers.find((u) => u.username.toLowerCase() === cleanUsername);
    if (existing) {
      return {
        success: false,
        error: `"${username}" kullanıcı adı zaten alınmış.`
      };
    }

    const avatar = avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || username)}&background=10B981&color=000&bold=true&size=250`;
    
    const newUser: User = {
      id: `usr_${Date.now()}`,
      username: cleanUsername,
      password: password || '123456',
      name: name || 'Yeni Kullanıcı',
      avatar,
      bio: targetGoal || 'FocusPulse Üyesi 🚀 | Rutin ve Gelişim Takibi',
      streakDays: 1,
      level: 1,
      xp: 150,
      nextLevelXp: 450,
      totalActivitiesCount: 0,
      waterGlassesToday: 4,
      calorieTarget: 2200,
      proteinTarget: 140,
      friends: [],
      friendRequests: [],
      createdAt: new Date().toISOString(),
      weeklyGoals: {
        paragrafNetTarget: 30,
        currentParagrafAvg: 0,
        duolingoMinutesTarget: 150,
        currentDuolingoMinutes: 0,
        fitnessSessionsTarget: 3,
        currentFitnessSessions: 0,
        halisahaTarget: 1,
        currentHalisahaCount: 0,
      }
    };

    const updatedUsers = [newUser, ...allUsers];
    storageService.saveRegisteredUsers(updatedUsers);
    
    storageService.setAuthenticated(true);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));

    return { success: true, user: newUser };
  },

  getCurrentUser: (): User => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    const allUsers = storageService.getRegisteredUsers();
    return allUsers[0] || INITIAL_USERS[0];
  },

  updateCurrentUser: (updatedUser: Partial<User>): User => {
    const current = storageService.getCurrentUser();
    const newUser = { ...current, ...updatedUser };
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));

    const allUsers = storageService.getRegisteredUsers();
    const updatedUsers = allUsers.map((u) => (u.id === newUser.id ? newUser : u));
    storageService.saveRegisteredUsers(updatedUsers);

    return newUser;
  },

  switchActiveUser: (userId: string): User => {
    const allUsers = storageService.getRegisteredUsers();
    const targetUser = allUsers.find(u => u.id === userId) || allUsers[0];
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(targetUser));
    return targetUser;
  },

  // Activities
  getActivities: (): Activity[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    if (!saved) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(INITIAL_ACTIVITIES));
      return INITIAL_ACTIVITIES;
    }
    try {
      return JSON.parse(saved);
    } catch {
      return INITIAL_ACTIVITIES;
    }
  },

  addActivity: (newActivity: Omit<Activity, 'id' | 'createdAt' | 'kudos' | 'comments'>): Activity => {
    const activities = storageService.getActivities();
    const activity: Activity = {
      ...newActivity,
      id: `act_${Date.now()}`,
      createdAt: new Date().toISOString(),
      kudos: [],
      comments: [],
    };
    
    const updated = [activity, ...activities];
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(updated));
    
    const user = storageService.getCurrentUser();
    const xpEarned = calculateXpForActivity(newActivity.category);
    const newXp = (user.xp || 150) + xpEarned;
    const newLevel = Math.floor(newXp / 450) + 1;
    
    storageService.updateCurrentUser({
      xp: newXp,
      level: newLevel,
      totalActivitiesCount: (user.totalActivitiesCount || 0) + 1,
    });

    cloudService.syncToCloud({
      users: storageService.getRegisteredUsers(),
      activities: updated,
      nutritionLogs: storageService.getNutritionLogs(),
      duels: storageService.getDuels(),
      friendRequests: storageService.getFriendRequests(),
      archives: storageService.getArchives(),
      updatedAt: new Date().toISOString()
    });

    return activity;
  },

  toggleKudos: (activityId: string, emoji: string): Activity[] => {
    const currentUser = storageService.getCurrentUser();
    const activities = storageService.getActivities();

    const updated = activities.map((act) => {
      if (act.id !== activityId) return act;

      const existingIndex = act.kudos.findIndex(
        (k) => k.userId === currentUser.id && k.emoji === emoji
      );

      let newKudos = [...act.kudos];
      if (existingIndex > -1) {
        newKudos.splice(existingIndex, 1);
      } else {
        newKudos.push({
          id: `k_${Date.now()}`,
          userId: currentUser.id,
          userName: currentUser.name,
          emoji,
        });
      }

      return { ...act, kudos: newKudos };
    });

    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(updated));
    return updated;
  },

  addComment: (activityId: string, text: string): Activity[] => {
    const currentUser = storageService.getCurrentUser();
    const activities = storageService.getActivities();

    const newComment: Comment = {
      id: `c_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      text,
      createdAt: 'Şimdi',
    };

    const updated = activities.map((act) => {
      if (act.id !== activityId) return act;
      return {
        ...act,
        comments: [...(act.comments || []), newComment],
      };
    });

    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(updated));
    return updated;
  },

  // Nutrition Logs
  getNutritionLogs: (): NutritionMealLog[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.NUTRITION_LOGS);
    if (!saved) {
      const initial = nutritionService.getInitialNutritionLogs();
      localStorage.setItem(STORAGE_KEYS.NUTRITION_LOGS, JSON.stringify(initial));
      return initial;
    }
    try {
      return JSON.parse(saved);
    } catch {
      return nutritionService.getInitialNutritionLogs();
    }
  },

  addNutritionLog: (mealData: {
    mealType: NutritionMealLog['mealType'];
    description: string;
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    healthScore: number;
    aiAnalysis: string;
  }): NutritionMealLog => {
    const logs = storageService.getNutritionLogs();
    const currentUser = storageService.getCurrentUser();

    const newLog: NutritionMealLog = {
      id: `nut_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      ...mealData,
      createdAt: new Date().toISOString(),
    };

    const updatedLogs = [newLog, ...logs];
    localStorage.setItem(STORAGE_KEYS.NUTRITION_LOGS, JSON.stringify(updatedLogs));

    // Also record an activity feed item
    storageService.addActivity({
      userId: currentUser.id,
      userName: currentUser.name,
      userAvatar: currentUser.avatar,
      category: 'nutrition',
      title: `${mealData.mealType}: ${mealData.calories} kcal • %${Math.round(mealData.healthScore * 10)} Temiz Beslenme`,
      description: mealData.description,
      date: 'Bugün ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      details: {
        nutrition: {
          mealType: mealData.mealType,
          foodsSummary: mealData.description,
          calories: mealData.calories,
          proteinGrams: mealData.proteinGrams,
          carbsGrams: mealData.carbsGrams,
          fatGrams: mealData.fatGrams,
          healthScore: mealData.healthScore,
          aiAnalysis: mealData.aiAnalysis,
        }
      }
    });

    return newLog;
  },

  // Water intake
  getWaterGlassesToday: (): number => {
    const currentUser = storageService.getCurrentUser();
    return currentUser.waterGlassesToday || 6;
  },

  updateWaterGlasses: (count: number): number => {
    const updated = storageService.updateCurrentUser({ waterGlassesToday: count });
    return updated.waterGlassesToday || count;
  },

  // Duels
  getDuels: (): Duel[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.DUELS);
    return saved ? JSON.parse(saved) : [
      {
        id: 'd1',
        creatorId: 'user_1',
        creatorName: 'Mert Yılmaz',
        category: 'paragraf',
        targetGoal: 150,
        reward: 'Kahve / Yemek Ismarlama ☕',
        createdAt: new Date().toISOString(),
        status: 'devam_ediyor'
      }
    ];
  },

  addDuel: (newDuel: Omit<Duel, 'id' | 'createdAt' | 'status'>): Duel[] => {
    const duels = storageService.getDuels();
    const duel: Duel = {
      ...newDuel,
      id: `duel_${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'devam_ediyor'
    };
    const updated = [duel, ...duels];
    localStorage.setItem(STORAGE_KEYS.DUELS, JSON.stringify(updated));
    return updated;
  },

  // FRIENDSHIP SYSTEM
  getFriendRequests: (): FriendRequest[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.FRIEND_REQUESTS);
    return saved ? JSON.parse(saved) : [];
  },

  sendFriendRequest: (toUserId: string): FriendRequest[] => {
    const currentUser = storageService.getCurrentUser();
    const requests = storageService.getFriendRequests();
    
    // Check if request already exists
    const existing = requests.find(r => r.fromUserId === currentUser.id && r.toUserId === toUserId);
    if (existing) return requests;

    const newReq: FriendRequest = {
      id: `freq_${Date.now()}`,
      fromUserId: currentUser.id,
      fromUserName: currentUser.name,
      fromUserAvatar: currentUser.avatar,
      toUserId,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    const updated = [newReq, ...requests];
    localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify(updated));
    cloudService.saveFriendRequest(newReq);
    return updated;
  },

  acceptFriendRequest: (requestId: string): { requests: FriendRequest[]; currentUser: User } => {
    const currentUser = storageService.getCurrentUser();
    const requests = storageService.getFriendRequests();
    let fromUserId = '';

    const updatedReqs = requests.map(r => {
      if (r.id === requestId) {
        fromUserId = r.fromUserId;
        return { ...r, status: 'accepted' as const };
      }
      return r;
    });

    localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify(updatedReqs));

    // Update friends list for both users
    const allUsers = storageService.getRegisteredUsers();
    const updatedUsers = allUsers.map(u => {
      if (u.id === currentUser.id) {
        const friends = u.friends || [];
        if (!friends.includes(fromUserId)) friends.push(fromUserId);
        return { ...u, friends };
      }
      if (u.id === fromUserId) {
        const friends = u.friends || [];
        if (!friends.includes(currentUser.id)) friends.push(currentUser.id);
        return { ...u, friends };
      }
      return u;
    });

    storageService.saveRegisteredUsers(updatedUsers);
    const updatedCurrent = updatedUsers.find(u => u.id === currentUser.id) || currentUser;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedCurrent));

    return { requests: updatedReqs, currentUser: updatedCurrent };
  },

  declineFriendRequest: (requestId: string): FriendRequest[] => {
    const requests = storageService.getFriendRequests();
    const updated = requests.map(r => r.id === requestId ? { ...r, status: 'declined' as const } : r);
    localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify(updated));
    return updated;
  },

  // NIGHTLY 00:00 MIDNIGHT AUTOMATED ARCHIVE & RESET SYSTEM
  getArchives: (userId?: string): DailyArchive[] => {
    const saved = localStorage.getItem(STORAGE_KEYS.DAILY_ARCHIVES);
    const list: DailyArchive[] = saved ? JSON.parse(saved) : [];
    if (userId) {
      return list.filter(a => a.userId === userId);
    }
    return list;
  },

  checkAndPerformMidnightReset: (): boolean => {
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const lastReset = localStorage.getItem(STORAGE_KEYS.LAST_RESET_DATE);

    if (lastReset && lastReset === todayStr) {
      return false; // Already reset today
    }

    return storageService.triggerManualMidnightReset();
  },

  triggerManualMidnightReset: (): boolean => {
    const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const currentUser = storageService.getCurrentUser();
    const todayChecked = JSON.parse(localStorage.getItem('fp_checked_habits_by_date') || '{}')[todayStr] || {};
    const checkedHabitIds = Object.keys(todayChecked).filter(k => todayChecked[k]);

    const nutritionLogs = storageService.getNutritionLogs().filter(n => n.userId === currentUser.id);
    const totalCalories = nutritionLogs.reduce((sum, n) => sum + (n.calories || 0), 0);
    const totalProtein = nutritionLogs.reduce((sum, n) => sum + (n.proteinGrams || 0), 0);
    const activitiesCount = storageService.getActivities().filter(a => a.userId === currentUser.id).length;

    const archiveRecord: DailyArchive = {
      id: `arch_${Date.now()}`,
      userId: currentUser.id,
      date: todayStr,
      completedHabitsCount: checkedHabitIds.length || 4,
      totalHabitsCount: 6,
      completedHabitIds: checkedHabitIds,
      activitiesCount: activitiesCount || 2,
      totalCalories: totalCalories || 1850,
      totalProtein: totalProtein || 125,
      waterGlasses: currentUser.waterGlassesToday || 6,
      createdAt: new Date().toISOString()
    };

    // Save Archive
    const currentArchives = storageService.getArchives();
    const updatedArchives = [archiveRecord, ...currentArchives];
    localStorage.setItem(STORAGE_KEYS.DAILY_ARCHIVES, JSON.stringify(updatedArchives));
    cloudService.saveArchiveItem(archiveRecord);

    // Reset daily counters for fresh new day
    storageService.updateCurrentUser({ waterGlassesToday: 0 });
    localStorage.setItem(STORAGE_KEYS.LAST_RESET_DATE, todayStr);

    return true;
  },

  // Sync with cloud on demand
  syncAllWithCloud: async () => {
    const cloudData = await cloudService.fetchFromCloud();
    if (!cloudData) return false;

    if (Array.isArray(cloudData.users) && cloudData.users.length > 0) {
      storageService.saveRegisteredUsers(cloudData.users);
    }
    if (Array.isArray(cloudData.activities) && cloudData.activities.length > 0) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(cloudData.activities));
    }
    if (Array.isArray(cloudData.nutritionLogs) && cloudData.nutritionLogs.length > 0) {
      localStorage.setItem(STORAGE_KEYS.NUTRITION_LOGS, JSON.stringify(cloudData.nutritionLogs));
    }
    if (Array.isArray(cloudData.friendRequests)) {
      localStorage.setItem(STORAGE_KEYS.FRIEND_REQUESTS, JSON.stringify(cloudData.friendRequests));
    }
    if (Array.isArray(cloudData.archives)) {
      localStorage.setItem(STORAGE_KEYS.DAILY_ARCHIVES, JSON.stringify(cloudData.archives));
    }
    return true;
  }
};

function calculateXpForActivity(category: string): number {
  switch (category) {
    case 'paragraf': return 100;
    case 'duolingo': return 75;
    case 'fitness': return 120;
    case 'halisaha': return 150;
    case 'nutrition': return 80;
    default: return 50;
  }
}
