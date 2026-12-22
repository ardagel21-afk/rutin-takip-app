import React, { useState } from 'react';
import { Flame, Plus, Activity, LogOut, Users, LayoutDashboard, BarChart3, RefreshCw, Utensils, UserCheck, Bell, Check, X } from 'lucide-react';
import { User, TabType, FriendRequest } from '../../types';

interface NavbarProps {
  currentUser: User;
  friendUser?: User;
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenAddModal: () => void;
  onSwitchUser: () => void;
  onLogout: () => void;
  friendRequests?: FriendRequest[];
  onAcceptFriendRequest?: (requestId: string) => void;
  onDeclineFriendRequest?: (requestId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenAddModal,
  onSwitchUser,
  onLogout,
  friendRequests = [],
  onAcceptFriendRequest,
  onDeclineFriendRequest,
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const pendingRequests = friendRequests.filter(
    (req) => req.toUserId === currentUser.id && req.status === 'pending'
  );

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F17]/90 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 shadow-glow-emerald flex items-center justify-center">
              <div className="w-full h-full bg-[#0B0F17] rounded-[10px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-emerald-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  FocusPulse
                </span>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                  Cloud Sync
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Rutin & Beslenme Platformu</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center bg-[#111723]/90 border border-slate-800/80 p-1.5 rounded-2xl gap-1">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Ana Pano
            </button>

            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'feed'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Users className="w-4 h-4" />
              Akış
            </button>

            <button
              onClick={() => setActiveTab('users')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'users'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Tüm Üyeler
            </button>

            <button
              onClick={() => setActiveTab('nutrition')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'nutrition'
                  ? 'bg-purple-500 text-black shadow-md font-bold'
                  : 'text-purple-300/80 hover:text-purple-200 hover:bg-purple-500/10'
              }`}
            >
              <Utensils className="w-4 h-4" />
              Beslenme & Makro
            </button>

            <button
              onClick={() => setActiveTab('duels')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'duels'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <span>⚔️</span>
              Düellolar
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'stats'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Grafikler
            </button>

            <button
              onClick={() => setActiveTab('archive')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                activeTab === 'archive'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <span>📅</span>
              Arşiv & Geçmiş
            </button>
          </nav>

          {/* Action Buttons & User Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Notification Bell Button */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="relative p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-400 transition-colors border border-slate-700/60"
                title="Bildirimler"
              >
                <Bell className="w-4 h-4" />
                {pendingRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-bounce shadow-md">
                    {pendingRequests.length}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-card border border-slate-800 p-4 shadow-2xl z-50 animate-fadeIn space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <h4 className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span>Uygulama İçi Bildirimler</span>
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                      {pendingRequests.length} Yeni İstek
                    </span>
                  </div>

                  {pendingRequests.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 text-xs space-y-1">
                      <p className="font-semibold text-slate-300">Yeni bildiriminiz yok 🎉</p>
                      <p className="text-[10px] text-slate-500">Bir üye size arkadaşlık isteği gönderdiğinde burada görünecek.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                      {pendingRequests.map((req) => (
                        <div key={req.id} className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={req.fromUserAvatar || 'https://ui-avatars.com/api/?name=' + req.fromUserName}
                              alt={req.fromUserName}
                              className="w-9 h-9 rounded-lg object-cover ring-1 ring-emerald-500/30"
                            />
                            <div className="flex-1">
                              <p className="text-xs font-bold text-white">{req.fromUserName}</p>
                              <p className="text-[10px] text-emerald-400 font-medium">Sana arkadaşlık isteği gönderdi 📩</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-1 border-t border-slate-800/60">
                            <button
                              onClick={() => {
                                if (onAcceptFriendRequest) onAcceptFriendRequest(req.id);
                                setIsNotifOpen(false);
                              }}
                              className="flex-1 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs flex items-center justify-center gap-1 shadow"
                            >
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Kabul Et</span>
                            </button>
                            <button
                              onClick={() => {
                                if (onDeclineFriendRequest) onDeclineFriendRequest(req.id);
                              }}
                              className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 font-bold text-xs flex items-center justify-center gap-1 border border-slate-700"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reddet</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Add Activity Button */}
            <button
              onClick={onOpenAddModal}
              className="glass-button-primary text-xs sm:text-sm font-bold shadow-glow-emerald px-3 sm:px-4 py-2"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Aktivite Ekle</span>
            </button>

            {/* Streak Counter */}
            <div className="hidden xl:flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-2 rounded-xl text-amber-400 text-xs font-bold">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-bounce" />
              <span>{currentUser.streakDays} Gün Seri</span>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="flex items-center gap-2 bg-[#111723] border border-slate-800 rounded-xl p-1.5">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-lg object-cover ring-2 ring-emerald-500/50"
                />
                <div className="hidden sm:block text-left pr-1">
                  <p className="text-xs font-bold text-slate-100 leading-tight">{currentUser.name}</p>
                  <p className="text-[10px] text-emerald-400 font-medium">Lvl {currentUser.level}</p>
                </div>
              </div>

              {/* Demo Persona Switcher */}
              <button
                onClick={onSwitchUser}
                title={`Kullanıcı Değiştir (Şu an: ${currentUser.name})`}
                className="p-2 rounded-xl bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-emerald-400 transition-colors border border-slate-700/50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>

              {/* Logout Button */}
              <button
                onClick={onLogout}
                title="Çıkış Yap"
                className="p-2 rounded-xl bg-slate-800/60 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 transition-colors border border-slate-700/50"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex lg:hidden items-center justify-around py-2.5 border-t border-slate-800/60 text-xs overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'dashboard' ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'text-slate-400'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Pano
          </button>

          <button
            onClick={() => setActiveTab('feed')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'feed' ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'text-slate-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Akış
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'users' ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'text-slate-400'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            Üyeler
          </button>

          <button
            onClick={() => setActiveTab('nutrition')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'nutrition' ? 'bg-purple-500/20 text-purple-300 font-bold' : 'text-slate-400'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            Beslenme
          </button>

          <button
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap ${
              activeTab === 'stats' ? 'bg-emerald-500/20 text-emerald-400 font-bold' : 'text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Grafik
          </button>
        </div>

      </div>
    </header>
  );
};

