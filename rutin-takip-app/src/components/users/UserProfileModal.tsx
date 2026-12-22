import React, { useState } from 'react';
import { X, Flame, Activity as ActivityIcon, Utensils, Copy, Check } from 'lucide-react';
import { User, Activity, NutritionMealLog } from '../../types';
import { cloudService } from '../../services/cloudService';

interface UserProfileModalProps {
  user: User;
  currentUser: User;
  activities: Activity[];
  nutritionLogs: NutritionMealLog[];
  onClose: () => void;
  onToggleKudos: (activityId: string, emoji: string) => void;
  onAddComment: (activityId: string, text: string) => void;
  onChallengeDuel?: (targetUser: User) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  user,
  currentUser,
  activities,
  nutritionLogs,
  onClose,
  onToggleKudos,
  onAddComment,
  onChallengeDuel,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'activities' | 'nutrition' | 'info'>('activities');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [copiedCode, setCopiedCode] = useState(false);

  const isSelf = currentUser.id === user.id;

  // Filter user's specific activities & nutrition
  const userActivities = activities.filter((a) => a.userId === user.id || a.userName === user.name);
  const userNutritionLogs = nutritionLogs.filter((n) => n.userId === user.id || n.userName === user.name);

  // Nutrition stats calculation
  const totalCaloriesToday = userNutritionLogs.reduce((acc, curr) => acc + curr.calories, 0);
  const totalProteinToday = userNutritionLogs.reduce((acc, curr) => acc + curr.proteinGrams, 0);

  const handleCommentSubmit = (e: React.FormEvent, activityId: string) => {
    e.preventDefault();
    const text = commentInputs[activityId]?.trim();
    if (!text) return;
    onAddComment(activityId, text);
    setCommentInputs({ ...commentInputs, [activityId]: '' });
  };

