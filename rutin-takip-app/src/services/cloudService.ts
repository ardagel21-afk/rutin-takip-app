import { User, Activity, NutritionMealLog, Duel, FriendRequest, DailyArchive } from '../types';

const FIREBASE_DB_BASE = import.meta.env.VITE_FIREBASE_DB_URL || '';

export interface CloudDatabaseSchema {
  users: User[];
  activities: Activity[];
  nutritionLogs: NutritionMealLog[];
  duels: Duel[];
  friendRequests: FriendRequest[];
  archives: DailyArchive[];
  updatedAt: string;
}

export const cloudService = {
  // Sync to Firebase Realtime DB
  syncToCloud: async (dbData: Partial<CloudDatabaseSchema>): Promise<boolean> => {
    try {
      localStorage.setItem('rutin_app_cloud_backup', JSON.stringify(dbData));
      if (!FIREBASE_DB_BASE) {
        return true;
      }
      
      const promises: Promise<any>[] = [];

      if (dbData.users && Array.isArray(dbData.users)) {
        dbData.users.forEach(user => {
          promises.push(
            fetch(`${FIREBASE_DB_BASE}/users/${user.id}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(user)
            })
          );
        });
      }

      if (dbData.activities && Array.isArray(dbData.activities)) {
        dbData.activities.forEach(act => {
          promises.push(
            fetch(`${FIREBASE_DB_BASE}/activities/${act.id}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(act)
            })
          );
        });
      }

      if (dbData.nutritionLogs && Array.isArray(dbData.nutritionLogs)) {
        dbData.nutritionLogs.forEach(nut => {
          promises.push(
            fetch(`${FIREBASE_DB_BASE}/nutrition/${nut.id}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(nut)
            })
          );
        });
      }

      if (dbData.duels && Array.isArray(dbData.duels)) {
        dbData.duels.forEach(duel => {
          promises.push(
            fetch(`${FIREBASE_DB_BASE}/duels/${duel.id}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(duel)
            })
          );
        });
      }

      await Promise.allSettled(promises);
      return true;
    } catch (err) {
      console.warn('Cloud sync error:', err);
      return false;
    }
  },

  // Fetch full cloud state from Firebase Realtime DB
  fetchFromCloud: async (): Promise<CloudDatabaseSchema | null> => {
    if (FIREBASE_DB_BASE) {
      try {
      const [usersRes, actsRes, nutsRes, duelsRes, reqsRes, archRes] = await Promise.all([
        fetch(`${FIREBASE_DB_BASE}/users.json`),
        fetch(`${FIREBASE_DB_BASE}/activities.json`),
        fetch(`${FIREBASE_DB_BASE}/nutrition.json`),
        fetch(`${FIREBASE_DB_BASE}/duels.json`),
        fetch(`${FIREBASE_DB_BASE}/friendRequests.json`),
        fetch(`${FIREBASE_DB_BASE}/archives.json`)
      ]);

      const usersObj = usersRes.ok ? await usersRes.json() : null;
      const actsObj = actsRes.ok ? await actsRes.json() : null;
      const nutsObj = nutsRes.ok ? await nutsRes.json() : null;
      const duelsObj = duelsRes.ok ? await duelsRes.json() : null;
      const reqsObj = reqsRes.ok ? await reqsRes.json() : null;
      const archObj = archRes.ok ? await archRes.json() : null;

      const users: User[] = usersObj && typeof usersObj === 'object' ? Object.values(usersObj) : [];
      const activities: Activity[] = actsObj && typeof actsObj === 'object' ? Object.values(actsObj) : [];
      const nutritionLogs: NutritionMealLog[] = nutsObj && typeof nutsObj === 'object' ? Object.values(nutsObj) : [];
      const duels: Duel[] = duelsObj && typeof duelsObj === 'object' ? Object.values(duelsObj) : [];
      const friendRequests: FriendRequest[] = reqsObj && typeof reqsObj === 'object' ? Object.values(reqsObj) : [];
      const archives: DailyArchive[] = archObj && typeof archObj === 'object' ? Object.values(archObj) : [];

      if (users.length > 0 || activities.length > 0) {
        return {
          users,
          activities,
          nutritionLogs,
          duels,
          friendRequests,
          archives,
          updatedAt: new Date().toISOString()
        };
      }
      } catch (err) {
        console.warn('Could not fetch from Firebase DB, trying local fallback:', err);
      }
    }

    const localBackup = localStorage.getItem('rutin_app_cloud_backup');
    if (localBackup) {
      try {
        return JSON.parse(localBackup);
      } catch (e) {
        return null;
      }
    }
    return null;
  },

  // Save single friend request
  saveFriendRequest: async (request: FriendRequest): Promise<boolean> => {
    if (!FIREBASE_DB_BASE) return false;
    try {
      await fetch(`${FIREBASE_DB_BASE}/friendRequests/${request.id}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      return true;
    } catch (e) {
      return false;
    }
  },

  // Save single archive item
  saveArchiveItem: async (archive: DailyArchive): Promise<boolean> => {
    if (!FIREBASE_DB_BASE) return false;
    try {
      await fetch(`${FIREBASE_DB_BASE}/archives/${archive.id}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(archive)
      });
      return true;
    } catch (e) {
      return false;
    }
  },

  // Export & Import Portable Sync Codes
  generateAccountExportCode: (user: User): string => {
    try {
      const payload = {
        u: user.username,
        p: user.password || '123456',
        n: user.name,
        b: user.bio,
        a: user.avatar,
        s: user.streakDays,
        l: user.level,
        x: user.xp,
        t: Date.now()
      };
      const jsonStr = JSON.stringify(payload);
      return 'RUTIN_SYNC_' + btoa(unescape(encodeURIComponent(jsonStr)));
    } catch (e) {
      return '';
    }
  },

  parseAccountExportCode: (code: string): Partial<User> | null => {
    try {
      const clean = code.trim().replace('RUTIN_SYNC_', '');
      const jsonStr = decodeURIComponent(escape(atob(clean)));
      const obj = JSON.parse(jsonStr);
      if (obj && obj.u) {
        return {
          username: obj.u,
          password: obj.p,
          name: obj.n,
          bio: obj.b,
          avatar: obj.a,
          streakDays: obj.s || 1,
          level: obj.l || 1,
          xp: obj.x || 100,
        };
      }
    } catch (e) {
      console.error('Invalid sync code:', e);
    }
    return null;
  }
};
