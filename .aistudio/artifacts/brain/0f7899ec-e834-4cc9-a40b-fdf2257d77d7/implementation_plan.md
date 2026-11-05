# ENLOG Araç Muayene Takip - Toplu Güncelleme (Bulk Update) Uygulama Planı

Excel dosyası aktarımı (`.xlsx`, `.xls`, `.csv`) veya Excel'den doğrudan kopyala-yapıştır yöntemiyle tüm filo muayene listesinin toplu olarak güncellenmesini sağlayan, önizleme ve doğrulama adımlı güvenli aktarım mekanizması.

---

### Kullanıcı Tercihleri ve Kritik Kararlar (Özet)

> [!IMPORTANT]
> Kullanıcı ile teyit edilen kararlar doğrultusunda sistem tasarımı:
> 1. **Güncelleme Davranışı**: Tam Sıfırlama (mevcut kayıtlar silinip aktarılan yeni liste Firestore'a kaydedilir). Olası kazara veri kaybını önlemek için aktarım öncesinde 2 aşamalı doğrulama/onay penceresi sunulur.
> 2. **Desteklenen Aktarım Kanalları**:
>    - **Excel/CSV Dosya Yükleme**: Sürükle-bırak veya dosya seçici ile `.xlsx`, `.xls` ve `.csv` dosyalarını okuma (`xlsx` kütüphanesi ile).
>    - **Excel'den Kopyala-Yapıştır**: Excel tablosundan seçilen hücrelerin kopyalanıp bir metin alanına doğrudan yapıştırılması (`Tab` veya `;` ayrıştırıcı).
>    - **Örnek Excel Şablonu**: Kullanıcının doğru sütun yapısında veri hazırlayabilmesi için tek tıkla indirilebilir `.xlsx` şablonu.

---

## 1. Genel Bakış ve Temel Konsept

Filo yöneticileri araç muayene listelerini sıklıkla Excel üzerinde tutar veya ERP/TÜVTÜRK sistemlerinden Excel tablosu olarak dışa aktarır. 30'dan fazla aracı tek tek girmek yerine:
- **Tek Tıkla Yükleme**: Excel veya CSV dosyasını bırakarak veya Excel hücrelerini kopyalayıp yapıştırarak tüm araçları sisteme aktarma.
- **Akıllı Sütun Eşleme ve Tarih Algılama**: Türkçe Excel formatındaki tarihler (`17.10.2026`, `2026-10-17`, seri numara tarihleri) otomatik olarak algılanır, haftanın günü hesaplanır.
- **Canlı Önizleme ve Hata Kontrolü**: Aktarılmadan önce kaç aracın geçerli olduğu, eksik plakalar veya hatalı tarihler renkli durum rozetleriyle özetlenir.
- **Toplu Firebase Batch Yazma**: Firestore limitlerine (500 işlem/batch) uygun güvenli toplu silme ve toplu ekleme.

---

## 2. Kullanıcı Deneyimi ve Arayüz Tasarımı (UX)

### Kullanıcı Akışı:
1. Üst menüde "Yeni Araç Ekle" butonunun yanına **"Toplu Güncelle"** butonu eklenir.
2. Açılan modal penceresinde 2 sekme yer alır:
   - **Sekme 1: Excel / CSV Dosyası Yükle** (Sürükle-bırak dosya alanı)
   - **Sekme 2: Kopyala - Yapıştır** (Excel'den kopyalanan satırların yapıştırılacağı metin alanı)
3. Üst barda **"Örnek Şablonu İndir (.xlsx)"** butonu yer alır.
4. Veri yüklendiğinde/yapıştırıldığında sistem anında ayrıştırma yapar ve **Önizleme Tablosu** sunar:
   - Toplam tespit edilen araç sayısı
   - Geçerli satırlar (Yeşil) ve Eksik/hatalı satırlar (Varsa uyarı)
5. Kullanıcı **"Verileri Onayla ve Aktar"** butonuna basar.
6. Sistem mevcut verileri temizleyip yeni listeyi Firestore'a batch halinde yazar ve başarı bildirimi gösterir.

### Görsel Tasarım ve Dil:
- **Kurumsal Renkler**: ENLOG `#782459` ana rengi, minimal slate zemin ve net veri tabloları.
- **Border-Radius Disiplini**: Mevcut tasarım kararına sadık kalınarak `2px - 4px` keskin border-radius (`rounded-[3px] - rounded-[4px]`).
- **Tablo Formatı**: Kompak ve standart tablo stilleriyle %100 uyumlu önizleme.

---

## 3. Mimari ve Bileşen Yapısı

```
┌────────────────────────────────────────────────────────┐
│                   App.tsx (Ana Sayfa)                   │
├────────────────────────────────────────────────────────┤
│  • StatCards  • FilterBar (Toplu Güncelle Butonu)      │
│  • VehicleTable / CompactView / Cards                  │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│            BulkUpdateModal.tsx (Yeni Bileşen)          │
├────────────────────────────────────────────────────────┤
│  ┌────────────────────────┬─────────────────────────┐  │
│  │ Sekme 1: Dosya Yükle   │ Sekme 2: Kopyala-Yapıştır│  │
│  └────────────────────────┴─────────────────────────┘  │
│                                                        │
│  • Örnek Excel Şablonu İndir Butonu                   │
│  • Akıllı Parser: parseExcelFile() & parsePastedText() │
│  • Canlı Önizleme Tablosu (Plaka, Sürücü, Muayene)     │
│  • 2 Aşamalı Güvenlik Onayı ("X araç kaydedilecek")   │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│          Firebase Firestore (Batch Write)              │
│  1. Mevcut 'vehicles' koleksiyonundaki dokümanları sil │
│  2. Yeni araçları toplu batch olarak kaydet            │
└────────────────────────────────────────────────────────┘
```

---

## 4. Teknik Ayrıntılar & Kütüphaneler

1. **Excel Okuma Kütüphanesi**:
   - `xlsx` (SheetJS) kütüphanesi kurulacaktır.
   - Excel `.xlsx`, `.xls` ve `.csv` dosyalarını doğrudan istemci tarafında (tarayıcıda) güvenle okur.
   - Örnek şablon `.xlsx` dosyasını tarayıcıda oluşturup kullanıcıya anında indirtir.
2. **Akıllı Veri Dönüştürücü (`parseUtils.ts`)**:
   - Ruhsat Seri No, Plaka, Sürücü, GSM, Muayene Tarihi ve NOT sütunlarını başlık satırı olsa da olmasa da akıllıca eşler.
   - Türkçe tarihleri (`DD.MM.YYYY`, `DD/MM/YYYY`, `YYYY-MM-DD`, Excel seri tarih sayıları) normalize eder.
   - Plakaları otomatik büyük harfe ve boşluksuz/standart formata çevirir.
3. **Firestore Güvenliği ve Batching**:
   - 500'erli `writeBatch` blokları ile koleksiyon güvenli şekilde sıfırlanıp yeni kayıtlar yazılır.
   - `firestore.rules` mevcut kural setiyle uyumlu çalışır.