  const handleCopySyncCode = () => {
    const code = cloudService.generateAccountExportCode(user);
    if (code) {
      navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#0B0F17] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Modal Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/40 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Profile Header Banner */}
        <div className="relative h-36 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 p-6 flex items-end">
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative z-10 flex items-center justify-between w-full">
            <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md text-emerald-300 text-xs font-bold border border-emerald-400/30">
              Seviye {user.level} Üye
            </span>
            {isSelf && (
              <button
                onClick={handleCopySyncCode}
                className="px-3 py-1.5 rounded-xl bg-black/50 hover:bg-black/70 text-cyan-300 border border-cyan-400/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Kod Kopyalandı!' : 'Mobil Cihaz Kodu Kopyala'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Profile Info Header */}
        <div className="px-6 pt-0 pb-4 border-b border-slate-800 relative bg-[#0B0F17]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-12 mb-4 gap-4">
            <div className="flex items-end gap-4">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-2xl object-cover ring-4 ring-[#0B0F17] shadow-xl bg-slate-800"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-white">{user.name}</h2>
                  <span className="text-xs text-slate-400 font-mono">@{user.username}</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">{user.bio}</p>
              </div>
            </div>

            {!isSelf && onChallengeDuel && (
              <button
                onClick={() => onChallengeDuel(user)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
              >
                <span>⚔️</span>
                <span>Düelloya Meydan Oku</span>
              </button>
            )}
          </div>

          {/* User Key Metrics Row */}
          <div className="grid grid-cols-4 gap-3 bg-[#111723] p-3 rounded-2xl border border-slate-800/80">
            <div className="text-center">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Seri</p>
              <p className="text-sm font-extrabold text-amber-400 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-amber-400" />
                {user.streakDays} Gün
              </p>
            </div>
            <div className="text-center border-l border-slate-800">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Toplam XP</p>
              <p className="text-sm font-extrabold text-emerald-400">{user.xp} XP</p>
            </div>
            <div className="text-center border-l border-slate-800">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Aktiviteler</p>
              <p className="text-sm font-extrabold text-cyan-400">{userActivities.length}</p>
            </div>
            <div className="text-center border-l border-slate-800">
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Öğünler</p>
              <p className="text-sm font-extrabold text-purple-400">{userNutritionLogs.length}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Inside Modal */}
        <div className="flex border-b border-slate-800 bg-[#0E131F]">
          <button
            onClick={() => setActiveSubTab('activities')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'activities'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <ActivityIcon className="w-4 h-4" />
            Aktivite Geçmişi ({userActivities.length})
          </button>
          <button
            onClick={() => setActiveSubTab('nutrition')}
            className={`flex-1 py-3 text-xs font-bold text-center border-b-2 transition-all flex items-center justify-center gap-1.5 ${
              activeSubTab === 'nutrition'
                ? 'border-purple-500 text-purple-400 bg-purple-500/10'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Utensils className="w-4 h-4" />
            Beslenme Logs ({userNutritionLogs.length})
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {/* TAB 1: User Activities */}
          {activeSubTab === 'activities' && (
            <div className="space-y-4">
              {userActivities.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  Henüz bu kullanıcının kayıtlı aktivitesi bulunmuyor.
                </div>
              ) : (
                userActivities.map((activity) => (
                  <div key={activity.id} className="p-4 rounded-2xl bg-[#111723] border border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-slate-800 text-emerald-400">
                        {activity.category}
                      </span>
                      <span className="text-[10px] text-slate-500">{activity.date}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{activity.title}</h4>
                    {activity.description && (
                      <p className="text-xs text-slate-300">{activity.description}</p>
                    )}

                    {/* Kudos Row */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
                      <div className="flex items-center gap-2">
                        {['🔥', '💪', '📚', '⚽'].map((emoji) => {
                          const kudosArr = activity.kudos || [];
                          const hasGiven = kudosArr.some(
                            (k) => k.userId === currentUser.id && k.emoji === emoji
                          );
                          const count = kudosArr.filter((k) => k.emoji === emoji).length;
                          return (
                            <button
                              key={emoji}
                              onClick={() => onToggleKudos(activity.id, emoji)}
                              className={`px-2 py-1 rounded-lg text-xs flex items-center gap-1 transition-all ${
                                hasGiven
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                              }`}
                            >
                              <span>{emoji}</span>
                              {count > 0 && <span>{count}</span>}
                            </button>
                          );
                        })}
                      </div>
                      <span className="text-[10px] text-slate-500">{(activity.comments || []).length} Yorum</span>
                    </div>

                    {/* Comments List */}
                    {(activity.comments || []).length > 0 && (
                      <div className="space-y-2 pt-2 border-t border-slate-800/40">
                        {(activity.comments || []).map((c) => (
                          <div key={c.id} className="flex items-start gap-2 bg-slate-900/50 p-2 rounded-xl text-xs">
                            <img src={c.userAvatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                            <div>
                              <span className="font-bold text-slate-200">{c.userName}: </span>
                              <span className="text-slate-300">{c.text}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Comment Input */}
                    <form onSubmit={(e) => handleCommentSubmit(e, activity.id)} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Yorum yaz..."
                        value={commentInputs[activity.id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [activity.id]: e.target.value })}
                        className="glass-input flex-1 py-1.5 text-xs"
                      />
                      <button type="submit" className="px-3 py-1.5 rounded-xl bg-emerald-500 text-black font-bold text-xs">
                        Gönder
                      </button>
                    </form>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: Nutrition Logs */}
          {activeSubTab === 'nutrition' && (
            <div className="space-y-4">
              {/* Daily Summary Header */}
              <div className="grid grid-cols-2 gap-3 bg-purple-500/10 border border-purple-500/20 p-4 rounded-2xl">
                <div>
                  <p className="text-[10px] text-purple-300 uppercase font-semibold">Kayıtlı Toplam Kalori</p>
                  <p className="text-lg font-extrabold text-white">{totalCaloriesToday} kcal</p>
                </div>
                <div>
                  <p className="text-[10px] text-purple-300 uppercase font-semibold">Alınan Protein</p>
                  <p className="text-lg font-extrabold text-purple-300">{totalProteinToday} g</p>
                </div>
              </div>

              {userNutritionLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  Henüz bu kullanıcının kayıtlı beslenme verisi yok.
                </div>
              ) : (
                userNutritionLogs.map((log) => (
                  <div key={log.id} className="p-4 rounded-2xl bg-[#111723] border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-500/20 text-purple-300">
                        {log.mealType}
                      </span>
                      <span className="text-[10px] text-slate-400">Puan: %{Math.round(log.healthScore * 10)} Temiz</span>
                    </div>

                    <p className="text-xs text-slate-200 font-medium">{log.description}</p>

                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-[11px]">
                      <div><span className="text-slate-500">Kalori:</span> <span className="font-bold text-white">{log.calories}</span></div>
                      <div><span className="text-slate-500">Protein:</span> <span className="font-bold text-emerald-400">{log.proteinGrams}g</span></div>
                      <div><span className="text-slate-500">Karb:</span> <span className="font-bold text-cyan-400">{log.carbsGrams}g</span></div>
                      <div><span className="text-slate-500">Yağ:</span> <span className="font-bold text-amber-400">{log.fatGrams}g</span></div>
                    </div>

                    {log.aiAnalysis && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300">
                        {log.aiAnalysis}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
