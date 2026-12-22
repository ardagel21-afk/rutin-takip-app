import React, { useState } from 'react';
import { Duel, User } from '../../types';

interface DuelsViewProps {
  currentUser: User;
  duels: Duel[];
  onAddDuel: (duel: Omit<Duel, 'id' | 'createdAt' | 'status'>) => void;
}

export const DuelsView: React.FC<DuelsViewProps> = ({ currentUser, duels, onAddDuel }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState('paragraf');
  const [targetGoal, setTargetGoal] = useState(150);
  const [reward, setReward] = useState('Kahve / Yemek Ismarlama ☕');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDuel({
      creatorId: currentUser.id,
      creatorName: currentUser.name,
      category,
      targetGoal: Number(targetGoal),
      reward
    });
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-card p-6 sm:p-8 flex items-center justify-between border-amber-500/20">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            ⚔️ Arkadaşınla Canlı Düello & İddia Modu
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Haftalık hedefler belirleyin, iddiaya girin ve disiplini zirveye taşıyın!
          </p>
        </div>

        <button onClick={() => setIsModalOpen(true)} className="glass-btn-primary text-xs font-bold py-3 px-5">
          + Yeni Düello Başlat
        </button>
      </div>

      {/* Duels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {duels.length === 0 ? (
          <div className="col-span-2 glass-card p-8 text-center text-slate-400 text-xs">
            Henüz aktif bir düello yok. "+ Yeni Düello Başlat" butonuna tıklayarak arkadaşına meydan oku!
          </div>
        ) : (
          duels.map(d => (
            <div key={d.id} className="glass-card p-6 border-amber-500/30 relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <span className="px-3 py-1 bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold rounded-full text-xs">
                  {(d.category || 'GENEL').toUpperCase()} DÜELLOSU
                </span>
                <span className="text-xs font-extrabold text-emerald-400 flex items-center gap-1">
                  🟢 {(d.status || 'DEVAM EDİYOR').toUpperCase()}
                </span>
              </div>

              <h3 className="text-base font-extrabold text-white mb-2">
                Meydan Okuyan: {d.creatorName}
              </h3>

              <div className="p-3 bg-[#111723] rounded-xl border border-slate-800 text-xs space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-400">Hedef Skoru:</span>
                  <span className="font-bold text-white">{d.targetGoal} Hedef Puan</span>
                </div>
                <div className="flex justify-between border-t border-slate-800 pt-2">
                  <span className="text-amber-400 font-bold">Ödül / İddia:</span>
                  <span className="font-extrabold text-amber-300">{d.reward}</span>
                </div>
              </div>

              <div className="text-center pt-2">
                <span className="text-[11px] text-slate-400">Hafta sonu sistem sonuçları otomatik karşılaştıracaktır.</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Duel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="glass-card max-w-md w-full p-6 border-amber-500/20 relative">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                ⚔️ Arkadaşına Düello Başlat
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white text-lg">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Düello Kategorisi</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="glass-input w-full text-xs">
                  <option value="paragraf" className="bg-slate-900">📚 Paragraf Net Yarışı</option>
                  <option value="fitness" className="bg-slate-900">🏋️‍♂️ Fitness & Ağırlık Yarışı</option>
                  <option value="swimming" className="bg-slate-900">🏊 Yüzme Mesafesi Yarışı</option>
                  <option value="duolingo" className="bg-slate-900">🦉 Duolingo Pratik Yarışı</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Haftalık Hedef Skoru</label>
                <input type="number" value={targetGoal} onChange={(e) => setTargetGoal(Number(e.target.value))} placeholder="150" className="glass-input w-full text-xs font-bold text-amber-400" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">İddia / Kazanan Ödülü</label>
                <input type="text" value={reward} onChange={(e) => setReward(e.target.value)} placeholder="Ör: Yemek / Kahve Ismarlama ☕" className="glass-input w-full text-xs" />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="glass-btn-secondary text-xs">İptal</button>
                <button type="submit" className="glass-btn-primary text-xs">Düelloyu Başlat ⚔️</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
