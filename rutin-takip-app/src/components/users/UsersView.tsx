import React, { useState } from 'react';
import { Users, Search, Flame, ArrowUpRight, UserPlus, Check, UserCheck, Clock, ShieldAlert } from 'lucide-react';
import { User, Activity, NutritionMealLog, FriendRequest } from '../../types';
import { UserProfileModal } from './UserProfileModal';

interface UsersViewProps {
  currentUser: User;
  allUsers: User[];
  activities: Activity[];
  nutritionLogs: NutritionMealLog[];
  friendRequests: FriendRequest[];
  onToggleKudos: (activityId: string, emoji: string) => void;
  onAddComment: (activityId: string, text: string) => void;
  onChallengeDuel?: (targetUser: User) => void;
  onSendFriendRequest: (toUserId: string) => void;
  onAcceptFriendRequest: (requestId: string) => void;
  onDeclineFriendRequest: (requestId: string) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  currentUser,
  allUsers,
  activities,
  nutritionLogs,
  friendRequests,
  onToggleKudos,
  onAddComment,
  onChallengeDuel,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Incoming pending requests for logged-in user
  const incomingRequests = friendRequests.filter(
    (req) => req.toUserId === currentUser.id && req.status === 'pending'
  );

  // Filter users by search
  const filteredUsers = allUsers.filter((u) =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (u.bio || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const userFriends = currentUser.friends || [];

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* View Header */}
      <div className="glass-card p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-emerald-500/10 via-cyan-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold mb-3">
              <Users className="w-4 h-4" />
              <span>Topluluk & Üye Dizini</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Tüm Kayıtlı Kullanıcılar & Arkadaşlık
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Diğer üyelere arkadaşlık isteği gönderin, profillerine ve günlük rutinlerine göz atın!
            </p>
          </div>

          {/* Search Box */}
          <div className="w-full md:w-80 relative">
            <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="İsim veya kullanıcı adı ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input w-full pl-11 py-3 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Incoming Friend Requests Banner */}
      {incomingRequests.length > 0 && (
        <div className="glass-card p-5 border border-amber-500/30 bg-amber-500/10 space-y-3">
          <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" />
            <span>Gelen Arkadaşlık İstekleri ({incomingRequests.length})</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {incomingRequests.map((req) => (
              <div key={req.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <img src={req.fromUserAvatar || 'https://ui-avatars.com/api/?name=' + req.fromUserName} className="w-9 h-9 rounded-lg object-cover" />
                  <div>
                    <p className="text-xs font-bold text-white">{req.fromUserName}</p>
                    <p className="text-[10px] text-slate-400">Sana arkadaşlık isteği gönderdi</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onAcceptFriendRequest(req.id)}
                    className="p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs"
                    title="Kabul Et"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeclineFriendRequest(req.id)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 font-bold text-xs"
                    title="Reddet"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Community Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 border border-slate-800">
          <p className="text-xs text-slate-400 font-semibold uppercase">Toplam Üye</p>
          <p className="text-2xl font-extrabold text-emerald-400 mt-1">{allUsers.length} Kişi</p>
        </div>
        <div className="glass-card p-4 border border-slate-800">
          <p className="text-xs text-slate-400 font-semibold uppercase">Onaylı Arkadaşların</p>
          <p className="text-2xl font-extrabold text-amber-400 mt-1">{userFriends.length} Arkadaş</p>
        </div>
        <div className="glass-card p-4 border border-slate-800">
          <p className="text-xs text-slate-400 font-semibold uppercase">Topluluk XP</p>
          <p className="text-2xl font-extrabold text-cyan-400 mt-1">
            {allUsers.reduce((a, b) => a + (b.xp || 150), 0)} XP
          </p>
        </div>
        <div className="glass-card p-4 border border-slate-800">
          <p className="text-xs text-slate-400 font-semibold uppercase">Toplam Aktivite</p>
          <p className="text-2xl font-extrabold text-purple-400 mt-1">{activities.length}</p>
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.length === 0 ? (
          <div className="col-span-full text-center py-12 glass-card border border-slate-800 text-slate-400">
            Aramanıza uygun kayıtlı üye bulunamadı.
          </div>
        ) : (
          filteredUsers.map((user) => {
            const isCurrent = user.id === currentUser.id;
            const isFriend = userFriends.includes(user.id);
            const outgoingPending = friendRequests.some(
              (r) => r.fromUserId === currentUser.id && r.toUserId === user.id && r.status === 'pending'
            );
            const incomingPending = friendRequests.find(
              (r) => r.fromUserId === user.id && r.toUserId === currentUser.id && r.status === 'pending'
            );

            const userActCount = activities.filter((a) => a.userId === user.id || a.userName === user.name).length;

            return (
              <div
                key={user.id}
                className={`glass-card p-6 border transition-all duration-300 hover:border-emerald-500/50 hover:shadow-glow-emerald relative flex flex-col justify-between ${
                  isCurrent ? 'border-emerald-500/60 bg-emerald-500/[0.03]' : 'border-slate-800/80'
                }`}
              >
                <div>
                  {/* Top Row: Avatar & Level */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-14 h-14 rounded-2xl object-cover ring-2 ring-emerald-500/40 bg-slate-800"
                        />
                        {isCurrent && (
                          <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-md bg-emerald-500 text-black text-[9px] font-black uppercase">
                            SEN
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-white hover:text-emerald-400 transition-colors">
                          {user.name}
                        </h3>
                        <p className="text-xs text-slate-400 font-mono">@{user.username}</p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 text-xs font-bold shrink-0">
                      Lvl {user.level || 1}
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-slate-300 line-clamp-2 mb-4 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800/50">
                    {user.bio || 'Rutin ve gelişim takibi yapıyor.'}
                  </p>

                  {/* Badges */}
                  <div className="grid grid-cols-3 gap-2 bg-[#111723] p-2.5 rounded-xl border border-slate-800/80 mb-4 text-center">
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Seri</p>
                      <p className="text-xs font-extrabold text-amber-400 flex items-center justify-center gap-1">
                        <Flame className="w-3.5 h-3.5 fill-amber-400" />
                        {user.streakDays || 1}d
                      </p>
                    </div>
                    <div className="border-l border-slate-800">
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">XP</p>
                      <p className="text-xs font-extrabold text-emerald-400">{user.xp || 150}</p>
                    </div>
                    <div className="border-l border-slate-800">
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Aktivite</p>
                      <p className="text-xs font-extrabold text-cyan-400">{userActCount}</p>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/60">
                  
                  {/* Friend Button */}
                  {!isCurrent && (
                    <div>
                      {isFriend ? (
                        <div className="w-full py-2 px-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5">
                          <UserCheck className="w-4 h-4" />
                          <span>Arkadaşınız</span>
                        </div>
                      ) : outgoingPending ? (
                        <div className="w-full py-2 px-3 rounded-xl bg-slate-800 text-amber-400 font-bold text-xs flex items-center justify-center gap-1.5 border border-amber-500/20">
                          <Clock className="w-4 h-4 animate-spin" />
                          <span>İstek Gönderildi</span>
                        </div>
                      ) : incomingPending ? (
                        <button
                          onClick={() => onAcceptFriendRequest(incomingPending.id)}
                          className="w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs flex items-center justify-center gap-1.5"
                        >
                          <Check className="w-4 h-4" />
                          <span>İsteği Kabul Et</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => onSendFriendRequest(user.id)}
                          className="w-full py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>Arkadaş Ekle</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <span>Profili Gör</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                    
                    {!isCurrent && onChallengeDuel && (
                      <button
                        onClick={() => onChallengeDuel(user)}
                        className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-xs transition-colors"
                        title="Düelloya Davet Et"
                      >
                        ⚔️
                      </button>
                    )}
                  </div>

                </div>

              </div>
            );
          })
        )}
      </div>

      {/* Selected User Modal */}
      {selectedUser && (
        <UserProfileModal
          user={selectedUser}
          currentUser={currentUser}
          activities={activities}
          nutritionLogs={nutritionLogs}
          onClose={() => setSelectedUser(null)}
          onToggleKudos={onToggleKudos}
          onAddComment={onAddComment}
          onChallengeDuel={onChallengeDuel}
        />
      )}

    </div>
  );
};
