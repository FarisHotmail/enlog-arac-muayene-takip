# ENLOG Araç Muayene Takip

Gerçek zamanlı Firebase Firestore veritabanı destekli modern ve minimal araç muayene ve filo takip tek sayfa web uygulaması.

## Özellikler

- **Mini İstatistik Kartları**: Toplam Araç, Muayenesine ≤ 10 Gün Kalanlar, Muayenesine 10+ Gün Olanlar ve Randevusu/Notu olan araçlar. Kartlara tıklandığında anlık filtreleme.
- **Firebase Firestore Veritabanı**: Gerçek zamanlı senkronizasyon, araç ekleme, düzenleme, randevu notu güncelleme ve silme.
- **Dinamik Kalan Gün Sayacı**: Muayene tarihine kalan günleri otomatik hesaplar ve renkli durum rozetleriyle gösterir.
- **TR Plaka Görünümü**: Orijinal plaka görünümü ve tek tıkla plaka kopyalama.
- **Hızlı Arama ve Sıralama**: Plaka, sürücü, GSM, ruhsat no ve notlara göre arama.
- **Duyarlı (Responsive) Tasarım**: Masaüstünde tam teşekküllü tablo, mobil cihazlarda tek tıkla arama (`tel:`) ve WhatsApp mesajı butonlu kart görünümü.
- **GitHub Pages Otomatik Dağıtım**: `.github/workflows/deploy.yml` ile `main` branch'ine her push işleminde otomatik yayınlanır.

## GitHub Pages Kurulumu

1. Bu projeyi GitHub reponuza push edin:
   ```bash
   git add .
   git commit -m "ENLOG Araç Muayene Takip ilk sürüm"
   git branch -M main
   git remote add origin https://github.com/<KULLANICI_ADINIZ>/<REPO_ADINIZ>.git
   git push -u origin main
   ```
2. GitHub reponuzda **Settings > Pages** sekmesine gidin.
3. **Build and deployment > Source** seçeneğini **GitHub Actions** olarak seçin.
4. Workflow otomatik olarak çalışacak ve siteniz `https://<KULLANICI_ADINIZ>.github.io/<REPO_ADINIZ>/` adresinde yayına girecektir.

## Yerel Geliştirme

```bash
npm install
npm run dev
```
