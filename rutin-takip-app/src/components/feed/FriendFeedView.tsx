import React, { useState } from 'react';
import { Send, Award, Zap, UserPlus } from 'lucide-react';
import { User, Activity } from '../../types';

interface FriendFeedViewProps {
  currentUser: User;
  activities: Activity[];
  onToggleKudos: (activityId: string, emoji: string) => void;
  onAddComment: (activityId: string, text: string) => void;
  onNavigateToUsers?: () => void;
}

export const FriendFeedView: React.FC<FriendFeedViewProps> = ({
  currentUser,
  activities,
  onToggleKudos,
  onAddComment,
  onNavigateToUsers,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [commentInputs, setCommentInputs] = useState<{ [activityId: string]: string }>({});

  const userFriends = currentUser.friends || [];

  // Filter activities to ONLY show confirmed friends OR current user
  const friendAndSelfActivities = activities.filter((act) => {
    const isSelf = act.userId === currentUser.id;
    const isFriend = userFriends.includes(act.userId);
    return isSelf || isFriend;
  });

  const filteredActivities = friendAndSelfActivities.filter((act) => {
    if (selectedCategory === 'all') return true;
    return act.category === selectedCategory;
  });

  const handleCommentSubmit = (activityId: string) => {
    const text = commentInputs[activityId]?.trim();
    if (!text) return;
    onAddComment(activityId, text);
    setCommentInputs((prev) => ({ ...prev, [activityId]: '' }));
  };

  const kudosEmojis = ['🔥', '💪', '⚽', '📚', '🎉'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">
      
      {/* Main Timeline Stream */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Feed Header */}
        <div className="glass-card p-5 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-12 h-12 rounded-xl object-cover ring-2 ring-emerald-500/50"
              />
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-2 ring-[#0B0F17]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                <span>Arkadaş Akışı</span>
                <span className="px-2 py-0.5 text-[10px] bg-emerald-500/15 text-emerald-400 font-bold rounded-full">
                  {userFriends.length} Onaylı Arkadaş
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Sadece onaylanmış arkadaşlarınızın ve sizin son paylaşımlarınız
              </p>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex items-center gap-1.5 bg-[#111723] p-1 rounded-xl border border-slate-800 self-stretch sm:self-auto overflow-x-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === 'all' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Hepsi
            </button>
            <button
              onClick={() => setSelectedCategory('paragraf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === 'paragraf' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Paragraf
            </button>
            <button
              onClick={() => setSelectedCategory('fitness')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === 'fitness' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Fitness
            </button>
            <button
              onClick={() => setSelectedCategory('nutrition')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedCategory === 'nutrition' ? 'bg-purple-500 text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              Beslenme
            </button>
          </div>
        </div>

        {/* Empty State when user has no friends or no friend activities */}
        {filteredActivities.length === 0 ? (
          <div className="glass-card p-10 text-center space-y-4 border border-slate-800">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-2 mx-auto flex items-center justify-center text-emerald-400">
              <UserPlus className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-extrabold text-white">Akışınızda Henüz Aktivite Yok</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Akış sayfasında sadece onaylanmış arkadaşlarınızın ve sizin paylaşımlarınız görünür. "Tüm Üyeler" sekmesinden yeni arkadaşlık istekleri gönderebilirsiniz!
            </p>
            {onNavigateToUsers && (
              <button
                onClick={onNavigateToUsers}
                className="glass-button-primary py-2.5 px-5 text-xs font-bold inline-flex items-center gap-2"
              >
                <span>Tüm Üyeler Sayfasına Git</span>
              </button>
            )}
          </div>
        ) : (
          /* Timeline List */
          <div className="space-y-6">
            {filteredActivities.map((act) => {
              const isSelf = act.userId === currentUser.id;

              return (
                <div
                  key={act.id}
                  className="glass-card p-6 border border-white/10 hover:border-slate-700 transition-all duration-300 relative overflow-hidden"
                >
                  {/* User Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={act.userAvatar || 'https://ui-avatars.com/api/?name=' + act.userName}
                        alt={act.userName}
                        className="w-11 h-11 rounded-xl object-cover ring-2 ring-slate-700 bg-slate-800"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-white">{act.userName}</span>
                          {isSelf ? (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">
                              Sen
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-md">
                              Arkadaşın
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-500">{act.date}</span>
                      </div>
                    </div>

                    <span className="px-3 py-1 rounded-xl text-xs font-bold uppercase bg-slate-800 text-emerald-400">
                      {act.category}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-base font-extrabold text-white mb-1.5">{act.title}</h3>
                  {act.description && (
                    <p className="text-xs text-slate-300 leading-relaxed mb-4">{act.description}</p>
                  )}

                  {/* Kudos Bar */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-800/80">
                    <div className="flex items-center gap-1.5">
                      {kudosEmojis.map((emoji) => {
                        const hasReacted = (act.kudos || []).some(
                          (k) => k.userId === currentUser.id && k.emoji === emoji
                        );
                        const countForEmoji = (act.kudos || []).filter((k) => k.emoji === emoji).length;

                        return (
                          <button
                            key={emoji}
                            onClick={() => onToggleKudos(act.id, emoji)}
                            className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border ${
                              hasReacted
                                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 scale-105'
                                : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <span>{emoji}</span>
                            {countForEmoji > 0 && <span>{countForEmoji}</span>}
                          </button>
                        );
                      })}
                    </div>

                    <span className="text-xs text-slate-500 font-medium">
                      {(act.comments || []).length} Yorum
                    </span>
                  </div>

                  {/* Comments */}
                  <div className="mt-4 pt-4 border-t border-slate-800/60 space-y-3">
                    {(act.comments || []).map((comment) => (
                      <div key={comment.id} className="flex items-start gap-2.5 bg-[#111723]/60 p-2.5 rounded-xl border border-slate-800/50 text-xs">
                        <img
                          src={comment.userAvatar || 'https://ui-avatars.com/api/?name=' + comment.userName}
                          alt=""
                          className="w-7 h-7 rounded-lg object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-200">{comment.userName}</span>
                            <span className="text-[10px] text-slate-500">{comment.createdAt || ''}</span>
                          </div>
                          <p className="text-slate-300 mt-0.5">{comment.text}</p>
                        </div>
                      </div>
                    ))}

                    <div className="flex items-center gap-2 mt-3">
                      <img
                        src={currentUser.avatar}
                        alt=""
                        className="w-7 h-7 rounded-lg object-cover"
                      />
                      <input
                        type="text"
                        placeholder="Tebrik et veya yorum yaz..."
                        value={commentInputs[act.id] || ''}
                        onChange={(e) => setCommentInputs({ ...commentInputs, [act.id]: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && handleCommentSubmit(act.id)}
                        className="glass-input text-xs py-2 px-3 flex-1"
                      />
                      <button
                        onClick={() => handleCommentSubmit(act.id)}
                        className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold transition-colors"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Sidebar Widget */}
      <div className="space-y-6">
        <div className="glass-card p-6 border border-emerald-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>Arkadaş Durumu</span>
            </h3>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Onaylı Arkadaş Sayınız:</span>
              <strong className="text-emerald-400">{userFriends.length} Kişi</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Toplam Takip Edilen Aktivite:</span>
              <strong className="text-white">{friendAndSelfActivities.length} Aktivite</strong>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border border-white/10 bg-gradient-to-br from-[#0D111A] to-[#161C2A]">
          <div className="flex items-center gap-3 mb-3">
            <Zap className="w-5 h-5 text-emerald-400 fill-emerald-400" />
            <h4 className="text-sm font-bold text-white">Topluluk Motivasyonu</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            "Arkadaşlarınızla birbirinizin aktivitelerini tebrik edip kudos (🔥 💪) vererek sürekliliğinizi %50 oranında artırabilirsiniz."
          </p>
        </div>
      </div>

    </div>
  );
};
