import React from 'react';
import { Calendar, Archive as ArchiveIcon, CheckCircle, Utensils, Droplets, Activity as ActivityIcon, Sparkles } from 'lucide-react';
import { User, DailyArchive } from '../../types';

interface ArchiveViewProps {
  currentUser: User;
  archives: DailyArchive[];
}

export const ArchiveView: React.FC<ArchiveViewProps> = ({ currentUser, archives = [] }) => {
  const userArchives = archives.filter((a) => a.userId === currentUser.id);

  return (
    <div className="space-y-8 animate-fadeIn pb-16">
      
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 border border-white/10 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-72 h-72 bg-cyan-500/10 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-semibold mb-3">
              <ArchiveIcon className="w-4 h-4" />
              <span>Otomatik Gece Yarısı (00:00) Arşivi</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Gelişim & Rutin Arşivi
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Gece saat 00:00 itibarıyla sıfırlanan günlük başarılarınız ve geçmiş gün kayıtlarınız
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#111723] p-2.5 rounded-2xl border border-slate-800 text-xs font-bold text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>00:00 Otomatik Sıfırlama Aktif</span>
          </div>
        </div>
      </div>

      {/* Archive Cards Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-cyan-400" />
          <span>Geçmiş Gün Kayıtları ({userArchives.length})</span>
        </h3>

        {userArchives.length === 0 ? (
          <div className="glass-card p-12 text-center text-slate-400 space-y-3 border border-slate-800">
            <ArchiveIcon className="w-12 h-12 text-slate-600 mx-auto" />
            <h4 className="text-base font-bold text-white">Henüz Arşivlenmiş Geçmiş Gün Yok</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Gece saat 00:00 olduğunda gün içindeki rutinleriniz, beslenmeleriniz ve aktiviteleriniz otomatik olarak buraya arşivlenecek ve yeni gün için ekranınız temizlenecektir!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userArchives.map((record) => {
              const pct = Math.round((record.completedHabitsCount / (record.totalHabitsCount || 6)) * 100);

              return (
                <div key={record.id} className="glass-card p-6 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <span className="font-extrabold text-sm text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      {record.date}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
                      %{pct} Başarı
                    </span>
                  </div>

                  {/* Summary Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block font-semibold">Tamamlanan Rutin</span>
                      <strong className="text-emerald-400 font-extrabold flex items-center gap-1 mt-0.5">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {record.completedHabitsCount} / {record.totalHabitsCount || 6} Görev
                      </strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block font-semibold">Aktivite Sayısı</span>
                      <strong className="text-cyan-400 font-extrabold flex items-center gap-1 mt-0.5">
                        <ActivityIcon className="w-3.5 h-3.5" />
                        {record.activitiesCount} Adet
                      </strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block font-semibold">Tüketilen Kalori</span>
                      <strong className="text-purple-400 font-extrabold flex items-center gap-1 mt-0.5">
                        <Utensils className="w-3.5 h-3.5" />
                        {record.totalCalories} kcal
                      </strong>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                      <span className="text-slate-400 text-[10px] block font-semibold">Su Tüketimi</span>
                      <strong className="text-cyan-300 font-extrabold flex items-center gap-1 mt-0.5">
                        <Droplets className="w-3.5 h-3.5" />
                        {record.waterGlasses} Bardak
                      </strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
