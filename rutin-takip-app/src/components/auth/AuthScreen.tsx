import React, { useState } from 'react';
import { Activity, ShieldCheck, Lock, User as UserIcon, Sparkles, ArrowRight, RefreshCw, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { User } from '../../types';
import { storageService } from '../../services/storageService';
import { cloudService } from '../../services/cloudService';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'code'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [targetGoal, setTargetGoal] = useState('YKS 2026 / Duolingo / Fitness');
  const [syncCodeInput, setSyncCodeInput] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Handle Login & Register submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (mode === 'register') {
        if (!username.trim()) {
          setErrorMessage('Lütfen geçerli bir kullanıcı adı girin.');
          setLoading(false);
          return;
        }
        if (!password.trim() || password.length < 3) {
          setErrorMessage('Şifreniz en az 3 karakter olmalıdır.');
          setLoading(false);
          return;
        }

        const res = async () => storageService.registerUser(name, username, password, targetGoal);
        const result = await res();

        if (result.success && result.user) {
          setSuccessMessage('Hesabınız başarıyla oluşturuldu! Giriş yapılıyor...');
          setTimeout(() => {
            onLoginSuccess(result.user!);
          }, 600);
        } else {
          setErrorMessage(result.error || 'Kayıt sırasında bir hata oluştu.');
        }
      } else if (mode === 'login') {
        if (!username.trim()) {
          setErrorMessage('Lütfen kullanıcı adınızı girin.');
          setLoading(false);
          return;
        }

        const result = await storageService.loginUser(username, password);
        if (result.success && result.user) {
          setSuccessMessage('Başarıyla giriş yapıldı!');
          setTimeout(() => {
            onLoginSuccess(result.user!);
          }, 500);
        } else {
          setErrorMessage(result.error || 'Giriş yapılamadı.');
        }
      }
    } catch (err) {
      setErrorMessage('İşlem gerçekleştirilirken beklenmeyen bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Portable Account Sync Code import
  const handleImportCode = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const parsed = cloudService.parseAccountExportCode(syncCodeInput);
    if (parsed && parsed.username) {
      // Register or login user with imported payload
      const res = storageService.registerUser(
        parsed.name || parsed.username,
        parsed.username,
        parsed.password || '123456',
        parsed.bio,
        parsed.avatar
      );

      res.then((result) => {
        if (result.user) {
          setSuccessMessage(`"${parsed.name}" hesabı aktarma kodu ile başarıyla cihazınıza yüklendi!`);
          setTimeout(() => {
            onLoginSuccess(result.user!);
          }, 800);
        }
      });
    } else {
      setErrorMessage('Geçersiz aktarma kodu! Lütfen PC cihazınızdan aldığınız kodun tamamını kopyalayıp yapıştırın.');
    }
  };

  // Force cloud refresh button
  const handleCloudSyncRefresh = async () => {
    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    const success = await storageService.syncAllWithCloud();
    setLoading(false);
    if (success) {
      setSuccessMessage('⚡ Bulut veritabanındaki hesaplar ve aktiviteler başarıyla cihazınıza çekildi!');
    } else {
      setErrorMessage('Bulut verilerine erişilemedi veya yerel verileriniz zaten en güncel durumda.');
    }
  };

  const handleQuickDemo = async (demoUsername: string) => {
    setLoading(true);
    const result = await storageService.loginUser(demoUsername, '123');
    setLoading(false);
    if (result.user) {
      onLoginSuccess(result.user);
    }
  };

  return (
    <div className="min-h-screen bg-[#06080D] flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Dynamic Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 shadow-glow-emerald mb-4">
            <div className="w-full h-full bg-[#0B0F17] rounded-[14px] flex items-center justify-center">
              <Activity className="w-8 h-8 text-emerald-400 animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            FocusPulse
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Çapraz Cihaz Desteği • Rutin & Beslenme Takip Platformu
          </p>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-card p-8 border border-white/10 shadow-2xl">
          
          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 bg-[#111723] p-1.5 rounded-xl border border-slate-800 mb-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => { setMode('login'); setErrorMessage(null); }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'login'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setErrorMessage(null); }}
              className={`py-2 rounded-lg transition-all ${
                mode === 'register'
                  ? 'bg-emerald-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Kayıt Ol
            </button>
            <button
              type="button"
              onClick={() => { setMode('code'); setErrorMessage(null); }}
              className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1 ${
                mode === 'code'
                  ? 'bg-cyan-500 text-black shadow-md font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Kod İle</span>
            </button>
          </div>

          {/* Feedback Messages */}
          {errorMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2.5 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2.5 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Mode 1 & 2: Login and Register Form */}
          {(mode === 'login' || mode === 'register') && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Ad ve Soyad
                  </label>
                  <div className="relative">
                    <UserIcon className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      placeholder="Mert Yılmaz"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="glass-input w-full pl-11"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Kullanıcı Adı
                </label>
                <div className="relative">
                  <UserIcon className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    placeholder="mertyilmaz"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="glass-input w-full pl-11"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Şifre
                </label>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="glass-input w-full pl-11"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Birincil Hedefin / Biyografi
                  </label>
                  <input
                    type="text"
                    placeholder="YKS 2026 / Duolingo / Fitness"
                    value={targetGoal}
                    onChange={(e) => setTargetGoal(e.target.value)}
                    className="glass-input w-full"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="glass-button-primary w-full mt-6 py-3.5 text-base font-bold disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto" />
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Hesaba Giriş Yap' : 'Hemen Kaydol'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Mode 3: Portable Sync Code Form */}
          {mode === 'code' && (
            <form onSubmit={handleImportCode} className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                PC veya başka bir cihazda kaydolduysanız, o cihazdaki hesap kodunu buraya yapıştırarak anında giriş yapabilirsiniz.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Hesap Aktarma Kodu (RUTIN_SYNC_...)
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="RUTIN_SYNC_eyJ1IjoibWVydH..."
                  value={syncCodeInput}
                  onChange={(e) => setSyncCodeInput(e.target.value)}
                  className="glass-input w-full text-xs font-mono"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition-all shadow-md"
              >
                Kodu Yükle & Giriş Yap
              </button>
            </form>
          )}

          {/* Cloud Sync Refresh Button */}
          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <button
              type="button"
              onClick={handleCloudSyncRefresh}
              disabled={loading}
              className="w-full py-2.5 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-emerald-400 border border-slate-700/60 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Bulut Veritabanı Senkronize Et (Tüm Cihazlar)</span>
            </button>
          </div>

          {/* Quick Demo Login Preset Options */}
          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <p className="text-xs font-medium text-slate-400 text-center mb-3 flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Hızlı Hazır Hesaplar (Şifre: 123)</span>
            </p>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleQuickDemo('mertyilmaz')}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 transition-all text-left group"
              >
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250"
                  alt="Mert Yılmaz"
                  className="w-8 h-8 rounded-lg object-cover group-hover:scale-105 transition-transform"
                />
                <div>
                  <p className="text-xs font-bold text-slate-200 group-hover:text-emerald-400">Mert Yılmaz</p>
                  <p className="text-[10px] text-slate-400">@mertyilmaz</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo('kaandemir')}
                className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/60 transition-all text-left group"
              >
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250"
                  alt="Kaan Demir"
                  className="w-8 h-8 rounded-lg object-cover group-hover:scale-105 transition-transform"
                />
                <div>
                  <p className="text-xs font-bold text-slate-200 group-hover:text-cyan-400">Kaan Demir</p>
                  <p className="text-[10px] text-slate-400">@kaandemir</p>
                </div>
              </button>
            </div>
          </div>

        </div>

        {/* Footer Note */}
        <p className="text-center text-xs text-slate-500 mt-6 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>PC'de açılan hesaplar Netlify ve mobilde anında kullanılabilir.</span>
        </p>

      </div>
    </div>
  );
};
