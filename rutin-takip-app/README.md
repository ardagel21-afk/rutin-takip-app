> **Açık Kaynak Arşiv Notu:** Bu proje artık aktif olarak geliştirilmemektedir ve referans/geliştirme amacıyla arşiv olarak paylaşılmaktadır. Kişisel Firebase veritabanı adresi ve geçici test dosyaları kaldırılmıştır.

# Rutin Takip App (FocusPulse Duo)

React, TypeScript, Vite ve Tailwind CSS ile geliştirilmiş günlük rutin, beslenme ve arkadaş düellosu takip uygulaması.

## Özellikler

- Günlük rutin ve aktivite ekleme/takip etme
- Beslenme ve su/kalori/makro kayıtları
- Arkadaş akışı, profil ve düello ekranları
- İstatistikler ve günlük arşiv görünümü
- `localStorage` ile çevrimdışı yerel çalışma ve opsiyonel Firebase Realtime Database senkronizasyonu

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

Üretim derlemesi için:

```bash
npm run build
```

## Opsiyonel: Firebase Senkronizasyonu

Bulut senkronizasyonunu etkinleştirmek isterseniz `.env.example` dosyasını `.env` olarak kopyalayıp kendi Firebase Realtime Database adresinizi yazabilirsiniz:

```env
VITE_FIREBASE_DB_URL=https://your-project-default-rtdb.firebaseio.com
```

Bu değer tanımlanmadığında uygulama otomatik olarak yalnızca tarayıcıdaki `localStorage` üzerinde çalışır.

## Lisans

Bu proje [MIT Lisansı](./LICENSE) ile paylaşılmıştır.
